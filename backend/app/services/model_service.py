"""Holds the trained Bayesian Network, loaded once at application start-up."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any, Optional

from ml.inference.predictor import BayesianDiseasePredictor, Prediction

logger = logging.getLogger(__name__)


class ModelUnavailableError(RuntimeError):
    pass


class ModelService:
    def __init__(self) -> None:
        self.predictor: Optional[BayesianDiseasePredictor] = None
        self.error: Optional[str] = None
        self.evaluation: Optional[dict[str, Any]] = None

    @property
    def loaded(self) -> bool:
        return self.predictor is not None

    def load(self, model_path: Path, metadata_path: Path, evaluation_path: Path | None = None) -> None:
        try:
            self.predictor = BayesianDiseasePredictor.from_files(model_path, metadata_path)
            self.error = None
            logger.info("Bayesian Network loaded: %d symptoms, %d diseases (version %s)",
                        len(self.predictor.symptoms), len(self.predictor.classes),
                        self.predictor.metadata.get("model_version"))
        except Exception as exc:  # keep the API up and report the problem via /api/health
            self.predictor = None
            self.error = f"{type(exc).__name__}: {exc}"
            logger.error("Could not load model from %s: %s", model_path, self.error)
        if evaluation_path and evaluation_path.exists():
            try:
                self.evaluation = json.loads(evaluation_path.read_text(encoding="utf-8"))
            except Exception as exc:  # pragma: no cover - defensive
                logger.warning("Could not read evaluation metrics: %s", exc)

    def require(self) -> BayesianDiseasePredictor:
        if self.predictor is None:
            raise ModelUnavailableError(
                self.error or "Model is not loaded. Train it with: python -m ml.training.train")
        return self.predictor

    def predict(self, symptoms: list[str]) -> Prediction:
        return self.require().predict(symptoms)
