import ipaddress
import logging
import math
import re
import sys
import time
import warnings
from collections import Counter
from urllib.parse import urlparse

import requests
import tldextract
from bs4 import BeautifulSoup, XMLParsedAsHTMLWarning

logger = logging.getLogger("uvicorn.error")
warnings.filterwarnings("ignore", category=XMLParsedAsHTMLWarning)

# Keep extraction offline to avoid background network updates from tldextract.
TLD_EXTRACTOR = tldextract.TLDExtract(suffix_list_urls=None)

FEATURE_NAMES = [
    "having_IP_Address",
    "Shortining_Service",
    "having_At_Symbol",
    "Prefix_Suffix",
    "having_Sub_Domain",
    "HTTPS_token",
    "Favicon",
    "Request_URL",
    "URL_of_Anchor",
    "Links_in_tags",
    "SFH",
    "Submitting_to_email",
    "Suspicious_Keywords",
    "Character_Entropy",
    "Brand_Spoofing",
    "Hidden_Input_Fields",
]

SUSPICIOUS_KEYWORDS = {
    "login",
    "secure",
    "verify",
    "account",
    "banking",
    "update",
    "credential",
    "support",
    "service",
    "auth",
}

TARGET_BRANDS = [
    "microsoft",
    "apple",
    "google",
    "amazon",
    "facebook",
    "netflix",
    "paypal",
    "binance",
    "steam",
]

SHORTENING_SERVICES_PATTERN = re.compile(
    r"bit\.ly|goo\.gl|shorte\.st|go2l\.ink|x\.co|ow\.ly|t\.co|tinyurl|tr\.im|is\.gd|cli\.gs|"
    r"yfrog\.com|migre\.me|ff\.im|tiny\.cc|url4\.eu|twit\.ac|su\.pr|twurl\.nl|snipurl\.com|"
    r"short\.to|BudURL\.com|ping\.fm|post\.ly|Just\.as|bkite\.com|snipr\.com|fic\.kr|loopt\.us|"
    r"doiop\.com|short\.ie|kl\.am|wp\.me|rubyurl\.com|om\.ly|to\.ly|bit\.do|lnkd\.in|db\.tt|"
    r"qr\.ae|adf\.ly|bitly\.com|cur\.lv|ity\.im|q\.gs|po\.st|bc\.vc|twitthis\.com|u\.to|j\.mp|"
    r"buzurl\.com|cutt\.us|u\.bb|yourls\.org|prettylinkpro\.com|scrnch\.me|filoops\.info|"
    r"vzturl\.com|qr\.net|1url\.com|tweez\.me|v\.gd|link\.zip\.net"
)


def _log_started(process_name):
    logger.info("Process: %s started", process_name)
    return time.perf_counter()


def _log_finished(process_name, started_at):
    elapsed_ms = (time.perf_counter() - started_at) * 1000
    logger.info("Process: %s finished in %.2f ms", process_name, elapsed_ms)


def _log_failed(process_name, started_at, error=None, include_trace=False):
    elapsed_ms = (time.perf_counter() - started_at) * 1000
    if include_trace:
        logger.exception("Process: %s failed after %.2f ms", process_name, elapsed_ms)
        return

    if error is None:
        logger.debug("Process: %s failed after %.2f ms", process_name, elapsed_ms)
        return

    logger.debug(
        "Process: %s failed after %.2f ms (%s: %s)",
        process_name,
        elapsed_ms,
        type(error).__name__,
        error,
    )


def _levenshtein_distance(a, b, max_distance=2):
    if a == b:
        return 0

    len_diff = abs(len(a) - len(b))
    if len_diff > max_distance:
        return max_distance + 1

    previous = list(range(len(b) + 1))
    for i, char_a in enumerate(a, start=1):
        current = [i]
        min_in_row = current[0]

        for j, char_b in enumerate(b, start=1):
            insertion = current[j - 1] + 1
            deletion = previous[j] + 1
            substitution = previous[j - 1] + (char_a != char_b)
            value = min(insertion, deletion, substitution)
            current.append(value)
            if value < min_in_row:
                min_in_row = value

        if min_in_row > max_distance:
            return max_distance + 1

        previous = current

    return previous[-1]


class FeatureExtractor:
    def __init__(self, url):
        init_started_at = _log_started("FeatureExtractorInit")

        if not re.match(r"^https?://", url):
            url = "http://" + url

        self.url = url
        self.parsed_url = urlparse(self.url)
        self.domain = self.parsed_url.netloc.lower()
        self.host = self.domain.split("@")[-1].split(":")[0].strip("[]")
        self.extracted = TLD_EXTRACTOR(self.host)

        fetch_started_at = _log_started("FetchTargetPage")
        try:
            self.response = self._fetch_page(timeout=5)
            _log_finished("FetchTargetPage", fetch_started_at)

            parse_started_at = _log_started("ParseTargetHtml")
            self.soup = BeautifulSoup(self.response.content, "html.parser")
            _log_finished("ParseTargetHtml", parse_started_at)
        except requests.RequestException as exc:
            self.response = None
            self.soup = None
            _log_failed("FetchTargetPage", fetch_started_at, error=exc, include_trace=False)
        except Exception:
            self.response = None
            self.soup = None
            _log_failed("FetchTargetPage", fetch_started_at, include_trace=True)

        _log_finished("FeatureExtractorInit", init_started_at)

    def _fetch_page(self, timeout):
        return requests.get(self.url, timeout=timeout)

    # -------------------- Lexical features --------------------
    def having_ip_address(self):
        try:
            ipaddress.ip_address(self.host)
            return -1
        except ValueError:
            return 1

    def shortining_service(self):
        return -1 if SHORTENING_SERVICES_PATTERN.search(self.host) else 1

    def having_at_symbol(self):
        return -1 if "@" in self.url else 1

    def prefix_suffix(self):
        return -1 if "-" in self.host else 1

    def having_sub_domain(self):
        subdomain = self.extracted.subdomain or ""
        if subdomain == "www":
            subdomain = ""
        elif subdomain.startswith("www."):
            subdomain = subdomain[4:]

        if not subdomain:
            return 1

        return 0 if subdomain.count(".") == 0 else -1

    def https_token(self):
        return -1 if re.search(r"https?", self.host) else 1

    def suspicious_keywords(self):
        url_lower = self.url.lower()
        return -1 if any(keyword in url_lower for keyword in SUSPICIOUS_KEYWORDS) else 1

    def character_entropy(self):
        cleaned = re.sub(r"[^a-z0-9]", "", self.host)
        if not cleaned:
            return 1

        length = len(cleaned)
        frequencies = Counter(cleaned)
        entropy = -sum((count / length) * math.log2(count / length) for count in frequencies.values())
        return -1 if entropy > 4.0 else 1

    def brand_spoofing(self):
        domain_label = (self.extracted.domain or "").lower()
        if not domain_label:
            return 1

        if domain_label in TARGET_BRANDS:
            return 1

        for brand in TARGET_BRANDS:
            distance = _levenshtein_distance(domain_label, brand, max_distance=2)
            if 1 <= distance <= 2:
                return -1

        return 1

    # -------------------- HTML features --------------------
    def favicon(self):
        if not self.soup:
            return -1

        icon_link = self.soup.find("link", rel=re.compile("^(shortcut )?icon$", re.I))
        if icon_link and icon_link.has_attr("href"):
            href = icon_link["href"]
            if href.startswith("http") and self.host not in href:
                return -1

        return 1

    def request_url(self):
        if not self.soup:
            return -1

        objects = self.soup.find_all(["img", "audio", "embed", "iframe"])
        if not objects:
            return 1

        external_count = sum(
            1
            for obj in objects
            if obj.has_attr("src") and obj["src"].startswith("http") and self.host not in obj["src"]
        )
        percentage = (external_count / len(objects)) * 100

        if percentage < 22:
            return 1
        if 22 <= percentage < 61:
            return 0
        return -1

    def url_of_anchor(self):
        if not self.soup:
            return -1

        anchors = self.soup.find_all("a", href=True)
        if not anchors:
            return 1

        suspicious_count = 0
        for anchor in anchors:
            href = anchor["href"].lower()
            if href in {"#", "#content", "#skip"} or "javascript:void(0)" in href:
                suspicious_count += 1
            elif href.startswith("http") and self.host not in href:
                suspicious_count += 1

        percentage = (suspicious_count / len(anchors)) * 100
        if percentage < 31:
            return 1
        if 31 <= percentage <= 67:
            return 0
        return -1

    def links_in_tags(self):
        if not self.soup:
            return -1

        tags = self.soup.find_all(["meta", "script", "link"])
        if not tags:
            return 1

        external_count = 0
        for tag in tags:
            src = tag.get("src") or tag.get("href")
            if src and src.startswith("http") and self.host not in src:
                external_count += 1

        percentage = (external_count / len(tags)) * 100
        if percentage < 17:
            return 1
        if 17 <= percentage <= 81:
            return 0
        return -1

    def server_form_handler(self):
        if not self.soup:
            return -1

        for form in self.soup.find_all("form", action=True):
            action = form["action"].lower()
            if action in {"", "about:blank"}:
                return -1
            if action.startswith("http") and self.host not in action:
                return 0

        return 1

    def submitting_to_email(self):
        if not self.response:
            return -1

        return -1 if re.search(r"mail\(\)|mailto:", self.response.text, re.IGNORECASE) else 1

    def hidden_input_fields(self):
        if not self.soup:
            return 1

        hidden_count = 0
        for input_tag in self.soup.find_all("input"):
            input_type = (input_tag.get("type") or "").strip().lower()
            if input_type == "hidden":
                hidden_count += 1

        return -1 if hidden_count > 2 else 1

    # -------------------- Extraction --------------------
    def extract_features(self):
        extraction_started_at = _log_started("FeatureExtraction")

        feature_methods = [
            self.having_ip_address,
            self.shortining_service,
            self.having_at_symbol,
            self.prefix_suffix,
            self.having_sub_domain,
            self.https_token,
            self.favicon,
            self.request_url,
            self.url_of_anchor,
            self.links_in_tags,
            self.server_form_handler,
            self.submitting_to_email,
            self.suspicious_keywords,
            self.character_entropy,
            self.brand_spoofing,
            self.hidden_input_fields,
        ]

        if len(feature_methods) != len(FEATURE_NAMES):
            raise ValueError("FEATURE_NAMES and feature_methods count mismatch")

        feature_pairs = list(zip(FEATURE_NAMES, feature_methods))

        # No expensive network-bound feature left inside extraction step;
        # keep deterministic sequential execution.
        features = []
        timing_rows = []
        total_start = time.perf_counter()

        for feature_name, method in feature_pairs:
            process_name = f"Feature::{feature_name}"
            method_started_at = _log_started(process_name)
            try:
                value = method()
                elapsed_ms = (time.perf_counter() - method_started_at) * 1000
                _log_finished(process_name, method_started_at)
            except Exception:
                _log_failed(process_name, method_started_at)
                value = -1
                elapsed_ms = (time.perf_counter() - method_started_at) * 1000

            features.append(value)
            timing_rows.append(
                {
                    "feature": feature_name,
                    "method": method.__name__,
                    "value": value,
                    "elapsed_ms": elapsed_ms,
                }
            )

        self.feature_timings = timing_rows
        self.total_feature_extraction_time_ms = (time.perf_counter() - total_start) * 1000
        _log_finished("FeatureExtraction", extraction_started_at)
        return features


def print_timing_report(extractor):
    timings = getattr(extractor, "feature_timings", [])
    if not timings:
        return

    print("\nFeature Execution Time Report (ms)")
    for item in timings:
        print(f"{item['feature']} ({item['method']}): {item['elapsed_ms']:.2f}")
    print(f"TOTAL: {getattr(extractor, 'total_feature_extraction_time_ms', 0.0):.2f}")


def main():
    if len(sys.argv) < 2:
        print("Kullanim: python feature_extractor.py <url>")
        sys.exit(1)

    url = sys.argv[1]
    extractor = FeatureExtractor(url)
    features = extractor.extract_features()

    print(",".join(FEATURE_NAMES))
    print(",".join(map(str, features)))
    print_timing_report(extractor)


if __name__ == "__main__":
    main()
