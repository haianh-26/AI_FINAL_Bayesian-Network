"""Train the disease Bayesian Network on the Training dataset only.

Usage (from ``backend/``)::

    python -m ml.training.train [--alpha 1.0]

Outputs:
    models/bn_model.json        - network structure + CPDs (safe JSON format)
    models/model_metadata.json  - reproducibility metadata
"""

from __future__ import annotations

import argparse
import json
import platform
import random
import sys
from datetime import datetime, timezone
from importlib import metadata as importlib_metadata

import numpy as np

from ml import config
from ml.inference.predictor import BayesianDiseasePredictor
from ml.preprocessing.loader import DatasetError, prepare_datasets, symptom_display_name
from ml.training.bayesian_network import train_network, validate_network
from ml.training.serialization import file_sha256, load_model, save_model

PACKAGES = ["pgmpy", "pandas", "numpy", "scikit-learn", "networkx", "scipy", "matplotlib"]


def dependency_versions() -> dict[str, str]:
    out = {"python": platform.python_version()}
    for pkg in PACKAGES:
        try:
            out[pkg] = importlib_metadata.version(pkg)
        except importlib_metadata.PackageNotFoundError:
            out[pkg] = "not installed"
    return out


def set_seeds(seed: int = config.RANDOM_SEED) -> None:
    random.seed(seed)
    np.random.seed(seed)


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--alpha", type=float, default=config.LAPLACE_ALPHA,
                        help="Dirichlet pseudo-count (1.0 = Laplace smoothing)")
    args = parser.parse_args(argv)
    set_seeds()

    try:
        prep = prepare_datasets()
    except DatasetError as exc:
        raise SystemExit(f"[train] ERROR: {exc}")

    print(f"[train] Training rows: {len(prep.train)} | symptoms: {len(prep.features)} | diseases: {len(prep.classes)}")
    # NOTE: only prep.train is used below. prep.test is never touched here.
    model = train_network(prep.train, prep.features, prep.classes, alpha=args.alpha)
    validation = validate_network(model, prep.features, prep.classes)
    print(f"[train] Validation: {validation}")

    sha = save_model(model, config.MODEL_FILE, config.TARGET_NODE)

    # Verify the artefact round-trips to an identical network.
    reloaded, target = load_model(config.MODEL_FILE)
    validate_network(reloaded, prep.features, prep.classes)
    for node in model.nodes():
        a, b = model.get_cpds(node), reloaded.get_cpds(node)
        assert np.allclose(a.get_values(), b.get_values()), f"Round-trip mismatch for {node}"
    probe = prep.features[:3]
    p1 = BayesianDiseasePredictor(model).predict(probe).as_dict()
    p2 = BayesianDiseasePredictor(reloaded).predict(probe).as_dict()
    assert all(abs(p1[k] - p2[k]) < 1e-12 for k in p1), "Round-trip inference mismatch"
    print("[train] Saved model reloaded and verified (CPDs + inference identical).")

    rep = prep.report["training"]
    metadata = {
        "model_name": "HealthCheck Disease Bayesian Network",
        "model_version": config.MODEL_VERSION,
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "structure": "Naive Bayes-structured Bayesian Network (Disease -> every symptom)",
        "inference": "pgmpy.inference.VariableElimination; selected symptoms = present, others unknown (marginalised)",
        "target_node": config.TARGET_NODE,
        "n_symptoms": len(prep.features),
        "n_diseases": len(prep.classes),
        "symptoms": prep.features,
        "symptom_labels": {f: symptom_display_name(f) for f in prep.features},
        "diseases": prep.classes,
        "training_config": {
            "estimator": "pgmpy.parameter_estimator.DiscreteBayesianEstimator",
            "prior_type": "dirichlet",
            "pseudo_count_alpha": args.alpha,
            "smoothing": "Laplace (add-one)" if args.alpha == 1.0 else f"Additive (alpha={args.alpha})",
            "random_seed": config.RANDOM_SEED,
            "training_rows": len(prep.train),
            "duplicates_policy": rep["duplicates_policy"],
        },
        "preprocessing_config": {
            "target_column_raw": rep["target_column"],
            "dropped_empty_columns": rep["dropped_empty_columns"],
            "renamed_columns": rep["renamed_columns"],
            "merged_columns": {k: v["source_columns"] for k, v in rep["merged_columns"].items()},
            "label_normalisation": "strip + collapse internal whitespace",
            "missing_feature_values": "filled with 0 (none present)",
        },
        "dataset_schema": {
            "training_file": config.TRAINING_CSV.name,
            "training_sha256": file_sha256(config.TRAINING_CSV),
            "testing_file": config.TESTING_CSV.name,
            "testing_sha256": file_sha256(config.TESTING_CSV),
            "training_raw_shape": rep["raw_shape"],
            "feature_dtype": "int {0,1}",
        },
        "validation": validation,
        "model_file": config.MODEL_FILE.name,
        "model_sha256": sha,
        "dependencies": dependency_versions(),
        "platform": f"{platform.system()} {platform.release()} ({platform.machine()})",
        "command": " ".join(["python", "-m", "ml.training.train", *sys.argv[1:]]),
    }
    config.MODEL_METADATA_FILE.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    print(f"[train] Model written to {config.MODEL_FILE}")
    print(f"[train] Metadata written to {config.MODEL_METADATA_FILE}")


if __name__ == "__main__":
    main()
