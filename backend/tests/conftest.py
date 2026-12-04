from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from ml import config
from ml.inference.predictor import BayesianDiseasePredictor
from ml.preprocessing.loader import prepare_datasets
from ml.training.bayesian_network import train_network


@pytest.fixture(scope="session")
def prepared():
    return prepare_datasets()


@pytest.fixture(scope="session")
def trained_model(prepared):
    """A freshly trained network (Training data only)."""
    return train_network(prepared.train, prepared.features, prepared.classes)


@pytest.fixture(scope="session")
def predictor(trained_model):
    return BayesianDiseasePredictor(trained_model)


@pytest.fixture(scope="session")
def saved_predictor():
    if not config.MODEL_FILE.exists():
        pytest.skip("Saved model not found - run `python -m ml.training.train` first")
    return BayesianDiseasePredictor.from_files()


@pytest.fixture(scope="module")
def client():
    from app.main import create_app
    with TestClient(create_app()) as c:
        yield c
