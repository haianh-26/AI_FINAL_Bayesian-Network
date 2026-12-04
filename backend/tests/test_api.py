"""FastAPI endpoint tests (real model, no mocked predictions)."""

from __future__ import annotations

import json
import math
from pathlib import Path

from fastapi.testclient import TestClient

from app.core.config import Settings


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["model_loaded"] is True
    assert body["n_symptoms"] == 131
    assert body["n_diseases"] == 41
    assert body["model_version"]


def test_symptoms_list(client, prepared):
    r = client.get("/api/symptoms")
    assert r.status_code == 200
    body = r.json()
    ids = {s["id"] for s in body["symptoms"]}
    assert ids == set(prepared.features)  # never invented, never missing
    assert body["total"] == body["returned"] == 131
    assert sum(c["count"] for c in body["categories"]) == 131
    assert all(s["category_id"] != "other" for s in body["symptoms"])


def test_symptoms_search_and_category(client):
    r = client.get("/api/symptoms", params={"search": "Fever"})
    ids = [s["id"] for s in r.json()["symptoms"]]
    assert set(ids) == {"high_fever", "mild_fever"}
    r = client.get("/api/symptoms", params={"search": "high fever"})
    assert [s["id"] for s in r.json()["symptoms"]] == ["high_fever"]
    r = client.get("/api/symptoms", params={"category": "mental"})
    assert {s["category_id"] for s in r.json()["symptoms"]} == {"mental"}
    r = client.get("/api/symptoms", params={"search": "zzzz-no-match"})
    assert r.json()["returned"] == 0


def test_predict_success(client, saved_predictor):
    symptoms = ["high_fever", "headache", "cough"]
    r = client.post("/api/predict", json={"symptoms": symptoms})
    assert r.status_code == 200
    body = r.json()
    preds = body["predictions"]
    assert len(preds) == 3
    assert [p["rank"] for p in preds] == [1, 2, 3]
    probs = [p["probability"] for p in preds]
    assert probs == sorted(probs, reverse=True)
    assert math.isclose(body["probability_sum_check"], 1.0, abs_tol=1e-9)
    # identical to direct Variable Elimination on the saved model
    direct = saved_predictor.predict(symptoms).top(3)
    for p, d in zip(preds, direct):
        assert p["disease"] == d.disease
        assert math.isclose(p["probability"], d.probability, rel_tol=1e-12)
    assert [s["id"] for s in body["selected_symptoms"]] == symptoms
    assert "NOT a medical diagnosis" in body["disclaimer"]
    assert "UNKNOWN" in body["evidence_semantics"]
    assert preds[0]["info"]["label"] == preds[0]["disease"]
    assert len(preds[0]["symptom_likelihoods"]) == 3
    assert body["full_distribution"] is None


def test_predict_full_distribution(client):
    r = client.post("/api/predict?include_distribution=true", json={"symptoms": ["itching"]})
    dist = r.json()["full_distribution"]
    assert len(dist) == 41
    assert math.isclose(sum(d["probability"] for d in dist), 1.0, abs_tol=1e-9)


def test_predict_unknown_symptom_rejected(client):
    r = client.post("/api/predict", json={"symptoms": ["cough", "flying"]})
    assert r.status_code == 422
    assert r.json()["detail"]["unknown_symptoms"] == ["flying"]


def test_predict_empty_rejected(client):
    assert client.post("/api/predict", json={"symptoms": []}).status_code == 422


def test_predict_duplicate_rejected(client):
    r = client.post("/api/predict", json={"symptoms": ["cough", "cough"]})
    assert r.status_code == 422
    assert "Duplicate" in json.dumps(r.json())


def test_predict_invalid_body(client):
    assert client.post("/api/predict", json={"symptom": ["cough"]}).status_code == 422
    assert client.post("/api/predict", json={"symptoms": "cough"}).status_code == 422
    assert client.post("/api/predict", json={"symptoms": [" "]}).status_code == 422
    assert client.post("/api/predict", json={"symptoms": [1, 2]}).status_code == 422
    assert client.post("/api/predict", content="not json",
                       headers={"Content-Type": "application/json"}).status_code == 422


def test_predict_too_many_symptoms(client, prepared):
    r = client.post("/api/predict", json={"symptoms": prepared.features[:51]})
    assert r.status_code == 422


def test_diseases_endpoints(client):
    r = client.get("/api/diseases")
    assert r.status_code == 200
    body = r.json()
    assert body["total"] == 41
    slug = body["diseases"][0]["slug"]
    one = client.get(f"/api/diseases/{slug}")
    assert one.status_code == 200
    assert one.json()["references"]
    assert client.get("/api/diseases/not-a-disease").status_code == 404


def test_model_info(client):
    body = client.get("/api/model/info").json()
    assert body["n_nodes"] == 132 and body["n_edges"] == 131
    assert body["evaluation"] is None or 0 <= body["evaluation"]["testing"]["accuracy"] <= 1


def test_cors_header(client):
    r = client.options("/api/predict", headers={
        "Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"})
    assert r.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_model_unavailable_returns_503(tmp_path: Path):
    from app.main import create_app
    settings = Settings(model_path=tmp_path / "missing.json", metadata_path=tmp_path / "missing_meta.json",
                        evaluation_path=tmp_path / "missing_eval.json")
    with TestClient(create_app(settings)) as c:
        h = c.get("/api/health").json()
        assert h["model_loaded"] is False and h["status"] == "degraded"
        assert "missing.json" in h["detail"]
        assert c.post("/api/predict", json={"symptoms": ["cough"]}).status_code == 503
        assert c.get("/api/symptoms").status_code == 503
