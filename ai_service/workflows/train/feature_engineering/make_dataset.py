#!/usr/bin/env python3

import argparse
import os
import sys

import pandas as pd
from sklearn.model_selection import train_test_split


def validate_ratios(train_ratio, val_ratio, test_ratio):
    total = train_ratio + val_ratio + test_ratio
    if abs(total - 1.0) > 1e-9:
        raise ValueError(
            f"train/val/test oranlarinin toplami 1.0 olmali. Gelen toplam: {total:.6f}"
        )

    for name, value in [
        ("train_ratio", train_ratio),
        ("val_ratio", val_ratio),
        ("test_ratio", test_ratio),
    ]:
        if value <= 0:
            raise ValueError(f"{name} 0'dan buyuk olmali.")


def normalize_labels(df, label_column):
    numeric = pd.to_numeric(df[label_column], errors="coerce")
    if numeric.isna().any():
        raise ValueError(
            f"'{label_column}' kolonunda sayiya cevrilemeyen degerler var. "
            "Yalnizca -1, 0 veya 1 kullanin."
        )

    normalized = numeric.astype(int).replace({0: -1})
    valid = {-1, 1}
    values = set(normalized.unique().tolist())
    if not values.issubset(valid):
        raise ValueError(
            f"'{label_column}' kolonu sadece -1/0/1 icermeli. Gelen degerler: {sorted(values)}"
        )

    if len(values) < 2:
        raise ValueError("Stratified split icin en az iki sinif gerekir.")

    df[label_column] = normalized
    return df


def main():
    parser = argparse.ArgumentParser(
        description=(
            "Tek feature'li CSV dosyasini temizler (dropna) "
            "ve stratified 80/10/10 train/val/test setlerine ayirir."
        )
    )
    parser.add_argument(
        "--input-file",
        required=True,
        help="Feature extraction sonucu CSV dosyasi",
    )
    parser.add_argument(
        "--output-dir",
        default=".",
        help="train/val/test dosyalarinin yazilacagi klasor",
    )
    parser.add_argument(
        "--label-column",
        default="Result",
        help="Etiket kolonu adi (varsayilan: Result)",
    )
    parser.add_argument(
        "--train-ratio",
        type=float,
        default=0.8,
        help="Train orani (varsayilan: 0.8)",
    )
    parser.add_argument(
        "--val-ratio",
        type=float,
        default=0.1,
        help="Validation orani (varsayilan: 0.1)",
    )
    parser.add_argument(
        "--test-ratio",
        type=float,
        default=0.1,
        help="Test orani (varsayilan: 0.1)",
    )
    parser.add_argument(
        "--seed",
        type=int,
        default=42,
        help="Rastgelelik tohumu (varsayilan: 42)",
    )
    args = parser.parse_args()

    validate_ratios(args.train_ratio, args.val_ratio, args.test_ratio)

    if not os.path.exists(args.input_file):
        raise FileNotFoundError(f"Girdi dosyasi bulunamadi: {args.input_file}")

    df = pd.read_csv(args.input_file)
    if args.label_column not in df.columns:
        raise KeyError(f"'{args.label_column}' kolonu bulunamadi.")

    initial_count = len(df)
    clean_df = df.dropna().copy()
    dropped = initial_count - len(clean_df)
    if clean_df.empty:
        raise ValueError("dropna sonrasi kullanilabilir satir kalmadi.")

    clean_df = normalize_labels(clean_df, args.label_column)

    # First split: train vs (val+test)
    holdout_ratio = args.val_ratio + args.test_ratio
    train_df, holdout_df = train_test_split(
        clean_df,
        test_size=holdout_ratio,
        random_state=args.seed,
        stratify=clean_df[args.label_column],
    )

    # Second split: val vs test from holdout
    val_relative_ratio = args.val_ratio / holdout_ratio
    val_df, test_df = train_test_split(
        holdout_df,
        test_size=1 - val_relative_ratio,
        random_state=args.seed,
        stratify=holdout_df[args.label_column],
    )

    os.makedirs(args.output_dir, exist_ok=True)
    train_path = os.path.join(args.output_dir, "train.csv")
    val_path = os.path.join(args.output_dir, "val.csv")
    test_path = os.path.join(args.output_dir, "test.csv")

    train_df.to_csv(train_path, index=False)
    val_df.to_csv(val_path, index=False)
    test_df.to_csv(test_path, index=False)

    print(f"Girdi satiri           : {initial_count}")
    print(f"dropna ile atilan      : {dropped}")
    print(f"Kalan temiz satir      : {len(clean_df)}")
    print(f"Train satir            : {len(train_df)}")
    print(f"Validation satir       : {len(val_df)}")
    print(f"Test satir             : {len(test_df)}")
    print(f"Train dosyasi          : {train_path}")
    print(f"Validation dosyasi     : {val_path}")
    print(f"Test dosyasi           : {test_path}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"HATA: {exc}", file=sys.stderr)
        raise
