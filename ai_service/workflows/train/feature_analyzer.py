#!/usr/bin/env python3

import argparse
import json
import os
from pathlib import Path

import joblib


DEFAULT_MODEL_FILES = ("rf_model.joblib", "xgb_model.joblib")


def parse_args():
    parser = argparse.ArgumentParser(
        description="Print feature impact rankings for trained candidate base models."
    )
    parser.add_argument(
        "--run-dir",
        default=None,
        help="Run directory containing model files (rf_model.joblib, xgb_model.joblib).",
    )
    parser.add_argument(
        "--model-path",
        action="append",
        default=[],
        help="Explicit model path(s). Can be used multiple times.",
    )
    parser.add_argument(
        "--top-k",
        type=int,
        default=20,
        help="Top K features to print for each model. Default: 20",
    )
    parser.add_argument(
        "--json-output",
        default=None,
        help="Optional output path to save full ranking as JSON.",
    )
    return parser.parse_args()


def collect_model_paths(run_dir, extra_model_paths):
    paths = []

    if run_dir:
        run_path = Path(run_dir)
        if not run_path.exists():
            raise FileNotFoundError(f"Run directory not found: {run_dir}")
        for model_name in DEFAULT_MODEL_FILES:
            model_path = run_path / model_name
            if model_path.exists():
                paths.append(str(model_path))

    for path in extra_model_paths:
        if Path(path).exists():
            paths.append(path)
        else:
            raise FileNotFoundError(f"Model path not found: {path}")

    unique_paths = list(dict.fromkeys(paths))
    if not unique_paths:
        raise ValueError("No model files found to analyze.")

    return unique_paths


def get_feature_names(model, importances_len):
    names = getattr(model, "feature_names_in_", None)
    if names is not None and len(names) == importances_len:
        return [str(item) for item in names]
    return [f"Feature_{idx}" for idx in range(importances_len)]


def get_importances(model):
    if hasattr(model, "feature_importances_"):
        importances = list(model.feature_importances_)
        feature_names = get_feature_names(model, len(importances))
        return feature_names, importances

    raise ValueError("Model does not expose feature_importances_.")


def build_ranking(model_path):
    model = joblib.load(model_path)
    feature_names, importances = get_importances(model)
    pairs = list(zip(feature_names, importances))
    pairs.sort(key=lambda item: item[1], reverse=True)
    return {
        "model_path": os.path.abspath(model_path),
        "model_type": type(model).__name__,
        "feature_count": len(pairs),
        "ranking": [{"feature": name, "importance": float(score)} for name, score in pairs],
    }


def print_ranking(result, top_k):
    print("\n" + "=" * 72)
    print(f"Feature Impact Report | {result['model_type']}")
    print(f"Model: {result['model_path']}")
    print("=" * 72)
    print(f"{'Rank':<6}{'Feature':<35}{'Importance':>14}")
    print("-" * 72)

    limit = min(top_k, len(result["ranking"]))
    for idx, item in enumerate(result["ranking"][:limit], start=1):
        print(f"{idx:<6}{item['feature']:<35}{item['importance']:>14.6f}")

    if len(result["ranking"]) > limit:
        print("-" * 72)
        print(f"Displayed top {limit} / {len(result['ranking'])} features.")


def main():
    args = parse_args()
    if args.top_k < 1:
        raise ValueError("--top-k must be >= 1")

    model_paths = collect_model_paths(args.run_dir, args.model_path)
    all_results = []

    for model_path in model_paths:
        try:
            result = build_ranking(model_path)
            print_ranking(result, args.top_k)
            all_results.append(result)
        except Exception as exc:
            print(f"[WARN] Could not analyze {model_path}: {exc}")

    if not all_results:
        raise RuntimeError("No analyzable model found.")

    if args.json_output:
        output_path = Path(args.json_output)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with output_path.open("w", encoding="utf-8") as outfile:
            json.dump(all_results, outfile, indent=2)
        print(f"\nSaved feature impact JSON: {output_path}")


if __name__ == "__main__":
    main()
