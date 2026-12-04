"""Loading, cleaning and validation of the Training / Testing datasets.

Design decisions (all of them are reported in ``preprocessing_report.json`` and
``docs/DATASET_AUDIT.md``):

* The raw CSV header is read separately with :mod:`csv` because pandas silently
  renames duplicated headers (``fluid_overload`` -> ``fluid_overload.1``).
* Completely empty columns (e.g. the trailing ``Unnamed: 133`` produced by a
  trailing comma) are dropped.
* Symptom names are normalised to ``snake_case``; columns that normalise to the
  same name are merged with a logical OR.
* Disease labels are stripped and internal whitespace is collapsed. Spelling in
  the labels is *not* altered - human-readable names live in the knowledge base.
* Duplicate rows are **kept**: they carry the frequency information the dataset
  author encoded and removing 94 % of the training rows silently would violate
  the transparency requirement. Their count is reported.
* The Testing set is aligned to the Training feature schema; it is never used
  to fit anything.
"""

from __future__ import annotations

import csv
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

from ml import config


class DatasetError(RuntimeError):
    """Raised when a dataset cannot be located, read or validated."""


# --------------------------------------------------------------------------- #
# Name normalisation
# --------------------------------------------------------------------------- #
_NON_ALNUM = re.compile(r"[^0-9a-zA-Z]+")


def normalize_symptom_name(raw: str) -> str:
    """Convert a raw column header into a clean ``snake_case`` identifier.

    >>> normalize_symptom_name("spotting_ urination")
    'spotting_urination'
    >>> normalize_symptom_name("toxic_look_(typhos)")
    'toxic_look_typhos'
    """
    name = _NON_ALNUM.sub("_", raw.strip().lower())
    return re.sub(r"_+", "_", name).strip("_")


def normalize_label(raw: Any) -> str:
    """Strip a disease label and collapse repeated internal whitespace."""
    return re.sub(r"\s+", " ", str(raw)).strip()


def symptom_display_name(symptom: str) -> str:
    """Human readable label for a normalised symptom id."""
    text = symptom.replace("_", " ").strip()
    return text[:1].upper() + text[1:]


# --------------------------------------------------------------------------- #
# Raw reading
# --------------------------------------------------------------------------- #
def read_raw_header(path: Path) -> list[str]:
    """Return the raw header exactly as written in the file (no mangling)."""
    with path.open("r", newline="", encoding="utf-8") as fh:
        return next(csv.reader(fh))


def read_raw(path: Path) -> pd.DataFrame:
    """Read a raw dataset file, raising :class:`DatasetError` if impossible."""
    if not path.exists():
        raise DatasetError(f"Dataset not found: {path}")
    try:
        return pd.read_csv(path)
    except Exception as exc:  # pragma: no cover - defensive
        raise DatasetError(f"Could not read dataset {path}: {exc}") from exc


def detect_target_column(df: pd.DataFrame) -> str:
    """Identify the disease label column.

    Preference order: a column whose (normalised) name is a known target name,
    otherwise the only non-numeric, non-empty column.
    """
    for col in df.columns:
        if normalize_symptom_name(col) in config.RAW_TARGET_CANDIDATES:
            return col
    candidates = [
        c for c in df.columns
        if df[c].dtype == object and df[c].notna().any()
    ]
    if len(candidates) == 1:
        return candidates[0]
    raise DatasetError(
        f"Could not identify the target column automatically (candidates: {candidates})"
    )


# --------------------------------------------------------------------------- #
# Cleaning
# --------------------------------------------------------------------------- #
@dataclass
class CleanResult:
    """A cleaned dataset plus a log of every transformation applied."""

    data: pd.DataFrame  # columns: symptom features ... + config.TARGET_NODE
    features: list[str]
    report: dict[str, Any] = field(default_factory=dict)


def clean_dataset(path: Path) -> CleanResult:
    """Load and clean one dataset file. The file itself is never modified."""
    if not path.exists():
        raise DatasetError(f"Dataset not found: {path}")
    raw_header = read_raw_header(path)
    df = read_raw(path)
    if len(raw_header) != df.shape[1]:
        raise DatasetError(f"Header/column count mismatch in {path.name}")
    # pandas column name -> name as actually written in the file
    original_name = dict(zip(df.columns, raw_header))
    report: dict[str, Any] = {
        "file": path.name,
        "raw_shape": list(df.shape),
        "raw_header_duplicates": sorted(
            {h for h in raw_header if raw_header.count(h) > 1}
        ),
    }

    # 1. Drop completely empty columns.
    empty_cols = [c for c in df.columns if df[c].isna().all()]
    df = df.drop(columns=empty_cols)
    report["dropped_empty_columns"] = empty_cols

    # 2. Target column.
    target_raw = detect_target_column(df)
    report["target_column"] = target_raw
    missing_target = int(df[target_raw].isna().sum())
    if missing_target:
        df = df[df[target_raw].notna()]
    report["rows_dropped_missing_target"] = missing_target

    labels_raw = df[target_raw].astype(str)
    labels = labels_raw.map(normalize_label)
    report["labels_changed_by_normalisation"] = sorted(
        {f"{a!r} -> {b!r}" for a, b in zip(labels_raw, labels) if a != b}
    )

    # 3. Symptom columns: normalise names and merge collisions with OR.
    raw_features = [c for c in df.columns if c != target_raw]
    groups: dict[str, list[str]] = {}
    for col in raw_features:
        groups.setdefault(normalize_symptom_name(original_name[col]), []).append(col)

    missing_feature_values = int(df[raw_features].isna().sum().sum())
    report["missing_feature_values_filled_with_0"] = missing_feature_values

    feature_frame: dict[str, np.ndarray] = {}
    renamed: dict[str, str] = {}
    merged: dict[str, dict[str, Any]] = {}
    invalid_values: dict[str, list[Any]] = {}
    for name, cols in groups.items():
        block = df[cols].fillna(0)
        bad = sorted({v for v in pd.unique(block.values.ravel()) if v not in (0, 1)}, key=str)
        if bad:
            invalid_values[name] = bad
        values = block.astype(int).to_numpy()
        feature_frame[name] = (values.max(axis=1) > 0).astype(int)
        for c in cols:
            if c != name:
                renamed[c] = name
        if len(cols) > 1:
            merged[name] = {
                "source_columns": cols,
                "positives_per_source": [int(block[c].sum()) for c in cols],
                "positives_after_or": int(feature_frame[name].sum()),
            }
    if invalid_values:
        raise DatasetError(f"Non-binary symptom values found in {path.name}: {invalid_values}")

    report["renamed_columns"] = renamed
    report["merged_columns"] = merged

    features = sorted(feature_frame)
    out = pd.DataFrame(feature_frame, index=df.index)[features]
    out[config.TARGET_NODE] = labels.values
    out = out.reset_index(drop=True)

    report["clean_shape"] = list(out.shape)
    report["n_features"] = len(features)
    report["n_classes"] = int(out[config.TARGET_NODE].nunique())
    report["duplicate_rows"] = int(out.duplicated().sum())
    report["unique_rows"] = int(len(out) - report["duplicate_rows"])
    report["duplicates_policy"] = "kept (reported, not removed)"
    counts = out[config.TARGET_NODE].value_counts()
    report["class_counts"] = {k: int(v) for k, v in counts.sort_index().items()}
    report["imbalance_ratio_max_over_min"] = float(counts.max() / counts.min())
    return CleanResult(out, features, report)


def align_to_features(
    result: CleanResult, features: list[str]
) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Align a cleaned dataset to a reference feature list (Training schema)."""
    df = result.data
    extra = sorted(set(result.features) - set(features))
    missing = sorted(set(features) - set(result.features))
    aligned = df.reindex(columns=features + [config.TARGET_NODE], fill_value=0)
    return aligned, {
        "features_only_in_this_dataset_dropped": extra,
        "training_features_missing_here_filled_with_0": missing,
    }


def overlap_report(train: pd.DataFrame, test: pd.DataFrame, features: list[str]) -> dict[str, Any]:
    """Quantify how many Testing records also occur in Training (leakage check)."""
    train_keys = set(map(tuple, train[features + [config.TARGET_NODE]].to_numpy().tolist()))
    train_vecs = set(map(tuple, train[features].to_numpy().tolist()))
    test_rows = test[features + [config.TARGET_NODE]].to_numpy().tolist()
    exact = [i for i, r in enumerate(test_rows) if tuple(r) in train_keys]
    vec = [i for i, r in enumerate(test[features].to_numpy().tolist()) if tuple(r) in train_vecs]
    return {
        "test_rows": len(test_rows),
        "test_rows_identical_to_a_training_row": len(exact),
        "test_symptom_vectors_seen_in_training": len(vec),
        "test_row_indices_not_seen_in_training": [
            i for i in range(len(test_rows)) if i not in set(vec)
        ],
    }


def conflicting_patterns(df: pd.DataFrame, features: list[str]) -> int:
    """Number of identical symptom vectors mapped to more than one disease."""
    uniq = df.drop_duplicates()
    return int((uniq.groupby(features)[config.TARGET_NODE].nunique() > 1).sum())


@dataclass
class PreparedData:
    train: pd.DataFrame
    test: pd.DataFrame
    features: list[str]
    classes: list[str]
    report: dict[str, Any]


def prepare_datasets(
    train_path: Path = config.TRAINING_CSV, test_path: Path = config.TESTING_CSV
) -> PreparedData:
    """Full preprocessing pipeline used by training, evaluation and tests."""
    tr = clean_dataset(train_path)
    te = clean_dataset(test_path)
    features = tr.features  # Training defines the schema
    test_aligned, align = align_to_features(te, features)

    classes = sorted(tr.data[config.TARGET_NODE].unique())
    unseen = sorted(set(test_aligned[config.TARGET_NODE]) - set(classes))
    constant = [f for f in features if tr.data[f].nunique() == 1]

    report = {
        "training": tr.report,
        "testing": te.report,
        "schema_alignment": align,
        "test_labels_not_in_training": unseen,
        "training_constant_features": constant,
        "conflicting_patterns_training": conflicting_patterns(tr.data, features),
        "overlap": overlap_report(tr.data, test_aligned, features),
    }
    return PreparedData(tr.data, test_aligned, features, classes, report)
