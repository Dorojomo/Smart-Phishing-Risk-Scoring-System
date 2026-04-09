import pandas as pd
import json
import argparse
import os
import joblib
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier

TARGET_COLUMN = "Result"

#
# Loads the dataset, separates features and labels, and ensures binary compatibility for XGBoost.
#
def load_and_prep_data(file_path):
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")
    
    df = pd.read_csv(file_path)
    if TARGET_COLUMN not in df.columns:
        raise KeyError(f"'{TARGET_COLUMN}' column not found in {file_path}")
    
    features = df.drop(columns=[TARGET_COLUMN])
    labels = df[TARGET_COLUMN]
    
    # XGBoost requires strictly 0 and 1
    labels = labels.replace({-1: 0})
    
    return features, labels

def main():
    parser = argparse.ArgumentParser(description="NetFilter Base Models Training - Step 2")
    parser.add_argument("--params-file", default="best_params.json", help="Path to the JSON file from Step 1 (default: best_params.json)")
    parser.add_argument("--val-file", required=True, help="Validation file to generate Meta-Learner training data (e.g., validation/netfilter_val.csv)")
    parser.add_argument("--output-dir", default="models", help="Directory to save the trained .joblib models (default: models folder)")
    parser.add_argument("--meta-output", default="meta_train.csv", help="Output path for meta_train.csv")
    
    args = parser.parse_args()
    
    # Create models directory if it doesn't exist
    os.makedirs(args.output_dir, exist_ok=True)
    
    print("\n[+] Step 2: Base Models Training Started.")
    
    # 1. Load the winning parameters from Step 1
    if not os.path.exists(args.params_file):
        raise FileNotFoundError(f"Parameters file not found: {args.params_file}. Run Step 1 first!")
        
    with open(args.params_file, "r") as f:
        best_results = json.load(f)
        
    rf_config = best_results["RandomForest"]
    xgb_config = best_results["XGBoost"]
    
    print(f" [>] Loaded winning configs from {args.params_file}")
    
    # 2. Train and Save Random Forest
    print(f"\n[+] Training Random Forest on its favorite dataset: {rf_config['best_train_file']}")
    X_rf_train, y_rf_train = load_and_prep_data(rf_config['best_train_file'])
    
    rf_model = RandomForestClassifier(**rf_config['params'])
    rf_model.fit(X_rf_train, y_rf_train)
    
    rf_model_path = os.path.join(args.output_dir, "rf_model.joblib")
    joblib.dump(rf_model, rf_model_path)
    print(f" [V] Random Forest saved successfully -> {rf_model_path}")

    # 3. Train and Save XGBoost
    print(f"\n[+] Training XGBoost on its favorite dataset: {xgb_config['best_train_file']}")
    X_xgb_train, y_xgb_train = load_and_prep_data(xgb_config['best_train_file'])
    
    xgb_model = XGBClassifier(**xgb_config['params'])
    xgb_model.fit(X_xgb_train, y_xgb_train)
    
    xgb_model_path = os.path.join(args.output_dir, "xgb_model.joblib")
    joblib.dump(xgb_model, xgb_model_path)
    print(f" [V] XGBoost saved successfully -> {xgb_model_path}")

    # 4. Generate Meta-Learner Training Data using the Validation Set (Blending)
    print(f"\n[+] Generating Meta-Learner training data using: {args.val_file}")
    X_val, y_val = load_and_prep_data(args.val_file)
    
    # Get probability of being safe (class 1)
    rf_safe_probs = rf_model.predict_proba(X_val)[:, 1]
    xgb_safe_probs = xgb_model.predict_proba(X_val)[:, 1]
    
    meta_train_df = pd.DataFrame({
        "rf_safe_probability": rf_safe_probs,
        "xgb_safe_probability": xgb_safe_probs,
        TARGET_COLUMN: y_val
    })
    
    meta_data_path = args.meta_output
    meta_train_df.to_csv(meta_data_path, index=False)
    
    print(f" [V] Meta-Learner dataset saved successfully -> {meta_data_path}")
    print("\n[!] Step 2 Completed. Ready for Step 3 (Meta-Learner Training)!")

if __name__ == "__main__":
    main()