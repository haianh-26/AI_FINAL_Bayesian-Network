"""Pydantic request / response schemas for the HealthCheck API."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

MAX_SYMPTOMS = 50


# --------------------------------------------------------------------------- health
class HealthResponse(BaseModel):
    status: str = Field(examples=["ok"])
    model_loaded: bool
    model_version: Optional[str] = None
    n_symptoms: int
    n_diseases: int
    detail: Optional[str] = None


# --------------------------------------------------------------------------- symptoms
class Symptom(BaseModel):
    id: str = Field(description="Model node name, used in prediction requests")
    label: str
    category_id: str
    category: str


class SymptomCategory(BaseModel):
    id: str
    name: str
    count: int


class SymptomListResponse(BaseModel):
    total: int
    returned: int
    categories: list[SymptomCategory]
    symptoms: list[Symptom]


# --------------------------------------------------------------------------- knowledge
class Reference(BaseModel):
    publisher: str
    title: str
    url: str


class DiseaseInfo(BaseModel):
    label: str = Field(description="Disease label exactly as in the dataset / model")
    slug: str
    name: str
    info_available: bool
    description: Optional[str] = None
    common_symptoms: list[str] = []
    self_care: list[str] = []
    when_to_seek_care: list[str] = []
    warning_signs: list[str] = []
    references: list[Reference] = []


class DiseaseSummary(BaseModel):
    label: str
    slug: str
    name: str
    description: Optional[str] = None
    info_available: bool


class DiseaseListResponse(BaseModel):
    total: int
    disclaimer: str
    sources_policy: str
    diseases: list[DiseaseSummary]


# --------------------------------------------------------------------------- prediction
class PredictRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={"examples": [{"symptoms": ["high_fever", "headache", "cough"]}]}
    )

    symptoms: list[str] = Field(
        min_length=1, max_length=MAX_SYMPTOMS,
        description="Symptom ids (from GET /api/symptoms) observed as PRESENT.",
    )

    @field_validator("symptoms")
    @classmethod
    def _clean(cls, values: list[str]) -> list[str]:
        cleaned = [v.strip() for v in values]
        if any(not v for v in cleaned):
            raise ValueError("Symptom names must be non-empty strings")
        dups = sorted({v for v in cleaned if cleaned.count(v) > 1})
        if dups:
            raise ValueError(f"Duplicate symptoms are not allowed: {', '.join(dups)}")
        return cleaned


class SelectedSymptom(BaseModel):
    id: str
    label: str


class SymptomLikelihood(BaseModel):
    id: str
    label: str
    probability_given_disease: float = Field(
        description="Learned P(symptom = present | disease) from the Training data")


class DiseasePrediction(BaseModel):
    rank: int
    disease: str = Field(description="Disease label as used by the model")
    name: str = Field(description="Readable disease name")
    probability: float = Field(ge=0.0, le=1.0, description="Posterior P(disease | evidence)")
    symptom_likelihoods: list[SymptomLikelihood]
    info: Optional[DiseaseInfo] = None


class ModelSummary(BaseModel):
    name: str
    version: str
    structure: str
    inference: str
    n_symptoms: int
    n_diseases: int


class PredictResponse(BaseModel):
    predictions: list[DiseasePrediction]
    selected_symptoms: list[SelectedSymptom]
    probability_sum_check: float = Field(description="Sum of the full posterior (should be 1.0)")
    evidence_semantics: str
    model: ModelSummary
    disclaimer: str
    full_distribution: Optional[list[dict]] = Field(
        default=None, description="Entire posterior, only when include_distribution=true")


class ErrorResponse(BaseModel):
    detail: object
