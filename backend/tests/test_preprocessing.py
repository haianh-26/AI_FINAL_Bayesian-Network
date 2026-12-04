"""Dataset loading, cleaning, schema and leakage checks."""

from __future__ import annotations

import hashlib

import pandas as pd
import pytest

from ml import config
from ml.preprocessing.loader import (
    DatasetError,
    clean_dataset,
    detect_target_column,
    normalize_label,
    normalize_symptom_name,
    read_raw_header,
)


def test_original_datasets_exist_and_are_csv():
    assert config.TRAINING_CSV.exists() and config.TRAINING_CSV.suffix == ".csv"
    assert config.TESTING_CSV.exists() and config.TESTING_CSV.suffix == ".csv"


def test_preprocessing_does_not_modify_original_files():
    before = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in (config.TRAINING_CSV, config.TESTING_CSV)}
    clean_dataset(config.TRAINING_CSV)
    clean_dataset(config.TESTING_CSV)
    after = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in before}
    assert before == after


def test_target_detection():
    df = pd.read_csv(config.TRAINING_CSV)
    assert detect_target_column(df) == "prognosis"


def test_shapes_and_feature_count(prepared):
    assert prepared.train.shape == (4920, 132)  # 131 symptoms + disease
    assert prepared.test.shape == (42, 132)
    assert len(prepared.features) == 131
    assert len(prepared.classes) == 41
    assert config.TARGET_NODE not in prepared.features


def test_feature_values_are_binary(prepared):
    for df in (prepared.train, prepared.test):
        vals = set(pd.unique(df[prepared.features].values.ravel()))
        assert vals <= {0, 1}


def test_name_normalisation():
    assert normalize_symptom_name("spotting_ urination") == "spotting_urination"
    assert normalize_symptom_name("toxic_look_(typhos)") == "toxic_look_typhos"
    assert normalize_symptom_name("dischromic _patches") == "dischromic_patches"
    assert normalize_label("Diabetes ") == "Diabetes"
    assert normalize_label("(vertigo) Paroymsal  Positional Vertigo") == "(vertigo) Paroymsal Positional Vertigo"


def test_duplicate_header_is_merged(prepared):
    header = read_raw_header(config.TRAINING_CSV)
    assert header.count("fluid_overload") == 2
    assert prepared.features.count("fluid_overload") == 1
    merged = prepared.report["training"]["merged_columns"]["fluid_overload"]
    assert merged["positives_after_or"] == prepared.train["fluid_overload"].sum()


def test_empty_column_dropped(prepared):
    assert "Unnamed: 133" in prepared.report["training"]["dropped_empty_columns"]


def test_schema_compatible_and_labels_known(prepared):
    assert list(prepared.train.columns) == list(prepared.test.columns)
    assert prepared.report["test_labels_not_in_training"] == []
    align = prepared.report["schema_alignment"]
    assert align["features_only_in_this_dataset_dropped"] == []
    assert align["training_features_missing_here_filled_with_0"] == []


def test_duplicates_are_kept_and_reported(prepared):
    rep = prepared.report["training"]
    assert rep["duplicate_rows"] == int(prepared.train.duplicated().sum())
    assert len(prepared.train) == 4920


def test_overlap_is_measured(prepared):
    ov = prepared.report["overlap"]
    assert ov["test_rows"] == 42
    assert 0 <= ov["test_symptom_vectors_seen_in_training"] <= 42


def test_missing_file_raises(tmp_path):
    with pytest.raises(DatasetError):
        clean_dataset(tmp_path / "missing.csv")


def test_non_binary_value_rejected(tmp_path):
    p = tmp_path / "bad.csv"
    p.write_text("itching,cough,prognosis\n1,2,Flu\n0,1,Cold\n", encoding="utf-8")
    with pytest.raises(DatasetError):
        clean_dataset(p)
