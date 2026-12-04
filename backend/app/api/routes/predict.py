from __future__ import annotations

import logging
import math

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.api.deps import get_knowledge, get_settings, require_predictor
from app.core.config import EVIDENCE_SEMANTICS, MEDICAL_DISCLAIMER, Settings
from app.schemas.api import (
    DiseaseInfo,
    DiseasePrediction,
    ModelSummary,
    PredictRequest,
    PredictResponse,
    SelectedSymptom,
    SymptomLikelihood,
)
from app.services.knowledge_service import KnowledgeService
from ml.inference.predictor import BayesianDiseasePredictor, InvalidSymptomError

router = APIRouter(tags=["prediction"])
logger = logging.getLogger(__name__)


@router.post(
    "/predict",
    response_model=PredictResponse,
    summary="Posterior P(Disease | selected symptoms) by Variable Elimination",
    responses={422: {"description": "Invalid, duplicate or unknown symptoms"},
               503: {"description": "Model not loaded"}},
)
def predict(
    body: PredictRequest,
    include_distribution: bool = Query(False, description="Also return the full posterior"),
    predictor: BayesianDiseasePredictor = Depends(require_predictor),
    kb: KnowledgeService = Depends(get_knowledge),
    settings: Settings = Depends(get_settings),
) -> PredictResponse:
    try:
        result = predictor.predict(body.symptoms)
    except InvalidSymptomError as exc:
        raise HTTPException(
            status_code=422,
            detail={"message": "Unknown symptom name(s). Use GET /api/symptoms for valid ids.",
                    "unknown_symptoms": exc.unknown},
        ) from exc

    total = math.fsum(d.probability for d in result.distribution)
    if not math.isclose(total, 1.0, abs_tol=1e-6):  # pragma: no cover - defensive
        logger.error("Posterior does not sum to 1 (%.8f)", total)
        raise HTTPException(status_code=500, detail="Inference produced an invalid distribution")

    preds = []
    for rank, d in enumerate(result.top(settings.top_k), start=1):
        lik = predictor.symptom_likelihoods(d.disease, result.selected_symptoms)
        preds.append(DiseasePrediction(
            rank=rank,
            disease=d.disease,
            name=kb.disease_name(d.disease),
            probability=d.probability,
            symptom_likelihoods=[
                SymptomLikelihood(id=s, label=kb.symptom_label(s), probability_given_disease=p)
                for s, p in sorted(lik.items(), key=lambda kv: -kv[1])
            ],
            info=DiseaseInfo(**kb.disease_info(d.disease)),
        ))

    md = predictor.metadata
    logger.info("Prediction for %d symptom(s): top=%s (%.4f)", len(result.selected_symptoms),
                preds[0].disease, preds[0].probability)
    return PredictResponse(
        predictions=preds,
        selected_symptoms=[SelectedSymptom(id=s, label=kb.symptom_label(s))
                           for s in result.selected_symptoms],
        probability_sum_check=total,
        evidence_semantics=EVIDENCE_SEMANTICS,
        model=ModelSummary(
            name=md.get("model_name", "Disease Bayesian Network"),
            version=md.get("model_version", "unknown"),
            structure=md.get("structure", "Disease -> symptoms"),
            inference="pgmpy VariableElimination",
            n_symptoms=len(predictor.symptoms),
            n_diseases=len(predictor.classes),
        ),
        disclaimer=MEDICAL_DISCLAIMER,
        full_distribution=(
            [{"disease": d.disease, "name": kb.disease_name(d.disease), "probability": d.probability}
             for d in result.distribution] if include_distribution else None
        ),
    )
