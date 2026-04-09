#!/usr/bin/env python3

import argparse
import hashlib
import json
import os
import shutil
from datetime import datetime

MODEL_FILES = [
    "rf_model.joblib",
    "xgb_model.joblib",
    "meta_learner.joblib",
]


def sha256_file(path):
    digest = hashlib.sha256()
    with open(path, "rb") as file_obj:
        for chunk in iter(lambda: file_obj.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def build_paths(base_dir):
    return {name: os.path.join(base_dir, name) for name in MODEL_FILES}


def ensure_candidate_models(candidate_dir):
    paths = build_paths(candidate_dir)
    missing = [name for name, path in paths.items() if not os.path.exists(path)]
    if missing:
        raise FileNotFoundError(
            f"Candidate model folder eksik dosyalar iceriyor: {', '.join(missing)}"
        )
    return paths


def create_backup_if_needed(current_paths, runs_root):
    existing = {name: path for name, path in current_paths.items() if os.path.exists(path)}
    if not existing:
        return None

    timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    backup_dir = os.path.join(runs_root, f"run_{timestamp}_from_current")
    os.makedirs(backup_dir, exist_ok=True)

    for file_name, source_path in existing.items():
        shutil.copy2(source_path, os.path.join(backup_dir, file_name))

    return backup_dir


def copy_candidate_to_current(candidate_paths, current_dir):
    os.makedirs(current_dir, exist_ok=True)
    for file_name, source_path in candidate_paths.items():
        shutil.copy2(source_path, os.path.join(current_dir, file_name))


def main():
    parser = argparse.ArgumentParser(
        description=(
            "Candidate run'daki model dosyalarini currentModelDirectory'ye promote eder. "
            "Ayni modellerde degisiklik yoksa skip eder."
        )
    )
    parser.add_argument("--candidate-dir", required=True, help="Candidate model klasoru")
    parser.add_argument("--current-dir", required=True, help="Aktif model klasoru")
    parser.add_argument("--runs-root", required=True, help="Backup run klasorlerinin root dizini")
    parser.add_argument("--result-output", required=True, help="JSON sonuc dosyasi")
    args = parser.parse_args()

    candidate_dir = os.path.abspath(args.candidate_dir)
    current_dir = os.path.abspath(args.current_dir)
    runs_root = os.path.abspath(args.runs_root)
    result_output = os.path.abspath(args.result_output)

    os.makedirs(runs_root, exist_ok=True)
    os.makedirs(os.path.dirname(result_output), exist_ok=True)

    candidate_paths = ensure_candidate_models(candidate_dir)
    current_paths = build_paths(current_dir)

    candidate_hashes = {name: sha256_file(path) for name, path in candidate_paths.items()}
    current_existing = {name: path for name, path in current_paths.items() if os.path.exists(path)}
    current_hashes = {name: sha256_file(path) for name, path in current_existing.items()}

    all_current_exist = len(current_existing) == len(MODEL_FILES)
    changed = True
    if all_current_exist:
        changed = any(current_hashes[name] != candidate_hashes[name] for name in MODEL_FILES)

    backup_dir = None
    if changed:
        backup_dir = create_backup_if_needed(current_paths, runs_root)
        copy_candidate_to_current(candidate_paths, current_dir)

    result = {
        "changed": changed,
        "candidate_dir": candidate_dir,
        "current_dir": current_dir,
        "backup_dir": backup_dir,
        "candidate_hashes": candidate_hashes,
        "current_hashes_before": current_hashes,
    }

    with open(result_output, "w", encoding="utf-8") as file_obj:
        json.dump(result, file_obj, indent=2)

    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
