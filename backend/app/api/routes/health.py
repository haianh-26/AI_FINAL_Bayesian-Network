from __future__ import annotations

from fastapi import APIRouter, Depends

from app.api.deps import get_model_service
from app.schemas.api import HealthResponse
from app.services.model_service import ModelService

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse, summary="API and model status")
def health(service: ModelService = Depends(get_model_service)) -> HealthResponse:
    p = service.predictor
    return HealthResponse(
        status="ok" if p else "degraded",
        model_loaded=p is not None,
        model_version=p.metadata.get("model_version") if p else None,
        n_symptoms=len(p.symptoms) if p else 0,
        n_diseases=len(p.classes) if p else 0,
        detail=None if p else service.error,
    )
