from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Query

from app.api.deps import get_knowledge, require_predictor
from app.schemas.api import Symptom, SymptomCategory, SymptomListResponse
from app.services.knowledge_service import KnowledgeService
from ml.inference.predictor import BayesianDiseasePredictor

router = APIRouter(tags=["symptoms"])


@router.get("/symptoms", response_model=SymptomListResponse,
            summary="Symptoms supported by the trained model")
def list_symptoms(
    search: Optional[str] = Query(None, max_length=100, description="Case-insensitive text filter"),
    category: Optional[str] = Query(None, max_length=50, description="Category id filter"),
    predictor: BayesianDiseasePredictor = Depends(require_predictor),
    kb: KnowledgeService = Depends(get_knowledge),
) -> SymptomListResponse:
    items: list[Symptom] = []
    for s in predictor.symptoms:  # only real model nodes are ever returned
        cid, cname = kb.symptom_category(s)
        items.append(Symptom(id=s, label=kb.symptom_label(s), category_id=cid, category=cname))

    counts: dict[str, int] = {}
    for it in items:
        counts[it.category_id] = counts.get(it.category_id, 0) + 1
    names = {it.category_id: it.category for it in items}
    order = [c["id"] for c in kb.categories] + ["other"]
    categories = [SymptomCategory(id=c, name=names[c], count=counts[c]) for c in order if c in counts]

    filtered = items
    if search and search.strip():
        q = search.strip().lower().replace("_", " ")
        filtered = [i for i in filtered if q in i.label.lower() or q in i.id.replace("_", " ")]
    if category:
        filtered = [i for i in filtered if i.category_id == category]
    filtered.sort(key=lambda i: i.label.lower())
    return SymptomListResponse(total=len(items), returned=len(filtered),
                               categories=categories, symptoms=filtered)
