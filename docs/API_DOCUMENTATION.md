# API Documentation

Base URL: `http://localhost:8000`. Interactive documentation (Swagger UI) is at `http://localhost:8000/docs` and the OpenAPI schema at `/openapi.json`.

All endpoints are under `/api`, return JSON, and need no authentication.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | API and model status |
| GET | `/api/symptoms` | Symptoms supported by the model (optional search / category filter) |
| POST | `/api/predict` | Posterior disease probabilities from Bayesian inference |
| GET | `/api/diseases` | Educational summary for every disease the model knows |
| GET | `/api/diseases/{slug}` | Educational information for one disease |
| GET | `/api/model/info` | Model metadata and saved evaluation metrics |

## GET /api/health

```json
{
  "status": "ok",
  "model_loaded": true,
  "model_version": "1.0.0",
  "n_symptoms": 131,
  "n_diseases": 41,
  "detail": null
}
```

If the model file is missing or invalid: `status` is `"degraded"`, `model_loaded` is `false`, and `detail` contains the reason. The response is still HTTP 200, so monitoring can read it.

## GET /api/symptoms

| Query parameter | Type | Description |
|---|---|---|
| `search` | string (≤100) | Optional, case-insensitive match on label or id (`_` and space are equivalent) |
| `category` | string | Optional category id: `general`, `skin`, `neuro`, `respiratory`, `cardio`, `digestive`, `urinary`, `musculoskeletal`, `mental`, `history` |

Example: `GET /api/symptoms?search=fever`

```json
{
  "total": 131,
  "returned": 2,
  "categories": [{"id": "general", "name": "General & systemic", "count": 23}, "..."],
  "symptoms": [
    {"id": "high_fever", "label": "High fever", "category_id": "general", "category": "General & systemic"},
    {"id": "mild_fever", "label": "Mild fever", "category_id": "general", "category": "General & systemic"}
  ]
}
```

`id` is the Bayesian Network node name, and it is what `/api/predict` expects. The list always comes from the loaded model's nodes.

## POST /api/predict

Request body:

```json
{ "symptoms": ["high_fever", "headache", "cough"] }
```

| Rule | Error |
|---|---|
| `symptoms` must be a list of 1-50 non-empty strings | 422 |
| No duplicates | 422 (`Duplicate symptoms are not allowed: ...`) |
| Every id must be a model symptom | 422 with `detail.unknown_symptoms` |
| Model not loaded | 503 |

Optional query parameter: `include_distribution=true` also returns the posterior for all 41 diseases.

Semantics: listed symptoms are PRESENT evidence. Every other symptom is UNKNOWN and is marginalised by Variable Elimination.

Response (abridged; real output for the request above):

```json
{
  "predictions": [
    {
      "rank": 1,
      "disease": "Common Cold",
      "name": "Common Cold",
      "probability": 0.9415,
      "symptom_likelihoods": [
        {"id": "high_fever", "label": "High fever", "probability_given_disease": 0.9426},
        "..."
      ],
      "info": {
        "label": "Common Cold", "slug": "common-cold", "name": "Common Cold", "info_available": true,
        "description": "...", "common_symptoms": ["..."], "self_care": ["..."],
        "when_to_seek_care": ["..."], "warning_signs": ["..."],
        "references": [{"publisher": "NHS", "title": "Common cold", "url": "https://www.nhs.uk/conditions/common-cold/"}]
      }
    },
    {"rank": 2, "disease": "Dengue", "probability": 0.0086, "...": "..."},
    {"rank": 3, "disease": "Typhoid", "probability": 0.0086, "...": "..."}
  ],
  "selected_symptoms": [{"id": "high_fever", "label": "High fever"}, "..."],
  "probability_sum_check": 1.0,
  "evidence_semantics": "Selected symptoms are treated as PRESENT evidence. ...",
  "model": {"name": "HealthCheck Disease Bayesian Network", "version": "1.0.0",
            "structure": "...", "inference": "pgmpy VariableElimination",
            "n_symptoms": 131, "n_diseases": 41},
  "disclaimer": "HealthCheck is an academic project. ... NOT a medical diagnosis. ...",
  "full_distribution": null
}
```

- `probability` is the posterior P(disease | evidence). Predictions are sorted in descending order.
- `symptom_likelihoods` are the learned CPD values P(symptom = present | disease). They explain the result and are not used for ranking.
- `info` is educational content from `medical_knowledge.json`. It is independent of inference.

Error example (unknown symptom):

```json
HTTP 422
{"detail": {"message": "Unknown symptom name(s). Use GET /api/symptoms for valid ids.",
            "unknown_symptoms": ["flying"]}}
```

## GET /api/diseases

```json
{
  "total": 41,
  "disclaimer": "This information is general and educational. ...",
  "sources_policy": "Summaries were written ... from WHO, NHS and MedlinePlus ...",
  "diseases": [{"label": "Acne", "slug": "acne", "name": "Acne", "description": "...", "info_available": true}, "..."]
}
```

## GET /api/diseases/{slug}

Returns one full `DiseaseInfo` object (the same shape as `predictions[].info`). Unknown slug: **404**.

## GET /api/model/info

Returns the model name, version, training timestamp, structure, node and edge counts, training configuration, dependency versions, and an `evaluation` block read from `models/evaluation/evaluation_metrics.json`. That block holds the Testing metrics, the Testing ECE, the Train/Test overlap, grouped-CV metrics and partial-evidence results. `evaluation` is `null` if the evaluation has not been run.

## Status codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 404 | Unknown disease slug or route |
| 422 | Invalid request body, duplicate or unknown symptoms |
| 503 | Model not loaded |
| 500 | Unexpected server error (for example an invalid posterior; guarded and logged) |

## Example (PowerShell)

```powershell
Invoke-RestMethod http://localhost:8000/api/health
Invoke-RestMethod -Method Post -Uri http://localhost:8000/api/predict `
  -ContentType "application/json" -Body '{"symptoms":["itching","skin_rash"]}'
```
