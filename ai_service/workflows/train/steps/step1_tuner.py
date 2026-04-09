import pandas as pd
import optuna
import json
import argparse
import os
import warnings
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.metrics import accuracy_score

# Log noise removed for cleaner output during tuning
optuna.logging.set_verbosity(optuna.logging.WARNING)
warnings.filterwarnings('ignore')

TARGET_COLUMN = "Result" # Label column name in the dataset

#
# This function loads the dataset from the given file path, checks for the target column, and prepares the features and labels for model training.
# It also converts any -1 labels to 0 to ensure binary classification. (0 = Phishing, 1 = Legitimate)
#
def load_and_prep_data(file_path):
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")
    
    df = pd.read_csv(file_path)
    if TARGET_COLUMN not in df.columns:
        raise KeyError(f"'{TARGET_COLUMN}' column not found in {file_path}")
    
    features = df.drop(columns=[TARGET_COLUMN])
    labels = df[TARGET_COLUMN]
    
    labels = labels.replace({-1: 0})
    
    return features, labels

#
# This function defines the optimization process for the Random Forest model. 
# It takes in the training and validation data, and uses Optuna to suggest hyperparameters such as the number of trees, maximum depth, and minimum samples split.
# The model is trained on the training data and evaluated on the validation set, returning the accuracy score as the metric to maximize.
#
def optimize_rf(trial, X_train, y_train, X_val, y_val):
    param = {
        'n_estimators': trial.suggest_int('n_estimators', 200, 800, step=100), # Ağaç sayısını artır
        'max_depth': trial.suggest_int('max_depth', 20, 50), # Tavanı 50'ye çektik
        'min_samples_split': trial.suggest_int('min_samples_split', 2, 5),
        'min_samples_leaf': trial.suggest_int('min_samples_leaf', 1, 3), # Daha detaycı olması için
        'random_state': 42
    }
        
    model = RandomForestClassifier(**param)
    model.fit(X_train, y_train)
    preds = model.predict(X_val)
    return accuracy_score(y_val, preds)

#
# This function defines the optimization process for the XGBoost model. 
# It takes in the training and validation data, and uses Optuna to suggest hyperparameters such as the number of trees, learning rate, maximum depth, subsample ratio, column sample ratio, and regularization parameters.
# The model is trained on the training data with early stopping based on the validation set, and returns the accuracy score as the metric to maximize.
#
def optimize_xgb(trial, X_train, y_train, X_val, y_val):
    param = {
        'n_estimators': trial.suggest_int('n_estimators', 400, 1500, step=100), # Daha fazla ağaç
        'learning_rate': trial.suggest_float('learning_rate', 0.005, 0.05, log=True), # Daha yavaş ve titiz öğrenme
        'max_depth': trial.suggest_int('max_depth', 8, 20), # Derinliği artırdık
        'subsample': trial.suggest_float('subsample', 0.8, 1.0),
        'colsample_bytree': trial.suggest_float('colsample_bytree', 0.8, 1.0),
        'reg_alpha': trial.suggest_float('reg_alpha', 1e-5, 0.1, log=True), # Cezayı ciddi oranda düşürdük
        'reg_lambda': trial.suggest_float('reg_lambda', 1e-5, 0.1, log=True), # Cezayı ciddi oranda düşürdük
        'random_state': 42,
        'eval_metric': 'logloss',
        'early_stopping_rounds': 30 # Daha sabırlı bir eğitim
    }
    
    model = XGBClassifier(**param)

    model.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)
    
    preds = model.predict(X_val)
    return accuracy_score(y_val, preds)

def main():
    parser = argparse.ArgumentParser(description="NetFilter Tuning Phase - Step 1: Hyperparameter Optimization")
    parser.add_argument("--train-files", nargs='+', required=True, help="Training files (e.g., netfilter_train_v1.csv netfilter_train_v2.csv)")
    parser.add_argument("--val-file", required=True, help="Validation file (e.g., netfilter_val.csv)")
    parser.add_argument("--trials", type=int, default=20, help="Number of different configurations to test for each model/dataset (default: 20)")
    parser.add_argument("--output", default="best_params.json", help="Output report name (default: best_params.json)")
    
    args = parser.parse_args()
    
    print("\n[+] Hyperparameter Tuning Started.")
    print(f"[+] Validation Data Loading: {args.val_file}")
    X_val, y_val = load_and_prep_data(args.val_file)
    
    best_results = {
        "RandomForest": {"best_score": 0.0, "best_train_file": "", "params": {}},
        "XGBoost": {"best_score": 0.0, "best_train_file": "", "params": {}}
    }
    
    for train_file in args.train_files:
        print(f"\n{'='*50}")
        print(f"DataSet: {train_file}")
        print(f"{'='*50}")
        
        X_train, y_train = load_and_prep_data(train_file)
        
        # --- RANDOM FOREST TUNING ---
        print(f" [>] Trying {args.trials} different combinations for Random Forest...")
        rf_study = optuna.create_study(direction="maximize")
        rf_study.optimize(lambda trial: optimize_rf(trial, X_train, y_train, X_val, y_val), n_trials=args.trials)
        
        rf_current_best = rf_study.best_value
        print(f"     Best RF Score ({train_file}): {rf_current_best:.4f}")
        
        if rf_current_best > best_results["RandomForest"]["best_score"]:
            best_results["RandomForest"]["best_score"] = rf_current_best
            best_results["RandomForest"]["best_train_file"] = train_file
            best_results["RandomForest"]["params"] = rf_study.best_params
            
        # --- XGBOOST TUNING ---
        print(f" [>] Trying {args.trials} different combinations for XGBoost...")
        xgb_study = optuna.create_study(direction="maximize")
        xgb_study.optimize(lambda trial: optimize_xgb(trial, X_train, y_train, X_val, y_val), n_trials=args.trials)
        
        xgb_current_best = xgb_study.best_value
        print(f"     Best XGB Score ({train_file}): {xgb_current_best:.4f}")
        
        if xgb_current_best > best_results["XGBoost"]["best_score"]:
            best_results["XGBoost"]["best_score"] = xgb_current_best
            best_results["XGBoost"]["best_train_file"] = train_file
            best_results["XGBoost"]["params"] = xgb_study.best_params

    # Sonuclari Diske Yaz
    print("\n" + "*"*50)
    print("Best Hyperparameter Are Chosen.")
    print("*"*50)
    print(f" -> Winner RF: {best_results['RandomForest']['best_train_file']} (Skor: {best_results['RandomForest']['best_score']:.4f})")
    print(f" -> Winner XGB: {best_results['XGBoost']['best_train_file']} (Skor: {best_results['XGBoost']['best_score']:.4f})")
    
    with open(args.output, "w") as f:
        json.dump(best_results, f, indent=4)
        
    print(f"\n[V] Results saved to {args.output}.")
    print("[!] Hyperparameter Tuning Completed.")

if __name__ == "__main__":
    main()