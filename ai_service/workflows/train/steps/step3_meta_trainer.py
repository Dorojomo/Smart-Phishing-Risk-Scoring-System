import pandas as pd
import argparse
import os
import joblib
from sklearn.linear_model import LogisticRegression

TARGET_COLUMN = "Result"

def main():
    parser = argparse.ArgumentParser(description="NetFilter Meta-Learner Training - Step 3")
    parser.add_argument("--meta-data", default="meta_train.csv", help="Training data for the Meta-Learner (default: meta_train.csv)")
    parser.add_argument("--output-dir", default="models", help="Directory to save the trained meta-learner (default: models folder)")
    
    args = parser.parse_args()
    
    print("\n[+] Step 3: Meta-Learner (The Boss) Training Started.")
    
    # 1. Check if the meta-training data exists
    if not os.path.exists(args.meta_data):
        raise FileNotFoundError(f"Meta-training data not found: {args.meta_data}. Run Step 2 first!")
        
    # 2. Load the data
    print(f" [>] Loading Meta-Learner dataset: {args.meta_data}")
    meta_df = pd.read_csv(args.meta_data)
    
    if TARGET_COLUMN not in meta_df.columns:
        raise KeyError(f"'{TARGET_COLUMN}' column not found in {args.meta_data}")
        
    # 3. Separate features (model predictions) and labels (actual results)
    X_meta = meta_df.drop(columns=[TARGET_COLUMN])
    y_meta = meta_df[TARGET_COLUMN]
    
    # 4. Train the Logistic Regression Model
    print(" [>] Training Logistic Regression Meta-Learner...")
    # random_state=42 ensures reproducibility
    meta_learner = LogisticRegression(random_state=42)
    meta_learner.fit(X_meta, y_meta)
    
    # 5. Extract and show the weights (Interpretability)
    # This shows how much importance the Boss gives to each Base Learner
    rf_weight = meta_learner.coef_[0][0]
    xgb_weight = meta_learner.coef_[0][1]
    intercept = meta_learner.intercept_[0]
    
    print("\n--- Meta-Learner Insights (Decision Weights) ---")
    print(f" Random Forest Weight : {rf_weight:.4f}")
    print(f" XGBoost Weight       : {xgb_weight:.4f}")
    
    if xgb_weight > rf_weight:
        print(" -> Observation: The Boss trusts XGBoost slightly more.")
    elif rf_weight > xgb_weight:
        print(" -> Observation: The Boss trusts Random Forest slightly more.")
    else:
        print(" -> Observation: The Boss trusts both models equally.")
    
    # 6. Save the trained Meta-Learner
    os.makedirs(args.output_dir, exist_ok=True)
    meta_model_path = os.path.join(args.output_dir, "meta_learner.joblib")
    joblib.dump(meta_learner, meta_model_path)
    
    print(f"\n[V] Meta-Learner saved successfully -> {meta_model_path}")
    print("[!] Step 3 Completed. Ready for Step 4 (The Final Evaluation)!")

if __name__ == "__main__":
    main()