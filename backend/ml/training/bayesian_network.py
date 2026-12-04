"""Construction, parameter learning and validation of the disease Bayesian Network.

Structure (Naive Bayes-shaped Bayesian Network)::

            Disease
         /    |     \\
      S_1    S_2 ... S_n

Joint distribution::

    P(Disease, S_1..S_n) = P(Disease) * prod_i P(S_i | Disease)

Parameters are learned from the Training data with
:class:`pgmpy.parameter_estimator.DiscreteBayesianEstimator` using a symmetric Dirichlet prior
with pseudo-count ``alpha`` on every CPD cell (``alpha = 1`` is Laplace /
add-one smoothing), so every probability is strictly positive.
"""

from __future__ import annotations

import logging

import networkx as nx
import numpy as np
import pandas as pd
from pgmpy.models import DiscreteBayesianNetwork
from pgmpy.parameter_estimator import DiscreteBayesianEstimator

from ml import config

logger = logging.getLogger(__name__)


def build_structure(features: list[str], target: str = config.TARGET_NODE) -> DiscreteBayesianNetwork:
    """Create the DAG with ``target`` as the single parent of every symptom node."""
    if target in features:
        raise ValueError(f"Target node name '{target}' collides with a feature name")
    model = DiscreteBayesianNetwork()
    model.add_node(target)
    model.add_nodes_from(features)
    model.add_edges_from((target, f) for f in features)
    return model


def fit_parameters(
    model: DiscreteBayesianNetwork,
    data: pd.DataFrame,
    classes: list[str],
    alpha: float = config.LAPLACE_ALPHA,
    target: str = config.TARGET_NODE,
) -> DiscreteBayesianNetwork:
    """Estimate every CPD from ``data`` with Laplace (Dirichlet) smoothing.

    ``state_names`` are fixed explicitly so that every symptom node always has
    both states ``0`` and ``1`` and the disease node has every class, even if
    a combination never occurs in the data.
    """
    if alpha <= 0:
        raise ValueError("alpha must be > 0 for Laplace smoothing")
    features = [n for n in model.nodes() if n != target]
    state_names = {target: list(classes), **{f: list(config.SYMPTOM_STATES) for f in features}}
    estimator = DiscreteBayesianEstimator(
        state_names=state_names, prior_type="dirichlet", pseudo_counts=alpha
    )
    estimator.fit(model, data[[target] + features])
    model.add_cpds(*estimator.parameters_)
    return model


def train_network(
    data: pd.DataFrame,
    features: list[str],
    classes: list[str],
    alpha: float = config.LAPLACE_ALPHA,
) -> DiscreteBayesianNetwork:
    """Build the structure, fit its parameters and validate the result."""
    model = build_structure(features)
    fit_parameters(model, data, classes, alpha=alpha)
    validate_network(model, features, classes)
    return model


def validate_network(
    model: DiscreteBayesianNetwork,
    features: list[str],
    classes: list[str],
    target: str = config.TARGET_NODE,
    atol: float = 1e-9,
) -> dict:
    """Run structural and numerical checks. Raises ``AssertionError`` on failure."""
    graph = nx.DiGraph(model.edges())
    graph.add_nodes_from(model.nodes())
    assert nx.is_directed_acyclic_graph(graph), "Network is not a DAG"
    assert set(model.nodes()) == set(features) | {target}, "Unexpected node set"
    assert len(model.edges()) == len(features), "Every symptom must have exactly one edge"
    for f in features:
        assert model.get_parents(f) == [target], f"{f} must have Disease as only parent"
    assert model.get_parents(target) == [], "Disease must be a root node"

    assert model.check_model(), "pgmpy check_model() failed"

    prior = model.get_cpds(target)
    assert list(prior.state_names[target]) == list(classes)
    assert np.isclose(prior.values.sum(), 1.0, atol=atol), "P(Disease) not normalised"
    for f in features:
        cpd = model.get_cpds(f)
        vals = cpd.get_values()  # shape (2, n_classes)
        assert vals.shape == (2, len(classes)), f"Bad CPD shape for {f}"
        assert np.all(vals > 0), f"Zero probability in CPD of {f} (smoothing failed)"
        assert np.allclose(vals.sum(axis=0), 1.0, atol=atol), f"CPD of {f} not normalised"
    return {
        "is_dag": True,
        "n_nodes": model.number_of_nodes(),
        "n_edges": len(model.edges()),
        "check_model": True,
        "all_cpds_normalised": True,
        "all_probabilities_strictly_positive": True,
    }
