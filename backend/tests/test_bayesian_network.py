"""Bayesian Network structure, CPDs, serialisation and Variable Elimination inference."""

from __future__ import annotations

import math

import networkx as nx
import numpy as np
import pytest

from ml import config
from ml.inference.predictor import BayesianDiseasePredictor, InvalidSymptomError
from ml.training.bayesian_network import build_structure, validate_network
from ml.training.serialization import load_model, save_model

T = config.TARGET_NODE


# ------------------------------------------------------------------ structure
def test_structure_is_naive_bayes_dag(trained_model, prepared):
    g = nx.DiGraph(trained_model.edges())
    assert nx.is_directed_acyclic_graph(g)
    assert trained_model.get_parents(T) == []
    for f in prepared.features:
        assert trained_model.get_parents(f) == [T]
    assert len(trained_model.edges()) == len(prepared.features)


def test_target_name_collision_rejected():
    with pytest.raises(ValueError):
        build_structure(["a", T])


def test_validate_network_passes(trained_model, prepared):
    result = validate_network(trained_model, prepared.features, prepared.classes)
    assert result["check_model"] and result["is_dag"]


# ------------------------------------------------------------------ CPDs
def test_cpds_normalised_and_strictly_positive(trained_model, prepared):
    prior = trained_model.get_cpds(T)
    assert math.isclose(prior.values.sum(), 1.0, abs_tol=1e-12)
    for f in prepared.features:
        vals = trained_model.get_cpds(f).get_values()
        assert np.allclose(vals.sum(axis=0), 1.0)
        assert (vals > 0).all()


def test_cpd_matches_laplace_formula(trained_model, prepared):
    """P(s=1|d) must equal (count(s=1,d) + 1) / (count(d) + 2) for alpha = 1."""
    data = prepared.train
    for symptom in ("itching", "high_fever", "fluid_overload"):
        cpd = trained_model.get_cpds(symptom)
        present_row = list(cpd.state_names[symptom]).index(1)
        for j, d in enumerate(cpd.state_names[T]):
            sub = data[data[T] == d]
            expected = (sub[symptom].sum() + 1) / (len(sub) + 2)
            assert math.isclose(cpd.get_values()[present_row, j], expected, rel_tol=1e-12)


def test_prior_matches_training_frequencies(trained_model, prepared):
    cpd = trained_model.get_cpds(T)
    counts = prepared.train[T].value_counts()
    n, k = len(prepared.train), len(prepared.classes)
    for d, p in zip(cpd.state_names[T], cpd.values):
        assert math.isclose(p, (counts[d] + 1) / (n + k), rel_tol=1e-12)


# ------------------------------------------------------------------ serialisation
def test_serialisation_round_trip(trained_model, prepared, tmp_path):
    path = tmp_path / "model.json"
    save_model(trained_model, path, T)
    loaded, target = load_model(path)
    assert target == T
    assert set(loaded.nodes()) == set(trained_model.nodes())
    for node in trained_model.nodes():
        assert np.allclose(loaded.get_cpds(node).get_values(), trained_model.get_cpds(node).get_values())
    validate_network(loaded, prepared.features, prepared.classes)


def test_saved_artifact_loads(saved_predictor, prepared):
    assert saved_predictor.symptoms == sorted(prepared.features)
    assert saved_predictor.classes == prepared.classes
    assert saved_predictor.metadata["model_version"] == config.MODEL_VERSION


def test_corrupt_model_file_rejected(tmp_path):
    bad = tmp_path / "bad.json"
    bad.write_text('{"format": "something-else"}', encoding="utf-8")
    with pytest.raises(ValueError):
        load_model(bad)


# ------------------------------------------------------------------ inference
def closed_form(model, classes, evidence):
    """P(d|e) proportional to P(d) * prod_{s in e} P(s=1|d) (unselected symptoms summed out)."""
    prior = model.get_cpds(T)
    logp = np.log(np.array([prior.values[list(prior.state_names[T]).index(c)] for c in classes]))
    for s in evidence:
        cpd = model.get_cpds(s)
        row = cpd.get_values()[list(cpd.state_names[s]).index(1)]
        order = list(cpd.state_names[T])
        logp += np.log(np.array([row[order.index(c)] for c in classes]))
    p = np.exp(logp - logp.max())
    return p / p.sum()


@pytest.mark.parametrize("evidence", [
    ["high_fever", "headache", "cough"],
    ["itching", "skin_rash", "nodal_skin_eruptions"],
    ["chest_pain"],
    ["yellowish_skin", "dark_urine", "nausea", "loss_of_appetite", "abdominal_pain"],
])
def test_variable_elimination_matches_closed_form(predictor, trained_model, prepared, evidence):
    """Proves unselected symptoms are marginalised (unknown), not treated as absent."""
    got = predictor.predict(evidence).as_dict()
    want = closed_form(trained_model, prepared.classes, evidence)
    for c, p in zip(prepared.classes, want):
        assert math.isclose(got[c], p, rel_tol=1e-9, abs_tol=1e-12)


def test_unselected_symptoms_are_not_absent_evidence(predictor, trained_model, prepared):
    """Explicit check: adding all other symptoms as ABSENT changes the posterior."""
    from pgmpy.inference import VariableElimination
    ev = ["high_fever", "headache"]
    unknown = predictor.predict(ev).as_dict()
    absent = {s: 0 for s in prepared.features if s not in ev}
    q = VariableElimination(trained_model).query([T], evidence={**{s: 1 for s in ev}, **absent},
                                                 show_progress=False)
    absent_dist = dict(zip(q.state_names[T], q.values))
    diff = max(abs(unknown[c] - absent_dist[c]) for c in prepared.classes)
    assert diff > 1e-3


def test_posterior_normalised_and_sorted(predictor):
    pred = predictor.predict(["vomiting", "fatigue"])
    probs = [d.probability for d in pred.distribution]
    assert math.isclose(sum(probs), 1.0, abs_tol=1e-9)
    assert probs == sorted(probs, reverse=True)
    assert all(0 <= p <= 1 for p in probs)
    assert len(pred.top()) == 3
    assert len(pred.distribution) == 41


def test_no_evidence_returns_prior(predictor):
    got = predictor.predict([]).as_dict()
    prior = predictor.prior()
    for d in prior:
        assert math.isclose(got[d], prior[d], rel_tol=1e-9)


def test_duplicate_evidence_is_deduplicated(predictor):
    a = predictor.predict(["cough", "cough"]).as_dict()
    b = predictor.predict(["cough"]).as_dict()
    assert a == b


def test_invalid_symptom_raises(predictor):
    with pytest.raises(InvalidSymptomError) as exc:
        predictor.predict(["cough", "not_a_symptom"])
    assert exc.value.unknown == ["not_a_symptom"]


def test_representative_training_pattern_predicted(predictor, prepared):
    """Sanity check: a full Training pattern recovers its own label as top-1."""
    row = prepared.train.iloc[0]
    evidence = [f for f in prepared.features if row[f] == 1]
    assert predictor.predict(evidence).top(1)[0].disease == row[T]
