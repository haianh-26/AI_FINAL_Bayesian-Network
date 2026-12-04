"""FastAPI dependencies giving routes access to the shared services."""

from __future__ import annotations

from fastapi import HTTPException, Request, status

from app.core.config import Settings
from app.services.knowledge_service import KnowledgeService
from app.services.model_service import ModelService
from ml.inference.predictor import BayesianDiseasePredictor


def get_settings(request: Request) -> Settings:
    return request.app.state.settings


def get_model_service(request: Request) -> ModelService:
    return request.app.state.model_service


def get_knowledge(request: Request) -> KnowledgeService:
    return request.app.state.knowledge


def require_predictor(request: Request) -> BayesianDiseasePredictor:
    service: ModelService = request.app.state.model_service
    if not service.loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"message": "The Bayesian Network model is not available.",
                    "reason": service.error},
        )
    return service.predictor  # type: ignore[return-value]
