"""Educational knowledge base and symptom display metadata.

Kept strictly separate from inference: nothing here influences predictions.
"""

from __future__ import annotations

import json
import logging
import re
from pathlib import Path
from typing import Any

from ml.preprocessing.loader import symptom_display_name

logger = logging.getLogger(__name__)


def slugify(text: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", text.lower())).strip("-")


class KnowledgeService:
    def __init__(self, knowledge_path: Path, categories_path: Path):
        kb = json.loads(knowledge_path.read_text(encoding="utf-8"))
        self.meta: dict[str, Any] = kb.get("_meta", {})
        self._by_label: dict[str, dict[str, Any]] = {}
        for entry in kb.get("diseases", []):
            self._by_label[entry["label"]] = {**entry, "slug": slugify(entry["label"]), "info_available": True}

        cats = json.loads(categories_path.read_text(encoding="utf-8"))
        self.categories: list[dict[str, Any]] = cats.get("categories", [])
        self.label_overrides: dict[str, str] = cats.get("label_overrides", {})
        self._category_of: dict[str, tuple[str, str]] = {}
        for c in self.categories:
            for s in c["symptoms"]:
                self._category_of[s] = (c["id"], c["name"])

    # ----------------------------------------------------------- symptoms
    def symptom_label(self, symptom: str) -> str:
        return self.label_overrides.get(symptom, symptom_display_name(symptom))

    def symptom_category(self, symptom: str) -> tuple[str, str]:
        return self._category_of.get(symptom, ("other", "Other"))

    # ----------------------------------------------------------- diseases
    def disease_info(self, label: str) -> dict[str, Any]:
        """Entry for a model disease label; an explicit 'unavailable' stub if missing."""
        if label in self._by_label:
            return self._by_label[label]
        return {
            "label": label, "slug": slugify(label), "name": label, "info_available": False,
            "description": "Verified educational information is not available for this condition.",
            "common_symptoms": [], "self_care": [], "when_to_seek_care": [],
            "warning_signs": [], "references": [],
        }

    def disease_name(self, label: str) -> str:
        return self.disease_info(label)["name"]

    def by_slug(self, slug: str, labels: list[str]) -> dict[str, Any] | None:
        for label in labels:
            if slugify(label) == slug:
                return self.disease_info(label)
        return None
