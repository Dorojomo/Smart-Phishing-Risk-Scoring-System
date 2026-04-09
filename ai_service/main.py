import os
import time
import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from services.predictor import PhishingPredictor

app = FastAPI(title="Phishing Detection API")

predictor = PhishingPredictor()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # guncellenecek: sadece .NET orchestrator'in calistigi domain ve portu eklenmeli
    allow_credentials=True,
    allow_methods=["POST"],  # The AI service only needs to receive POST scans
    allow_headers=["*"],
)

logger = logging.getLogger("uvicorn.error")


def _log_started(process_name: str) -> float:
    logger.info("Process: %s started", process_name)
    return time.perf_counter()


def _log_finished(process_name: str, started_at: float) -> None:
    elapsed_ms = (time.perf_counter() - started_at) * 1000
    logger.info("Process: %s finished in %.2f ms", process_name, elapsed_ms)


def _log_failed(process_name: str, started_at: float) -> None:
    elapsed_ms = (time.perf_counter() - started_at) * 1000
    logger.exception("Process: %s failed after %.2f ms", process_name, elapsed_ms)


class UrlInput(BaseModel):
    url: str


class TextInput(BaseModel):
    text: str


@app.get("/")
def read_root():
    return {"status": "AI Service is online", "version": "0.1.0"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/scan-url")
async def scan_url(data: UrlInput):
    total_started_at = _log_started("AiScanRequest")
    try:
        predict_started_at = _log_started("PredictUrl")
        result = predictor.predict(data.url)
        _log_finished("PredictUrl", predict_started_at)
        _log_finished("AiScanRequest", total_started_at)
        return result
    except Exception:
        _log_failed("AiScanRequest", total_started_at)
        raise


@app.post("/analyze-text")
async def analyze_text(data: TextInput):
    return {"isPhishing": False, "riskScore": 0.1}


@app.post("/api/scan")
async def api_scan_url(request: Request):
    total_started_at = _log_started("AiApiScanRequest")
    try:
        request_body_started_at = _log_started("ReadRequestBody")
        data = await request.json()
        _log_finished("ReadRequestBody", request_body_started_at)

        url = data.get("url")
        logger.info("--- [AI INFERENCE] --- Processing: %s", url)

        predict_started_at = _log_started("PredictUrl")
        scan_result = predictor.predict(url)
        _log_finished("PredictUrl", predict_started_at)
        _log_finished("AiApiScanRequest", total_started_at)
        return scan_result
    except Exception:
        _log_failed("AiApiScanRequest", total_started_at)
        raise
