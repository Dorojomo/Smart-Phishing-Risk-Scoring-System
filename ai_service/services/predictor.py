import os
import time
import logging
import joblib
import pandas as pd
from services.feature_extractor import FeatureExtractor, FEATURE_NAMES

logger = logging.getLogger("uvicorn.error")

CURRENT_MODEL_DIR_NAME = "currentModelDirectory"
APP_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_MODEL_DIR = os.path.join(APP_ROOT, "model", CURRENT_MODEL_DIR_NAME)


def _log_started(process_name: str) -> float:
    logger.info("Process: %s started", process_name)
    return time.perf_counter()


def _log_finished(process_name: str, started_at: float) -> None:
    elapsed_ms = (time.perf_counter() - started_at) * 1000
    logger.info("Process: %s finished in %.2f ms", process_name, elapsed_ms)


def _log_failed(process_name: str, started_at: float) -> None:
    elapsed_ms = (time.perf_counter() - started_at) * 1000
    logger.exception("Process: %s failed after %.2f ms", process_name, elapsed_ms)


class PhishingPredictor:
    def __init__(self, model_dir=None):
        # Priority: explicit arg > env var > fixed folder (/app/model/currentModelDirectory)
        self.model_dir = os.path.abspath(model_dir or os.getenv("AI_MODEL_DIR", DEFAULT_MODEL_DIR))
        self.rf_model = None
        self.xgb_model = None
        self.meta_learner = None
        logger.info("Process: ModelDirectory resolved to %s", self.model_dir)
        self._load_models()

    def _load_models(self):
        load_models_started_at = _log_started("LoadModels")
        rf_path = os.path.join(self.model_dir, "rf_model.joblib")
        xgb_path = os.path.join(self.model_dir, "xgb_model.joblib")
        meta_path = os.path.join(self.model_dir, "meta_learner.joblib")

        if not all([os.path.exists(rf_path), os.path.exists(xgb_path), os.path.exists(meta_path)]):
            logger.warning(
                "Model files not found under %s. Expected: rf_model.joblib, xgb_model.joblib, meta_learner.joblib",
                self.model_dir,
            )
            _log_finished("LoadModels", load_models_started_at)
            return

        rf_load_started_at = _log_started("LoadRfModel")
        self.rf_model = joblib.load(rf_path)
        _log_finished("LoadRfModel", rf_load_started_at)

        xgb_load_started_at = _log_started("LoadXgbModel")
        self.xgb_model = joblib.load(xgb_path)
        _log_finished("LoadXgbModel", xgb_load_started_at)

        meta_load_started_at = _log_started("LoadMetaLearner")
        self.meta_learner = joblib.load(meta_path)
        _log_finished("LoadMetaLearner", meta_load_started_at)

        logger.info("RF, XGBoost and Meta-Learner models loaded successfully from %s", self.model_dir)
        _log_finished("LoadModels", load_models_started_at)

    def predict(self, url: str):
        predict_started_at = _log_started("PredictFlow")
        if self.rf_model is None or self.xgb_model is None or self.meta_learner is None:
            _log_finished("PredictFlow", predict_started_at)
            return {"error": "Modeller hafizaya yuklenemedi."}

        try:
            extractor_create_started_at = _log_started("CreateFeatureExtractor")
            extractor = FeatureExtractor(url)
            _log_finished("CreateFeatureExtractor", extractor_create_started_at)

            extract_features_started_at = _log_started("ExtractFeatures")
            features = extractor.extract_features()
            _log_finished("ExtractFeatures", extract_features_started_at)

            expected_feature_count = getattr(self.rf_model, "n_features_in_", None)
            if expected_feature_count is not None and expected_feature_count != len(features):
                mismatch_message = (
                    f"Model expects {expected_feature_count} features but extractor produced {len(features)}. "
                    "Retrain models with the updated feature set."
                )
                _log_finished("PredictFlow", predict_started_at)
                return {
                    "isPhishing": False,
                    "riskScore": 0.0,
                    "target": url,
                    "error": mismatch_message,
                }

            feature_frame_started_at = _log_started("BuildFeatureDataFrame")
            df_features = pd.DataFrame([features], columns=FEATURE_NAMES)
            _log_finished("BuildFeatureDataFrame", feature_frame_started_at)

            rf_predict_started_at = _log_started("PredictRfProbability")
            rf_safe_prob = self.rf_model.predict_proba(df_features)[0, 1]
            _log_finished("PredictRfProbability", rf_predict_started_at)

            xgb_predict_started_at = _log_started("PredictXgbProbability")
            xgb_safe_prob = self.xgb_model.predict_proba(df_features)[0, 1]
            _log_finished("PredictXgbProbability", xgb_predict_started_at)

            meta_frame_started_at = _log_started("BuildMetaDataFrame")
            df_meta = pd.DataFrame(
                {
                    "rf_safe_probability": [rf_safe_prob],
                    "xgb_safe_probability": [xgb_safe_prob],
                }
            )
            _log_finished("BuildMetaDataFrame", meta_frame_started_at)

            meta_predict_started_at = _log_started("PredictMetaClass")
            final_prediction = self.meta_learner.predict(df_meta)[0]
            _log_finished("PredictMetaClass", meta_predict_started_at)

            meta_proba_started_at = _log_started("PredictMetaProbability")
            safe_probability = self.meta_learner.predict_proba(df_meta)[0, 1]
            _log_finished("PredictMetaProbability", meta_proba_started_at)

            build_response_started_at = _log_started("BuildPredictionResponse")
            risk_score = 1.0 - safe_probability
            is_phishing = bool(final_prediction == 0)
            response = {
                "isPhishing": is_phishing,
                "riskScore": float(risk_score),
                "target": url,
            }
            _log_finished("BuildPredictionResponse", build_response_started_at)
            _log_finished("PredictFlow", predict_started_at)
            return response
        except Exception as e:
            _log_failed("PredictFlow", predict_started_at)
            print(f"[HATA] Tahmin islemi sirasinda bir sorun olustu: {str(e)}")
            return {
                "isPhishing": False,
                "riskScore": 0.0,
                "target": url,
                "error": str(e),
            }
