import pandas as pd
import argparse
import os
import json
import joblib
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

TARGET_COLUMN = "Result"

#
# Loads the unseen test dataset, separates features and labels, 
# and ensures binary compatibility (0 and 1) just like in training.
#
def load_and_prep_data(file_path):
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Test data not found: {file_path}. Did you create the vault?")
    
    df = pd.read_csv(file_path)
    if TARGET_COLUMN not in df.columns:
        raise KeyError(f"'{TARGET_COLUMN}' column not found in {file_path}")
    
    features = df.drop(columns=[TARGET_COLUMN])
    labels = df[TARGET_COLUMN]
    
    # Consistency: Convert -1 to 0 for evaluation
    labels = labels.replace({-1: 0})
    
    return features, labels

def main():
    parser = argparse.ArgumentParser(description="NetFilter Final Evaluation - Step 4 (The Doomsday)")
    parser.add_argument("--test-file", required=True, help="The unseen test file (e.g., test/netfilter_test.csv)")
    parser.add_argument("--model-dir", default="models", help="Directory where the trained models are saved (default: models folder)")
    parser.add_argument("--metrics-output", default=None, help="Optional JSON output path for evaluation metrics")
    
    args = parser.parse_args()
    
    print("\n[+] Step 4: Final Evaluation (Blind Test) Started.")
    
    # 1. Load the Test Data
    print(f" [>] Unlocking the Test Vault: {args.test_file}")
    X_test, y_test = load_and_prep_data(args.test_file)
    
    # 2. Load All Trained Models
    rf_path = os.path.join(args.model_dir, "rf_model.joblib")
    xgb_path = os.path.join(args.model_dir, "xgb_model.joblib")
    meta_path = os.path.join(args.model_dir, "meta_learner.joblib")
    
    if not (os.path.exists(rf_path) and os.path.exists(xgb_path) and os.path.exists(meta_path)):
        raise FileNotFoundError("One or more models are missing in the 'models' directory. Run Steps 2 and 3 first!")
        
    print(" [>] Waking up the trained models (RF, XGBoost, Meta-Learner)...")
    rf_model = joblib.load(rf_path)
    xgb_model = joblib.load(xgb_path)
    meta_learner = joblib.load(meta_path)
    
    # 3. Base Learners make their predictions (Probabilities)
    print(" [>] Base models are examining the unseen data...")
    rf_safe_probs = rf_model.predict_proba(X_test)[:, 1]
    xgb_safe_probs = xgb_model.predict_proba(X_test)[:, 1]
    
    # 4. Prepare the final report for the Boss
    meta_test_df = pd.DataFrame({
        "rf_safe_probability": rf_safe_probs,
        "xgb_safe_probability": xgb_safe_probs
    })
    
    # 5. The Boss makes the final decision
    print(" [>] The Boss (Meta-Learner) is making the final decisions...\n")
    final_predictions = meta_learner.predict(meta_test_df)
    
    # 6. Evaluation & Reporting
    accuracy = accuracy_score(y_test, final_predictions)
    matrix = confusion_matrix(y_test, final_predictions)
    report_dict = classification_report(
        y_test,
        final_predictions,
        target_names=["Phishing (0)", "Legitimate (1)"],
        output_dict=True,
        zero_division=0,
    )
    report_text = classification_report(
        y_test,
        final_predictions,
        target_names=["Phishing (0)", "Legitimate (1)"],
        zero_division=0,
    )
    
    print("="*50)
    print(" NETFILTER FINAL PERFORMANCE REPORT")
    print("="*50)
    print(f" -> OVERALL ACCURACY : % {accuracy * 100:.2f}")
    print("="*50)
    
    print("\n[+] CONFUSION MATRIX:")
    print("(Rows: Actual, Columns: Predicted | 0: Phishing, 1: Legitimate)")
    print(matrix)
    
    print("\n[+] CLASSIFICATION REPORT:")
    print(report_text)

    metrics = {
        "accuracy": float(accuracy),
        "macro_precision": float(report_dict["macro avg"]["precision"]),
        "macro_recall": float(report_dict["macro avg"]["recall"]),
        "macro_f1": float(report_dict["macro avg"]["f1-score"]),
        "phishing_recall": float(report_dict["Phishing (0)"]["recall"]),
        "legitimate_recall": float(report_dict["Legitimate (1)"]["recall"]),
        "confusion_matrix": matrix.tolist(),
        "model_dir": os.path.abspath(args.model_dir),
        "test_file": os.path.abspath(args.test_file),
    }

    if args.metrics_output:
        os.makedirs(os.path.dirname(os.path.abspath(args.metrics_output)), exist_ok=True)
        with open(args.metrics_output, "w", encoding="utf-8") as f:
            json.dump(metrics, f, indent=2)
        print(f"\n[V] Metrics JSON saved -> {args.metrics_output}")

if __name__ == "__main__":
    main()
