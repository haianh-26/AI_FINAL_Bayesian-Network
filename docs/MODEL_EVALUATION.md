# Model Evaluation

All figures in this document come from `models/evaluation/evaluation_metrics.json`, produced by

```bat
cd backend
..\.venv\Scripts\python -m ml.evaluation.evaluate
```

on 2026-12-04 with model version 1.0.0. If you retrain the model, re-run that command and read the new JSON file; the numbers below will only stay valid if the data and configuration are the same. Training and evaluation are deterministic (fixed seed 42), and retraining reproduced exactly the same figures.

## 1. Protocol

| Item | Setting |
|---|---|
| Model evaluated | The saved artefact `models/bn_model.json`, the same file the API loads |
| Training data | `Training.csv` only (4,920 rows, 41 diseases, 131 symptoms) |
| Evaluation data | `Testing.csv` (42 rows), never used for fitting, tuning or model selection |
| Inference | `pgmpy.inference.VariableElimination`, with the **same semantics as the web app**: the symptoms marked `1` in a test record are PRESENT evidence and every other symptom is UNKNOWN (marginalised) |
| Prediction | Top-1 = arg max of the posterior; the full posterior is used for probabilistic metrics |
| Averaging | *macro* = unweighted mean over the classes present in the sample; *weighted* = support-weighted mean |
| Numerical safety | Probabilities are clipped to `[1e-15, 1]` and renormalised before log loss |
| Hyper-parameters | Laplace α = 1 was fixed before evaluation. No hyper-parameter was tuned |

## 2. Results on the independent Testing dataset

| Metric | Value |
|---|---|
| Accuracy (top-1) | **0.9286** (39 / 42) |
| Top-3 accuracy | 0.9762 (41 / 42) |
| Precision (macro / weighted) | 0.9146 / 0.9167 |
| Recall (macro / weighted) | 0.9390 / 0.9286 |
| F1-score (macro / weighted) | 0.9187 / 0.9127 |
| Log loss | 0.1566 |
| Multiclass Brier score (range 0-2) | 0.0738 |
| Mean probability assigned to the true class | 0.9491 |
| Expected Calibration Error (10 bins, top-label) | 0.0476 |

Artefacts in `models/evaluation/`:

- `confusion_matrix.csv` / `confusion_matrix.png`: 41 × 41 confusion matrix
- `classification_report.csv`: per-class precision, recall, F1 and support
- `test_predictions.csv`: each Testing row with its top-3 diseases and their probabilities
- `reliability_diagram.png`: calibration plot
- `evaluation_metrics.json`: every number in this document

### 2.1 Errors

All three misclassified records are listed in `test_predictions.csv`:

| Row | True disease | Predicted (probability) | True-class probability | Evidence size |
|---|---|---|---|---|
| 22 | Hepatitis D | Hepatitis E (0.536) | 0.460 (rank 2) | 9 |
| 29 | Heart attack | Tuberculosis (0.550) | 0.445 (rank 2) | 4 |
| 41 | Fungal infection | Chicken pox (0.961) | 0.007 (not in top 3) | 6 |

- **Rows 22 and 29** have symptom vectors that also appear in Training, yet the model ranks them second. This follows from the inference semantics: only *present* symptoms are evidence. Hepatitis D and E (and Heart attack and Tuberculosis) share the observed symptoms, and the competing disease shows them at least as often. A model that also used the *absent* symptoms as evidence would separate these classes, but it would treat everything a user leaves unticked as "absent", which is the wrong assumption for a symptom checker. Both errors are near ties (about 0.54 vs. 0.46), and the true disease is second in each case.
- **Row 41** is the only Testing vector that never occurs in Training. Its symptoms resemble the Chicken pox pattern more than the Fungal infection templates, and the model is **confidently wrong** (0.96). This is the clearest sign of over-confidence (see §5).

### 2.2 Calibration

| Confidence bin | Records | Mean top-1 probability | Observed accuracy |
|---|---|---|---|
| (0.5, 0.6] | 2 | 0.543 | 0.00 |
| (0.9, 1.0] | 40 | 0.998 | 0.975 |

With only 42 records the calibration estimate is coarse. The near-tie errors fall into the low-confidence bin, which is desirable. The confidently wrong row 41 lands in the high-confidence bin.

## 3. Why the Testing figures must be read with care

`DATASET_AUDIT.md` shows that **41 of 42 Testing symptom vectors (and labels) also appear in Training**, and that Training contains only 304 distinct rows. Testing accuracy therefore mostly measures whether the model can recognise patterns it has already seen. It does not tell us how well the model generalises to new patients. Two supplementary analyses were added to address this. They are reported for information only and were **not** used to choose or tune anything.

### 3.1 Pattern-grouped 5-fold cross-validation (inside Training)

`StratifiedGroupKFold` (shuffle, seed 42) groups every row by its exact symptom vector, so no validation pattern is ever seen during fitting. Each held-out pattern is evaluated once (304 patterns in total).

| Metric | Value |
|---|---|
| Pooled accuracy | **0.9507** |
| Pooled top-3 accuracy | 0.9967 |
| Macro F1 | 0.9455 |
| Log loss | 0.0992 |
| Brier score | 0.0594 |
| Fold accuracies | 0.9825, 0.9194, 0.9500, 0.9839, 0.9206 (mean 0.9513 ± 0.0283) |

Diseases with recall below 1.0 on unseen patterns: **Hepatitis D 0.10**, **Heart attack 0.20**, Hepatitis C 0.857, Chronic cholestasis 0.875 (`grouped_cv_per_class_recall.png`). The two weakest classes are the same ones that fail on the Testing set, which confirms that they are a structural weakness of positive-only evidence and not a quirk of one test row.

Caveat: unseen patterns in this dataset are close variants of the seen ones, so this analysis is still optimistic compared with real clinical data.

### 3.2 Partial-evidence robustness (Testing)

Real users report only a few symptoms. For each Testing record, *k* of its present symptoms were revealed at random (20 repeats, seed 42, 840 queries per *k*):

| Symptoms revealed | Top-1 accuracy | Top-3 accuracy | Mean true-class probability | Log loss |
|---|---|---|---|---|
| 1 | 0.4357 | 0.6595 | 0.356 | 1.447 |
| 2 | 0.7012 | 0.8988 | 0.708 | 0.583 |
| 3 | 0.8274 | 0.9417 | 0.843 | 0.311 |
| 4 | 0.8893 | 0.9690 | 0.906 | 0.215 |
| all (§2) | 0.9286 | 0.9762 | 0.949 | 0.157 |

Accuracy grows steadily with the amount of evidence, and the model's confidence (the mean true-class probability) falls when evidence is scarce. This is why the interface always shows the top three diseases with their probabilities instead of a single answer (`partial_evidence.png`).

### 3.3 Sensitivity to duplicate rows

Training contains 93.8 % exact duplicates. For comparison, a model was fitted on the 304 de-duplicated rows and evaluated on Testing. It reached the same accuracy (0.9286) and macro F1 (0.9187), a slightly lower log loss (0.1479 vs. 0.1566), a higher top-3 accuracy (1.00 vs. 0.976) and a lower mean true-class probability (0.909 vs. 0.949). Duplicates therefore mainly sharpen the probabilities and do not change the decisions. The deployed model keeps all rows, as documented in the audit, and this comparison was not used to select it.

## 4. Strengths

- Exact inference: the posteriors are computed by Variable Elimination, not approximated. Tests confirm they match the analytic Naive Bayes posterior to 1e-9.
- High top-3 accuracy in every analysis (≥ 0.976 with full evidence, 0.90 with only two symptoms).
- Transparent: every prediction can be explained with the learned `P(symptom | disease)` values, which the UI shows as "Learned from the dataset".
- Laplace smoothing means that no unseen symptom combination makes a disease impossible.
- Fast and light: training takes under 1 s and a query takes about 10 ms on a CPU.

## 5. Weaknesses and limitations

- **Conditional independence assumption.** The Naive Bayes structure assumes that symptoms are independent once the disease is known. In this data, six groups of symptoms are *perfectly* correlated, for example `congestion`, `loss_of_smell`, `redness_of_eyes`, `runny_nose`, `sinus_pressure` and `throat_irritation`. Selecting all of them multiplies the same evidence six times, which pushes posteriors towards 0 or 1. This is the main cause of over-confidence, as row 41 shows (0.96 on a wrong disease).
- **Positive-only evidence.** Because unselected symptoms are unknown, the model cannot use the absence of a typical symptom to rule a disease out. Classes whose present-symptom profiles are nested inside another class (Hepatitis D vs. E, Heart attack vs. Tuberculosis) are therefore hard to separate.
- **Class balance.** Every disease has exactly 120 Training rows, so the learned prior is uniform (1/41). That is fair to every class but does not reflect real prevalence: a common cold is far more common than a heart attack in practice. Posteriors are *relative to this dataset*.
- **Small, templated dataset.** Training holds only 5-10 distinct symptom patterns per disease, and Testing almost entirely overlaps Training. Reported accuracy overstates real-world performance.
- **Closed world.** Only 41 diseases exist for the model. A patient with any other condition will still receive a top-3 list drawn from these 41.

## 6. Why posterior probabilities are not clinical certainty

A posterior such as "Fungal infection 98 %" means: *given this dataset, the Naive Bayes assumption and the selected symptoms, 98 % of the model's probability mass is on this label.* It does **not** mean a 98 % chance that the user has the disease, for several reasons:

1. The model knows nothing about age, sex, history, duration, severity, examination or tests.
2. The prior is uniform over 41 diseases, not real prevalence.
3. Correlated symptoms inflate confidence (see §5).
4. Any condition outside the 41 classes is invisible to the model.
5. The dataset is a small public teaching dataset, not clinically validated data.

For these reasons the application presents every result as educational, shows a medical disclaimer on every result page, and keeps the knowledge-base content separate from the model's output.
