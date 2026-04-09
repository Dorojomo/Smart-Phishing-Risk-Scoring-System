#!/usr/bin/env python3

import argparse
import csv
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests
from requests.adapters import HTTPAdapter

def resolve_ai_service_root():
    file_path = Path(__file__).resolve()
    for parent in file_path.parents:
        if (parent / "services").is_dir() and (parent / "main.py").is_file():
            return parent
    raise RuntimeError(f"AI service root could not be resolved from path: {file_path}")


AI_SERVICE_ROOT = resolve_ai_service_root()
if str(AI_SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(AI_SERVICE_ROOT))

from services.feature_extractor import FEATURE_NAMES, FeatureExtractor

OUTPUT_HEADER = FEATURE_NAMES + ["Result"]
MISSING_VALUE = "NaN"
MAX_WORKERS = 200
REQUEST_BASED_FEATURES = {
    "Favicon",
    "Request_URL",
    "URL_of_Anchor",
    "Links_in_tags",
    "SFH",
    "Submitting_to_email",
    "Hidden_Input_Fields",
}

_thread_local = threading.local()
_session_pool_size = 128


class ProgressTracker:
    def __init__(self, total_rows, interval_seconds):
        self.total_rows = total_rows
        self.interval_seconds = interval_seconds
        self.processed_rows = 0
        self.started_at = time.monotonic()
        self._lock = threading.Lock()
        self._stop_event = threading.Event()
        self._thread = None

    def start(self):
        self._thread = threading.Thread(
            target=self._run,
            name="progress-reporter",
            daemon=True,
        )
        self._thread.start()

    def increment(self):
        with self._lock:
            self.processed_rows += 1

    def snapshot(self):
        with self._lock:
            return self.processed_rows

    def _print_progress(self, final=False):
        processed = self.snapshot()
        percentage = (processed / self.total_rows) * 100 if self.total_rows else 100.0
        elapsed_minutes = (time.monotonic() - self.started_at) / 60
        status = "final" if final else "progress"
        print(
            f"[{status}] {processed}/{self.total_rows} satir islendi "
            f"({percentage:.2f}%) | gecen sure: {elapsed_minutes:.1f} dk",
            file=sys.stderr,
        )

    def _run(self):
        while not self._stop_event.wait(self.interval_seconds):
            self._print_progress()

    def finish(self):
        self._stop_event.set()
        if self._thread is not None:
            self._thread.join(timeout=1)
        self._print_progress(final=True)


def get_thread_session():
    global _session_pool_size

    session = getattr(_thread_local, "session", None)
    if session is None:
        session = requests.Session()
        adapter = HTTPAdapter(
            pool_connections=_session_pool_size,
            pool_maxsize=_session_pool_size,
            max_retries=0,
        )
        session.mount("http://", adapter)
        session.mount("https://", adapter)
        _thread_local.session = session
    return session


class BatchFeatureExtractor(FeatureExtractor):
    request_timeout = 3.0

    @classmethod
    def configure_timeout(cls, request_timeout):
        cls.request_timeout = request_timeout

    def _fetch_page(self, timeout):
        _ = timeout
        return get_thread_session().get(self.url, timeout=self.request_timeout)


def parse_args():
    parser = argparse.ArgumentParser(
        description=(
            "CSV dosyasindaki URL'leri feature_extractor ile isleyip "
            "Result kolonu ile yeni bir CSV uretir."
        )
    )
    parser.add_argument(
        "-i",
        "--input",
        default="reduced_new_data_urls.csv",
        help="Girdi CSV dosyasi. Varsayilan: reduced_new_data_urls.csv",
    )
    parser.add_argument(
        "-o",
        "--output",
        default="reduced_new_data_features.csv",
        help="Cikti CSV dosyasi. Varsayilan: reduced_new_data_features.csv",
    )
    parser.add_argument(
        "-w",
        "--workers",
        type=int,
        default=1,
        help="Ayni anda islenecek URL sayisi. Varsayilan: 1",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Sadece ilk N satiri islemek icin opsiyonel limit.",
    )
    parser.add_argument(
        "--start-row",
        type=int,
        default=1,
        help="Islemeye baslanacak ilk veri satiri (header haric, 1-based). Varsayilan: 1",
    )
    parser.add_argument(
        "--end-row",
        type=int,
        default=None,
        help="Islemeye dahil edilecek son veri satiri (header haric, 1-based).",
    )
    parser.add_argument(
        "--progress-interval",
        type=float,
        default=60,
        help="Ilerleme bilgisinin kac saniyede bir yazilacagi. Varsayilan: 60",
    )
    parser.add_argument(
        "--request-timeout",
        type=float,
        default=3.0,
        help="HTTP istegi timeout suresi (saniye). Varsayilan: 3.0",
    )
    return parser.parse_args()


def normalize_result(raw_status):
    value = str(raw_status).strip()

    try:
        numeric_value = int(float(value))
    except ValueError as exc:
        raise ValueError(f"Gecersiz status degeri: {raw_status!r}") from exc

    if numeric_value == 0:
        return -1
    if numeric_value in (-1, 1):
        return numeric_value

    raise ValueError(f"Beklenmeyen status degeri: {raw_status!r}")


def detect_columns(fieldnames):
    if not fieldnames:
        raise ValueError("CSV bos ya da header satiri okunamadi")

    cleaned_names = [(name or "").strip().lstrip("\ufeff") for name in fieldnames]
    normalized_names = [name.lower() for name in cleaned_names]

    url_candidates = {"url", "link", "uri", "domain"}
    status_candidates = {"status", "result", "label", "class", "target", "y"}

    url_index = next(
        (idx for idx, name in enumerate(normalized_names) if name in url_candidates),
        None,
    )
    status_index = next(
        (idx for idx, name in enumerate(normalized_names) if name in status_candidates),
        None,
    )

    if url_index is None and len(fieldnames) >= 1:
        url_index = 0
    if status_index is None and len(fieldnames) >= 2:
        status_index = 1

    if (
        url_index is None
        or status_index is None
        or url_index == status_index
        or len(fieldnames) < 2
    ):
        raise ValueError(
            "CSV en az iki kolon icermeli ve url/status(result) kolonlari okunabilir olmali. "
            f"Bulunan kolonlar: {fieldnames}"
        )

    return fieldnames[url_index], fieldnames[status_index]


def detect_delimiter(sample_text):
    delimiters = [",", ";", "\t", "|"]

    try:
        return csv.Sniffer().sniff(sample_text, delimiters=delimiters).delimiter
    except csv.Error:
        first_line = sample_text.splitlines()[0] if sample_text else ""
        for delimiter in ("\t", ";", "|", ","):
            if delimiter in first_line:
                return delimiter
        return ","


def feature_methods_for(extractor):
    methods = [
        extractor.having_ip_address,
        extractor.shortining_service,
        extractor.having_at_symbol,
        extractor.prefix_suffix,
        extractor.having_sub_domain,
        extractor.https_token,
        extractor.favicon,
        extractor.request_url,
        extractor.url_of_anchor,
        extractor.links_in_tags,
        extractor.server_form_handler,
        extractor.submitting_to_email,
        extractor.suspicious_keywords,
        extractor.character_entropy,
        extractor.brand_spoofing,
        extractor.hidden_input_fields,
    ]
    if len(methods) != len(FEATURE_NAMES):
        raise ValueError("Feature method sayisi ile header sayisi uyusmuyor")
    return methods


def load_rows(input_path, limit=None, start_row=1, end_row=None):
    with open(input_path, newline="", encoding="utf-8") as infile:
        sample = infile.read(8192)
        infile.seek(0)
        delimiter = detect_delimiter(sample)

        reader = csv.DictReader(infile, delimiter=delimiter)
        url_column, status_column = detect_columns(reader.fieldnames)

        rows = []
        for index, row in enumerate(reader, start=1):
            if index < start_row:
                continue
            if end_row is not None and index > end_row:
                break
            if limit is not None and len(rows) >= limit:
                break

            url = (row.get(url_column) or "").strip()
            status = (row.get(status_column) or "").strip()

            if not url:
                print(
                    f"Satir {index}: URL bos oldugu icin atlandi.",
                    file=sys.stderr,
                )
                continue

            rows.append((index, url, status))

    return rows


def extract_row(index, url, status):
    result = normalize_result(status)

    extractor = BatchFeatureExtractor(url)
    request_available = extractor.response is not None
    features = []

    for feature_name, method in zip(FEATURE_NAMES, feature_methods_for(extractor)):
        if feature_name in REQUEST_BASED_FEATURES and not request_available:
            features.append(MISSING_VALUE)
            continue

        try:
            features.append(method())
        except Exception:
            if feature_name in REQUEST_BASED_FEATURES:
                features.append(MISSING_VALUE)
            else:
                features.append(-1)

    return index, features + [result]


def write_output(output_path, rows):
    with open(output_path, "w", newline="", encoding="utf-8") as outfile:
        writer = csv.writer(outfile)
        writer.writerow(OUTPUT_HEADER)
        writer.writerows(rows)


def process_rows(rows, workers, progress_tracker):
    ordered_results = [None] * len(rows)

    if workers <= 1:
        for position, (index, url, status) in enumerate(rows):
            _, output_row = extract_row(index, url, status)
            ordered_results[position] = output_row
            progress_tracker.increment()
        return ordered_results

    with ThreadPoolExecutor(max_workers=workers) as executor:
        futures = {
            executor.submit(extract_row, index, url, status): position
            for position, (index, url, status) in enumerate(rows)
        }

        for future in as_completed(futures):
            position = futures[future]
            _, output_row = future.result()
            ordered_results[position] = output_row
            progress_tracker.increment()

    return ordered_results


def main():
    global _session_pool_size

    args = parse_args()

    if args.workers < 1:
        raise ValueError("--workers en az 1 olmali")
    if args.workers > MAX_WORKERS:
        print(
            f"[UYARI] --workers {args.workers} degeri ust limiti asti. "
            f"{MAX_WORKERS} olarak sinirlandi.",
            file=sys.stderr,
        )
        args.workers = MAX_WORKERS
    if args.start_row < 1:
        raise ValueError("--start-row en az 1 olmali")
    if args.end_row is not None and args.end_row < args.start_row:
        raise ValueError("--end-row, --start-row'dan kucuk olamaz")
    if args.progress_interval <= 0:
        raise ValueError("--progress-interval 0'dan buyuk olmali")
    if args.request_timeout <= 0:
        raise ValueError("--request-timeout 0'dan buyuk olmali")

    # Keep connection pool aligned with extraction concurrency.
    _session_pool_size = max(16, min(args.workers * 2, MAX_WORKERS * 2))

    BatchFeatureExtractor.configure_timeout(args.request_timeout)

    rows = load_rows(
        args.input,
        limit=args.limit,
        start_row=args.start_row,
        end_row=args.end_row,
    )
    if not rows:
        raise ValueError("Islenecek gecerli satir bulunamadi")

    progress_tracker = ProgressTracker(
        total_rows=len(rows),
        interval_seconds=args.progress_interval,
    )
    progress_tracker.start()

    try:
        output_rows = process_rows(rows, args.workers, progress_tracker)
    finally:
        progress_tracker.finish()

    write_output(args.output, output_rows)

    print(f"Cikti olusturuldu: {args.output}")
    print(f"Toplam satir: {len(output_rows)}")


if __name__ == "__main__":
    main()
