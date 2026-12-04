"""Runtime settings for the API, overridable with environment variables."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

from ml import config as ml_config

APP_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = APP_DIR / "data"

MEDICAL_DISCLAIMER = (
    "HealthCheck is an academic project. Its results are statistical estimates learned from a "
    "public training dataset and are NOT a medical diagnosis. Do not use them to make decisions "
    "about your health. If you are unwell, contact a qualified health professional; in an "
    "emergency, call your local emergency number."
)

EVIDENCE_SEMANTICS = (
    "Selected symptoms are treated as PRESENT evidence. Symptoms you did not select are treated "
    "as UNKNOWN (not absent) and are marginalised out by Variable Elimination."
)


def _split(value: str) -> list[str]:
    return [v.strip() for v in value.split(",") if v.strip()]


@dataclass(frozen=True)
class Settings:
    app_name: str = "HealthCheck - Smart Symptom Checker API"
    api_prefix: str = "/api"
    model_path: Path = field(default_factory=lambda: Path(
        os.getenv("HEALTHCHECK_MODEL_PATH", str(ml_config.MODEL_FILE))))
    metadata_path: Path = field(default_factory=lambda: Path(
        os.getenv("HEALTHCHECK_METADATA_PATH", str(ml_config.MODEL_METADATA_FILE))))
    evaluation_path: Path = field(default_factory=lambda: Path(
        os.getenv("HEALTHCHECK_EVALUATION_PATH",
                  str(ml_config.EVALUATION_DIR / "evaluation_metrics.json"))))
    knowledge_path: Path = DATA_DIR / "medical_knowledge.json"
    categories_path: Path = DATA_DIR / "symptom_categories.json"
    cors_origins: list[str] = field(default_factory=lambda: _split(os.getenv(
        "HEALTHCHECK_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")))
    log_level: str = field(default_factory=lambda: os.getenv("HEALTHCHECK_LOG_LEVEL", "INFO"))
    top_k: int = ml_config.TOP_K


def get_settings() -> Settings:
    return Settings()
