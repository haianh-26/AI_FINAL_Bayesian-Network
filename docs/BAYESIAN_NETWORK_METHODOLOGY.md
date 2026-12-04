# Bayesian Network Methodology

## 1. Problem formulation

Each patient record has a categorical variable **Disease** *D* with 41 states (the labels in `Training.csv`) and 131 binary symptom variables *S₁ … S₁₃₁*, where state `1` means the symptom is present and `0` means it was not recorded. Given a set of symptoms that a user reports as present, the goal is the posterior distribution

$$P(D \mid S_{i_1}=1, \dots, S_{i_k}=1).$$

## 2. Network structure

The model is a discrete Bayesian Network (`pgmpy.models.DiscreteBayesianNetwork`) with a Naive Bayes shape:

```text
                 Disease (41 states)
     ┌──────────┬────┴─────┬──────────────┐
     ▼          ▼          ▼              ▼
  itching   skin_rash   high_fever  …  yellow_crust_ooze     (131 binary nodes)
```

- 132 nodes and 131 directed edges, each from `disease` to one symptom.
- `disease` is the only root node; every symptom has exactly one parent.
- The graph is a directed acyclic graph. This is checked with `networkx.is_directed_acyclic_graph` and `pgmpy`'s `check_model()`.

### Factorisation

$$P(D, S_1, \dots, S_n) = P(D)\prod_{i=1}^{n} P(S_i \mid D)$$

### Conditional independence assumption

The structure implies $S_i \perp S_j \mid D$ for all $i \ne j$: once the disease is known, one symptom carries no extra information about another. This keeps the model tractable (41 + 131 × 41 × 2 parameters) and interpretable. In this dataset, however, the assumption is clearly violated: `DATASET_AUDIT.md` lists six groups of perfectly co-occurring symptoms. The effect is double counting of evidence and over-confident posteriors (see `MODEL_EVALUATION.md` §5). Learning a richer structure, for example a tree-augmented network, would need far more distinct patterns than the 304 unique Training rows, so the Naive Bayes form was chosen as the project specification required.

## 3. Parameter learning

Implemented in `backend/ml/training/bayesian_network.py` with `pgmpy.parameter_estimator.DiscreteBayesianEstimator`, `prior_type="dirichlet"` and `pseudo_counts = α = 1`, which is **Laplace (add-one) smoothing**. State names are fixed explicitly: symptoms always have states `{0, 1}` and the disease node always has all 41 classes.

For *N* training rows, *K* = 41 classes, class counts *N_d* and co-occurrence counts *N_{d,i}* (rows with disease *d* and *S_i = 1*):

$$P(D=d) = \frac{N_d + 1}{N + K}, \qquad P(S_i = 1 \mid D=d) = \frac{N_{d,i} + 1}{N_d + 2}.$$

With *N_d* = 120 for every class, the prior is uniform (1/41 ≈ 0.0244). A symptom never observed with a disease gets probability 1/122 ≈ 0.0082 instead of 0, so no single unexpected symptom can eliminate a disease. The unit tests check that every CPD entry equals these formulas exactly.

Only `Training.csv` is used. α was fixed a priori and was never tuned on `Testing.csv`.

### Validation performed after training

1. The graph is acyclic, has the expected node and edge sets, and every symptom's only parent is `disease`.
2. `model.check_model()` passes.
3. Every CPD column sums to 1 (tolerance 1e-9).
4. Every probability is strictly positive (smoothing worked).
5. The saved JSON model is reloaded, its CPDs are compared value by value, and a probe query gives identical posteriors.

## 4. Inference

Implemented in `backend/ml/inference/predictor.py` with `pgmpy.inference.VariableElimination`. A single engine is created when the model loads and is reused for every request, behind a thread lock.

### Evidence semantics

| User action | Treatment in the network |
|---|---|
| Symptom selected | Observed evidence `S_i = 1` (PRESENT) |
| Symptom not selected | **Not observed** (UNKNOWN), so it is summed out |

Unselected symptoms are *not* set to 0. For an unobserved leaf node, summing it out contributes $\sum_{s} P(S_i=s\mid D)=1$, so the posterior reduces to

$$P(D=d \mid e) = \frac{P(d)\prod_{i \in e} P(S_i=1 \mid d)}{\sum_{d'} P(d')\prod_{i\in e} P(S_i=1\mid d')}.$$

Predictions are always computed by Variable Elimination. The closed form above is used only in the test suite (`tests/test_bayesian_network.py`) to show that pgmpy's result matches the marginalisation semantics to a relative tolerance of 1e-9. A separate test shows that treating unselected symptoms as absent would give a measurably different posterior.

### Output

The full posterior over all 41 diseases is renormalised (to guard against floating-point drift), sorted in descending order (ties broken by name), and validated: it must be finite and sum to 1. The API returns the top three. For explanation it also returns the learned `P(S_i = 1 | d)` for each selected symptom and each top disease. These values are read from the CPDs and do not influence the ranking.

### Input validation

Unknown symptom names raise `InvalidSymptomError`, which the API turns into HTTP 422. Duplicates are removed in the predictor and rejected by the API schema. An empty evidence set returns the prior, but the API requires at least one symptom.

## 5. Serialisation and reproducibility

- `models/bn_model.json` stores the nodes, edges and every CPD (values, evidence, state names) as plain JSON. No pickle is used, so loading cannot execute code. The loader rebuilds `TabularCPD` objects and re-runs `check_model()`.
- `models/model_metadata.json` records the model version, training timestamp, estimator and smoothing settings, random seed, preprocessing decisions, SHA-256 hashes of both dataset files and of the model file, the feature and class lists, validation results, and dependency versions (Python 3.10.11, pgmpy 1.1.2, pandas 2.3.3, NumPy 2.2.6, scikit-learn 1.7.2, NetworkX 3.4.2).
- Seeds are fixed (`random`, NumPy, and every scikit-learn splitter use 42). Training itself is deterministic counting.

### Retraining manually

```bat
cd backend
..\.venv\Scripts\python -m ml.preprocessing.run_preprocessing
..\.venv\Scripts\python -m ml.preprocessing.audit
..\.venv\Scripts\python -m ml.training.train            REM optional: --alpha 1.0
..\.venv\Scripts\python -m ml.evaluation.evaluate
```

`scripts\train_model.bat` runs all four steps. Restart the backend afterwards so it loads the new model. Starting the application never retrains the model.
