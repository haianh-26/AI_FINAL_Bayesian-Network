from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_knowledge, require_predictor
from app.schemas.api import DiseaseInfo, DiseaseListResponse, DiseaseSummary
from app.services.knowledge_service import KnowledgeService
from ml.inference.predictor import BayesianDiseasePredictor

router = APIRouter(tags=["health information"])


@router.get("/diseases", response_model=DiseaseListResponse,
            summary="Educational information for every disease the model knows")
def list_diseases(
    predictor: BayesianDiseasePredictor = Depends(require_predictor),
    kb: KnowledgeService = Depends(get_knowledge),
) -> DiseaseListResponse:
    items = [kb.disease_info(label) for label in predictor.classes]
    items.sort(key=lambda d: d["name"].lower())
    return DiseaseListResponse(
        total=len(items),
        disclaimer=kb.meta.get("disclaimer", ""),
        sources_policy=kb.meta.get("sources_policy", ""),
        diseases=[DiseaseSummary(label=d["label"], slug=d["slug"], name=d["name"],
                                 description=d.get("description"), info_available=d["info_available"])
                  for d in items],
    )


@router.get("/diseases/{slug}", response_model=DiseaseInfo, summary="Educational information for one disease")
def get_disease(
    slug: str,
    predictor: BayesianDiseasePredictor = Depends(require_predictor),
    kb: KnowledgeService = Depends(get_knowledge),
) -> DiseaseInfo:
    info = kb.by_slug(slug, predictor.classes)
    if info is None:
        raise HTTPException(status_code=404, detail=f"No disease with slug '{slug}'")
    return DiseaseInfo(**info)
