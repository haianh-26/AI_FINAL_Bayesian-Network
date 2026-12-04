"""Central configuration for the HealthCheck machine-learning pipeline.

All paths are resolved relative to the repository root so the pipeline can be
run from any working directory. The original ``Training.csv`` and
``Testing.csv`` files are only ever *read*; every derived artefact is written
to ``datasets/processed`` or ``models``.
"""

from __future__ import annotations

from pathlib import Path

# --------------------------------------------------------------------------- #
# Paths
# --------------------------------------------------------------------------- #
BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_DIR.parent

# Original datasets (read-only, never modified)
TRAINING_CSV = PROJECT_ROOT / "Training.csv"
TESTING_CSV = PROJECT_ROOT / "Testing.csv"

# Derived artefacts
PROCESSED_DIR = PROJECT_ROOT / "datasets" / "processed"
PROCESSED_TRAIN = PROCESSED_DIR / "train_clean.csv"
PROCESSED_TEST = PROCESSED_DIR / "test_clean.csv"
PREPROCESSING_REPORT = PROCESSED_DIR / "preprocessing_report.json"

MODELS_DIR = PROJECT_ROOT / "models"
MODEL_FILE = MODELS_DIR / "bn_model.json"
MODEL_METADATA_FILE = MODELS_DIR / "model_metadata.json"
EVALUATION_DIR = MODELS_DIR / "evaluation"

DOCS_DIR = PROJECT_ROOT / "docs"
DATASET_AUDIT_MD = DOCS_DIR / "DATASET_AUDIT.md"

# --------------------------------------------------------------------------- #
# Modelling constants
# --------------------------------------------------------------------------- #
TARGET_NODE = "disease"
RAW_TARGET_CANDIDATES = ("prognosis", "disease", "diagnosis", "label", "target")

#: Laplace (add-one) smoothing: a symmetric Dirichlet prior with pseudo-count 1
#: on every cell of every CPD. Fixed a priori; never tuned on Testing data.
LAPLACE_ALPHA = 1.0

#: Symptom node states. 0 = symptom not recorded, 1 = symptom present.
SYMPTOM_STATES = [0, 1]
PRESENT = 1

RANDOM_SEED = 42
MODEL_VERSION = "1.0.0"
TOP_K = 3
