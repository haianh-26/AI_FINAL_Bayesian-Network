"""Safe, human-readable serialisation of the trained network.

The model is stored as plain JSON (structure + CPD tables), never as a pickle,
so loading an artefact cannot execute arbitrary code. Loading rebuilds a
``pgmpy`` :class:`DiscreteBayesianNetwork` with :class:`TabularCPD` objects and
re-runs ``check_model()``.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any

import numpy as np
from pgmpy.factors.discrete import TabularCPD
from pgmpy.models import DiscreteBayesianNetwork

FORMAT_NAME = "healthcheck-bn-json"
FORMAT_VERSION = 1


def model_to_dict(model: DiscreteBayesianNetwork, target: str) -> dict[str, Any]:
    cpds = []
    for cpd in model.get_cpds():
        var = cpd.variable
        evidence = list(cpd.get_evidence())[::-1]  # pgmpy returns evidence reversed
        cpds.append({
            "variable": var,
            "variable_card": int(cpd.variable_card),
            "values": cpd.get_values().tolist(),
            "evidence": evidence,
            "evidence_card": [int(cpd.cardinality[cpd.variables.index(e)]) for e in evidence],
            "state_names": {k: list(v) for k, v in cpd.state_names.items()},
        })
    return {
        "format": FORMAT_NAME,
        "format_version": FORMAT_VERSION,
        "target": target,
        "nodes": list(model.nodes()),
        "edges": [list(e) for e in model.edges()],
        "cpds": cpds,
    }


def dict_to_model(payload: dict[str, Any]) -> DiscreteBayesianNetwork:
    if payload.get("format") != FORMAT_NAME:
        raise ValueError("Unrecognised model file format")
    if payload.get("format_version") != FORMAT_VERSION:
        raise ValueError(f"Unsupported model format version {payload.get('format_version')}")
    model = DiscreteBayesianNetwork()
    model.add_nodes_from(payload["nodes"])
    model.add_edges_from(tuple(e) for e in payload["edges"])
    cpds = []
    for c in payload["cpds"]:
        cpds.append(TabularCPD(
            variable=c["variable"],
            variable_card=c["variable_card"],
            values=np.asarray(c["values"], dtype=float),
            evidence=c["evidence"] or None,
            evidence_card=c["evidence_card"] or None,
            state_names=c["state_names"],
        ))
    model.add_cpds(*cpds)
    if not model.check_model():
        raise ValueError("Loaded model failed pgmpy check_model()")
    return model


def save_model(model: DiscreteBayesianNetwork, path: Path, target: str) -> str:
    """Write the model to ``path`` and return the SHA-256 of the file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(model_to_dict(model, target))
    path.write_text(text, encoding="utf-8")
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def load_model(path: Path) -> tuple[DiscreteBayesianNetwork, str]:
    """Load a model saved by :func:`save_model`. Returns ``(model, target)``."""
    if not path.exists():
        raise FileNotFoundError(f"Model file not found: {path}")
    payload = json.loads(path.read_text(encoding="utf-8"))
    return dict_to_model(payload), payload["target"]


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()
