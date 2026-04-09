import argparse
import subprocess
import os
import shutil
import sys
import json
from datetime import datetime
from pathlib import Path

def run_command(command_list, step_name):
    print(f"\n{'='*60}")
    print(f"Started: {step_name}")
    print(f"{'='*60}\n")
    
    result = subprocess.run(command_list)
    
    if result.returncode != 0:
        print(f"\n[!] Critical Error: {step_name} failed. Pipeline stopped.")
        sys.exit(1)
    
    print(f"\n[V] {step_name} completed successfully!")

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    steps_dir = os.path.join(script_dir, "steps")
    app_root = Path(script_dir).resolve().parents[1]

    parser = argparse.ArgumentParser(description="NetFilter Master Pipeline Orchestrator")
    parser.add_argument("--train-files", nargs='+', required=True, help="Train files (Example: train/netfilter_train1.csv train/netfilter_train2.csv)")
    parser.add_argument("--val-file", required=True, help="Validation file (Example: validation/netfilter_val.csv)")
    parser.add_argument("--test-file", required=True, help="Test file (Example: test/netfilter_test.csv)")
    parser.add_argument("--trials", type=str, default="20", help="Number of Optuna trials (Default: 20)")
    parser.add_argument(
        "--runs-root",
        default=str(app_root / "model" / "runs"),
        help="Root folder for run outputs",
    )
    parser.add_argument("--run-info-output", default=None, help="Optional JSON path for run metadata output")
    parser.add_argument("--metrics-output", default=None, help="Optional JSON path for step4 metrics output")
    
    # Updated Critical Flag Logic
    parser.add_argument("--clean", action="store_true", help="If specified, deletes the entire 'runs' folder. Otherwise, adds a new timestamped run to it.")
    
    args = parser.parse_args()
    
    # Folder Management
    base_dir = os.path.abspath(args.runs_root)
    
    if args.clean and os.path.exists(base_dir):
        print(f"[!] --clean flag is set. Deleting the entire '{base_dir}' directory to start fresh.")
        shutil.rmtree(base_dir)
    
    # Create a unique folder for the current run
    timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    run_dir = os.path.join(base_dir, f"run_{timestamp}")
    os.makedirs(run_dir, exist_ok=True)
    print(f"[+] Current run directory: {run_dir}")

    # File Paths (All inside the unique run_dir)
    params_file = os.path.join(run_dir, "best_params.json")
    meta_train_file = os.path.join(run_dir, "meta_train.csv")
    
    # STEP 1: Hyperparameter Tuning
    cmd_step1 = [
        sys.executable, os.path.join(steps_dir, "step1_tuner.py"),
        "--train-files"
    ] + args.train_files + [
        "--val-file", args.val_file,
        "--trials", args.trials,
        "--output", params_file
    ]
    run_command(cmd_step1, "STEP 1 (Hyperparameter Tuning)")
    
    # STEP 2: Base Models Training
    cmd_step2 = [
        sys.executable, os.path.join(steps_dir, "step2_base_trainer.py"),
        "--params-file", params_file,
        "--val-file", args.val_file,
        "--output-dir", run_dir,
        "--meta-output", meta_train_file
    ]
    run_command(cmd_step2, "STEP 2 (Base Models Training)")
    
    # STEP 3: Meta-Learner Training
    cmd_step3 = [
        sys.executable, os.path.join(steps_dir, "step3_meta_trainer.py"),
        "--meta-data", meta_train_file,
        "--output-dir", run_dir
    ]
    run_command(cmd_step3, "STEP 3 (Meta-Learner Training)")
    
    # STEP 4: Evaluation & Report Generation
    metrics_path = args.metrics_output or os.path.join(run_dir, "metrics.json")

    cmd_step4 = [
        sys.executable, os.path.join(steps_dir, "step4_evaluator.py"),
        "--test-file", args.test_file,
        "--model-dir", run_dir,
        "--metrics-output", metrics_path,
    ]
    run_command(cmd_step4, "STEP 4 (Final Evaluation & Report)")
    
    print("\n" + "="*60)
    print("Pipeline completed successfully!")
    print(f" All results, reports, and models are saved in: {run_dir}/")
    print("="*60 + "\n")

    if args.run_info_output:
        run_info = {
            "run_id": os.path.basename(run_dir),
            "run_dir": run_dir,
            "runs_root": base_dir,
            "metrics_path": os.path.abspath(metrics_path),
        }
        run_info_path = os.path.abspath(args.run_info_output)
        os.makedirs(os.path.dirname(run_info_path), exist_ok=True)
        with open(run_info_path, "w", encoding="utf-8") as f:
            json.dump(run_info, f, indent=2)
        print(f"[V] Run info saved -> {run_info_path}")

if __name__ == "__main__":
    main()
