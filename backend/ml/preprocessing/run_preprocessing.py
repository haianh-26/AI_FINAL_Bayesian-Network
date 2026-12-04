"""Standalone preprocessing step.

Reads ``Training.csv`` / ``Testing.csv`` (unchanged), writes cleaned copies and
a JSON report to ``datasets/processed/``.

Usage (from ``backend/``)::

    python -m ml.preprocessing.run_preprocessing
"""

from __future__ import annotations

import json

from ml import config
from ml.preprocessing.loader import DatasetError, prepare_datasets


def main() -> None:
    try:
        prep = prepare_datasets()
    except DatasetError as exc:
        raise SystemExit(f"[preprocessing] ERROR: {exc}")

    config.PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    prep.train.to_csv(config.PROCESSED_TRAIN, index=False)
    prep.test.to_csv(config.PROCESSED_TEST, index=False)
    report = {
        "features": prep.features,
        "classes": prep.classes,
        **prep.report,
    }
    config.PREPROCESSING_REPORT.write_text(json.dumps(report, indent=2), encoding="utf-8")

    print(f"[preprocessing] Training: {prep.train.shape}  Testing: {prep.test.shape}")
    print(f"[preprocessing] {len(prep.features)} symptom features, {len(prep.classes)} diseases")
    ov = prep.report["overlap"]
    print(f"[preprocessing] Testing symptom vectors also in Training: "
          f"{ov['test_symptom_vectors_seen_in_training']}/{ov['test_rows']}")
    print(f"[preprocessing] Outputs written to {config.PROCESSED_DIR}")


if __name__ == "__main__":
    main()
