"""Exact Bayesian inference over the trained disease network.

Inference semantics (identical in the web API and in the evaluation):

* a selected symptom is observed as PRESENT (state ``1``);
* an unselected symptom is UNKNOWN - it is *not* passed as evidence and is
  therefore summed out (marginalised) by Variable Elimination.

Because every unobserved symptom node is a leaf, summing it out contributes a
factor ``sum_s P(s | d) = 1``; the posterior is therefore

    P(d | e) proportional to P(d) * prod_{s in selected} P(s = 1 | d).

That closed form is used only in the test-suite to cross-check the pgmpy
result; predictions themselves always come from
:class:`pgmpy.inference.VariableElimination`.
"""

from __future__ import annotations

import json
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable

import numpy as np
from pgmpy.inference import VariableElimination
from pgmpy.models import DiscreteBayesianNetwork

from ml import config
from ml.training.serialization import load_model


class InvalidSymptomError(ValueError):
    """Raised when evidence references symptoms that are not model nodes."""

    def __init__(self, unknown: list[str]):
        self.unknown = unknown
        super().__init__(f"Unknown symptom(s): {', '.join(unknown)}")


@dataclass(frozen=True)
class DiseaseProbability:
    disease: str
    probability: float


@dataclass(frozen=True)
class Prediction:
    selected_symptoms: list[str]
    distribution: list[DiseaseProbability]  # full posterior, sorted descending

    def top(self, k: int = config.TOP_K) -> list[DiseaseProbability]:
        return self.distribution[:k]

    def as_dict(self) -> dict[str, float]:
        return {d.disease: d.probability for d in self.distribution}


class BayesianDiseasePredictor:
    """Wraps a trained network and a single Variable Elimination engine."""

    def __init__(self, model: DiscreteBayesianNetwork, target: str = config.TARGET_NODE,
                 metadata: dict[str, Any] | None = None):
        self.model = model
        self.target = target
        self.metadata = metadata or {}
        self.symptoms: list[str] = sorted(n for n in model.nodes() if n != target)
        self._symptom_set = frozenset(self.symptoms)
        self.classes: list[str] = list(model.get_cpds(target).state_names[target])
        self._engine = VariableElimination(model)
        self._lock = threading.Lock()  # pgmpy engines are not documented as thread-safe

        # P(symptom = 1 | disease) lookup, used only to *explain* results.
        self._likelihood: dict[str, np.ndarray] = {}
        for s in self.symptoms:
            cpd = model.get_cpds(s)
            idx = list(cpd.state_names[s]).index(config.PRESENT)
            col_order = list(cpd.state_names[target])
            row = cpd.get_values()[idx]
            self._likelihood[s] = np.array([row[col_order.index(c)] for c in self.classes])

    # ------------------------------------------------------------------ #
    @classmethod
    def from_files(cls, model_path: Path = config.MODEL_FILE,
                   metadata_path: Path = config.MODEL_METADATA_FILE) -> "BayesianDiseasePredictor":
        model, target = load_model(model_path)
        metadata = {}
        if metadata_path.exists():
            metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        return cls(model, target, metadata)

    # ------------------------------------------------------------------ #
    def validate_symptoms(self, symptoms: Iterable[str]) -> list[str]:
        """Return de-duplicated symptoms (order preserved) or raise for unknown ones."""
        seen: dict[str, None] = {}
        for s in symptoms:
            seen.setdefault(s, None)
        cleaned = list(seen)
        unknown = [s for s in cleaned if s not in self._symptom_set]
        if unknown:
            raise InvalidSymptomError(unknown)
        return cleaned

    def predict(self, symptoms: Iterable[str]) -> Prediction:
        """Posterior P(Disease | selected symptoms = present) via Variable Elimination."""
        selected = self.validate_symptoms(symptoms)
        evidence = {s: config.PRESENT for s in selected}
        with self._lock:
            factor = self._engine.query(
                variables=[self.target],
                evidence=evidence or None,
                show_progress=False,
            )
        states = list(factor.state_names[self.target])
        values = np.asarray(factor.values, dtype=float)
        total = values.sum()
        if not np.isfinite(total) or total <= 0:
            raise RuntimeError("Inference produced an invalid distribution")
        values = values / total  # guard against floating-point drift
        dist = sorted(
            (DiseaseProbability(d, float(p)) for d, p in zip(states, values)),
            key=lambda x: (-x.probability, x.disease),
        )
        return Prediction(selected, dist)

    def symptom_likelihoods(self, disease: str, symptoms: Iterable[str]) -> dict[str, float]:
        """Learned P(symptom = present | disease) for each given symptom."""
        j = self.classes.index(disease)
        return {s: float(self._likelihood[s][j]) for s in symptoms}

    def prior(self) -> dict[str, float]:
        cpd = self.model.get_cpds(self.target)
        return {d: float(p) for d, p in zip(cpd.state_names[self.target], cpd.values)}
