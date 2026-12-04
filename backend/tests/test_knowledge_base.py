"""Knowledge base and symptom-category consistency with the trained model."""

from __future__ import annotations

import json
from collections import Counter

from app.core.config import DATA_DIR

ALLOWED_DOMAINS = ("who.int", "nhs.uk", "medlineplus.gov", "cdc.gov")


def test_every_model_disease_has_an_entry(prepared):
    kb = json.loads((DATA_DIR / "medical_knowledge.json").read_text(encoding="utf-8"))
    labels = [d["label"] for d in kb["diseases"]]
    assert sorted(labels) == sorted(prepared.classes)
    assert len(labels) == len(set(labels))


def test_entries_are_complete_and_cite_trusted_sources():
    kb = json.loads((DATA_DIR / "medical_knowledge.json").read_text(encoding="utf-8"))
    for d in kb["diseases"]:
        for field in ("name", "description", "common_symptoms", "self_care",
                      "when_to_seek_care", "warning_signs", "references"):
            assert d[field], f"{d['label']} missing {field}"
        for ref in d["references"]:
            assert ref["url"].startswith("https://")
            assert any(dom in ref["url"] for dom in ALLOWED_DOMAINS), ref["url"]


def test_symptom_categories_cover_model_exactly(prepared):
    cats = json.loads((DATA_DIR / "symptom_categories.json").read_text(encoding="utf-8"))
    listed = [s for c in cats["categories"] for s in c["symptoms"]]
    assert Counter(listed) == Counter(prepared.features)  # each symptom exactly once
    assert set(cats["label_overrides"]) <= set(prepared.features)
