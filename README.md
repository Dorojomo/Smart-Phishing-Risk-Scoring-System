# NetFilter - Phishing Detection Platform

This repository contains a Senior Design Project at Akdeniz University focused on detecting phishing attacks in advance using Machine Learning and Deep Learning models. The project is supervised by Murat Ak and developed by Ali Altın, Mehmet Ali Keskin, Mehtap Süeda Türkoğlu, and Oğuzhan Çelik.

NetFilter is a multi-service phishing detection platform.
It combines:

- a frontend UI for scan requests,
- a .NET backend orchestrator (auth, persistence, Redis cache, AI proxy),
- a FastAPI AI service (feature extraction + ensemble inference),
- PostgreSQL (persistent data),
- Redis (scan cache),
- and Cloudflare tunnel (production ingress).

## System Overview

Request flow:

1. User sends URL scan request from frontend.
2. Backend validates/authenticates request and checks Redis cache.
3. Cache miss: backend calls AI service.
4. AI service extracts features and runs RF + XGB + meta-learner.
5. Backend stores request/result in PostgreSQL and returns response.
6. Result is cached in Redis for repeated queries.

## Prerequisites

- Docker + Docker Compose v2
- Git

No local Node.js/.NET/PostgreSQL install is required when running with Docker.

## Environment Files

- Development environment: `.env.dev`
- Example template: `.env.example`
- Production runtime file: `.env` (created from production secret values)

## How To Run - Development

From repository root:

```bash
docker compose --env-file .env.dev -f docker-compose.dev.yml up -d --build
```

Useful commands:

```bash
docker compose --env-file .env.dev -f docker-compose.dev.yml logs -f
docker compose --env-file .env.dev -f docker-compose.dev.yml down
docker compose --env-file .env.dev -f docker-compose.dev.yml down -v
```

Default local endpoints (based on `.env.dev`):

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`
- AI service: `http://localhost:8000` (dev only, host-exposed)
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

## How To Run - Production

Production deployment is automated via GitHub Actions and runs on the self-hosted Mac Mini runner.

Primary deployment flow:

1. Push changes to `main`.
2. `.github/workflows/deploy.yml` is triggered automatically.
3. Workflow creates `.env` on the host machine from `secrets.ENV_FILE`.
   `.env` icinde `MODEL_CURRENT_DIR` ve `MODEL_BACKUP_DIR` de tanimli olmalidir.
4. Workflow runs Docker Compose on host with build:

```bash
docker compose --env-file .env -f docker-compose.yml -p sdp-prod up -d --build
```

Operational details:

- Environment values are not committed; they are injected from GitHub Secrets at deploy time.
- Build and container restart happen directly on the self-hosted production host.
- `ai_service/model/currentModelDirectory/**` changes are ignored by `deploy.yml` push trigger.
- Model-only rollout is handled by the separate manual promote workflow (`promote-candidate-model.yml`), which restarts only `ai-service` when model files actually change.

Production note:

- `ai-service` is internal-only (`expose: 8000`) and not published to host.
- Public access is expected through frontend/backend/tunnel services.

## AI Model Lifecycle

Two model locations are important:

- Active production models: host persistent `MODEL_CURRENT_DIR` (default: `~/sdp-model-store/current`)
- Candidate + backup runs: host persistent `MODEL_BACKUP_DIR` (default: `~/sdp-model-store/backup`)

The runtime AI service always loads models from `MODEL_CURRENT_DIR` via volume mount.

## GitHub Actions - Training and Promotion

### 1. Train Candidate Model (manual)

Workflow: `.github/workflows/train-candidate-model.yml`  
Trigger: `workflow_dispatch`

Inputs:

- `dataset_url`: direct downloadable CSV URL (raw labeled data)
- `trials`: hyperparameter trial count
- `feature_workers`: parallel worker count for feature extraction

Pipeline behavior:

1. Downloads raw dataset from `dataset_url` (Google Drive link normalization is supported).
2. Extracts features in parallel with timeout control (`--request-timeout 3`).
3. Keeps failed/timeout request-based features as `NaN`.
4. Builds clean dataset via `dropna`.
5. Splits data with stratified `80/10/10` (`train/val/test`).
6. Runs 4-step training pipeline:
   - Step 1: RF/XGB tuning
   - Step 2: base model training + meta dataset generation
   - Step 3: meta-learner training
   - Step 4: blind test evaluation + metrics
7. Evaluates current production model on same test split (if schema compatible).
8. Saves candidate run directly under host backup root (`MODEL_BACKUP_DIR/run_*`).
9. Runs a second job to print feature impact rankings for trained best models.
10. Uploads only the feature impact report artifact (`candidate-feature-impact`).

### 2. Promote Candidate Model (manual)

Workflow: `.github/workflows/promote-candidate-model.yml`  
Trigger: `workflow_dispatch`

Input:

- `candidate_run_id`: candidate run folder name under `MODEL_BACKUP_DIR` (example: `run_2026-03-17_17-26-38`)

Pipeline behavior:

1. Reads candidate models directly from host backup root (`MODEL_BACKUP_DIR/<candidate_run_id>`).
2. Validates candidate model files (`rf_model.joblib`, `xgb_model.joblib`, `meta_learner.joblib`).
3. Compares candidate and current model hashes.
4. If changed:
   - backs up current models into `MODEL_BACKUP_DIR/run_<timestamp>_from_current`
   - promotes candidate into `MODEL_CURRENT_DIR`
   - restarts only `ai-service`
5. If unchanged:
   - skips restart.

### 3. Main Branch Deploy

Workflow: `.github/workflows/deploy.yml`

- Runs on `main` push.
- Rebuilds and deploys production stack on self-hosted runner.
- Ignores direct model-file-only changes under `ai_service/model/currentModelDirectory/**`.

## Script Functions (By Responsibility)

This section merges and replaces the old script hierarchy document.

### Runtime Inference

- API entrypoint: receives scan requests and returns predictions.
- Predictor service: loads active model files and executes ensemble inference.
- Feature extractor service: computes lexical + HTML based features used at inference time.

### Train Workflow - Data Preparation

- Raw CSV feature extraction:
  - reads `url` + label (`status/result`),
  - supports delimiter auto-detection (comma/tab/etc.),
  - runs URL processing with configurable parallel workers,
  - applies request timeout (default 3s),
  - writes feature CSV with `NaN` on request-based failures.
- Dataset builder:
  - applies `dropna`,
  - normalizes labels to `-1/1`,
  - generates stratified train/val/test splits (`80/10/10`).

### Train Workflow - Model Training

- Pipeline orchestrator executes all training steps in sequence and creates timestamped run directories.
- Tuning step searches best RF/XGB hyperparameters.
- Base trainer builds RF/XGB and generates meta-training dataset.
- Meta trainer trains logistic regression meta-learner.
- Evaluator calculates final blind-test metrics and writes JSON output.
- Feature analyzer prints feature impact rankings for best candidate models.

### Promote Workflow

- Promotion script performs hash-based compare, backup, and model activation.
- Promotion logic is restart-aware: AI service restart occurs only when model files changed.

## Raw Dataset Contract (for Train Workflow)

Minimum requirement:

- CSV with at least two columns:
  - URL column: `url` (or first column fallback)
  - Label column: `status`/`result` (or second column fallback)

Accepted label values:

- `1` for legitimate
- `0` or `-1` for phishing (`0` is normalized to `-1`)
