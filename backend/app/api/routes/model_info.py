from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends

from app.api.deps import get_model_service, require_predictor
from app.services.model_service import ModelService
from ml.inference.predictor import BayesianDiseasePredictor

router = APIRouter(tags=["model"])

_TEST_KEYS = ["n_samples", "accuracy", "top3_accuracy", "precision_macro", "recall_macro", "f1_macro",
              "precision_weighted", "recall_weighted", "f1_weighted", "log_loss", "brier_multiclass",
              "mean_true_class_probability"]


@router.get("/model/info", summary="Model metadata and saved evaluation results")
def model_info(
    predictor: BayesianDiseasePredictor = Depends(require_predictor),
    service: ModelService = Depends(get_model_service),
) -> dict[str, Any]:
    md = predictor.metadata
    out: dict[str, Any] = {
        "model_name": md.get("model_name"),
        "model_version": md.get("model_version"),
        "trained_at": md.get("trained_at"),
        "structure": md.get("structure"),
        "inference": md.get("inference"),
        "n_symptoms": len(predictor.symptoms),
        "n_diseases": len(predictor.classes),
        "n_nodes": predictor.model.number_of_nodes(),
        "n_edges": len(predictor.model.edges()),
        "training_config": md.get("training_config"),
        "dependencies": md.get("dependencies"),
        "evaluation": None,
    }
    ev = service.evaluation
    if ev:
        t = ev.get("testing", {})
        sup = ev.get("supplementary", {})
        cv = sup.get("grouped_cv_training", {}).get("pooled", {})
        out["evaluation"] = {
            "generated_at": ev.get("generated_at"),
            "testing": {k: t.get(k) for k in _TEST_KEYS},
            "testing_ece": t.get("calibration", {}).get("ece"),
            "overlap": ev.get("testing_overlap_with_training"),
            "grouped_cv": {k: cv.get(k) for k in _TEST_KEYS},
            "partial_evidence": sup.get("partial_evidence_testing", {}).get("results", []),
        }
    return out
