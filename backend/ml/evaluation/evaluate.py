"""Evaluate the saved Bayesian Network on the independent Testing dataset.

Usage (from ``backend/``)::

    python -m ml.evaluation.evaluate

Primary evaluation
    The *saved* model (``models/bn_model.json``, trained on Training only) is
    evaluated on ``Testing.csv`` with exactly the web-app semantics: for each
    record, the symptoms marked 1 are passed as PRESENT evidence; every other
    symptom is left UNKNOWN and marginalised by Variable Elimination.

Supplementary analyses (reported, never used to choose or tune anything)
    A. Pattern-grouped 5-fold cross-validation *inside Training*: rows with an
       identical symptom vector are kept in the same fold, so every validation
       pattern is unseen during fitting. Needed because 41/42 Testing vectors
       also appear in Training (see DATASET_AUDIT.md).
    B. Partial-evidence robustness on Testing: only k randomly chosen present
       symptoms of each record are revealed (fixed seed), mimicking users who
       report few symptoms.
    C. Duplicate-sensitivity: a model fitted on de-duplicated Training rows.

Outputs are written to ``models/evaluation/``.
"""

from __future__ import annotations

import json
import warnings
from datetime import datetime, timezone

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402
from sklearn.model_selection import StratifiedGroupKFold  # noqa: E402

from ml import config  # noqa: E402
from ml.evaluation.metrics import (  # noqa: E402
    calibration_table,
    compute_metrics,
    confusion,
    per_class_report,
)
from ml.inference.predictor import BayesianDiseasePredictor  # noqa: E402
from ml.preprocessing.loader import prepare_datasets  # noqa: E402
from ml.training.bayesian_network import train_network  # noqa: E402

NAVY = "#102B46"
TEAL = "#16B8A6"
GRID = "#E5E9EF"

# sklearn warns when #classes > 50% of #samples (41 classes, 42 test rows); harmless here.
warnings.filterwarnings("ignore", message="The number of unique classes is greater than 50%")
TEXT = "#334155"


# --------------------------------------------------------------------------- #
def predict_matrix(predictor: BayesianDiseasePredictor, evidence_sets: list[list[str]],
                   classes: list[str]) -> np.ndarray:
    """Posterior matrix (n_samples x n_classes), columns ordered as ``classes``."""
    out = np.zeros((len(evidence_sets), len(classes)))
    col = {c: i for i, c in enumerate(classes)}
    for r, ev in enumerate(evidence_sets):
        for d, p in predictor.predict(ev).as_dict().items():
            out[r, col[d]] = p
    return out


def positive_symptoms(df: pd.DataFrame, features: list[str]) -> list[list[str]]:
    """Only the symptoms marked 1 become evidence; zeros are treated as unknown."""
    arr = df[features].to_numpy()
    return [[features[j] for j in np.flatnonzero(row)] for row in arr]


# --------------------------------------------------------------------------- #
def grouped_cv(train: pd.DataFrame, features: list[str], classes: list[str],
               n_splits: int = 5) -> dict:
    T = config.TARGET_NODE
    groups = pd.factorize(train[features].astype(str).agg("".join, axis=1))[0]
    sgkf = StratifiedGroupKFold(n_splits=n_splits, shuffle=True, random_state=config.RANDOM_SEED)
    y_all, p_all, folds = [], [], []
    for k, (tr_idx, va_idx) in enumerate(sgkf.split(train, train[T], groups)):
        fold_train = train.iloc[tr_idx]
        # evaluate each unseen pattern once (duplicates would only re-weight it)
        fold_val = train.iloc[va_idx].drop_duplicates()
        model = train_network(fold_train, features, classes)
        pred = BayesianDiseasePredictor(model)
        proba = predict_matrix(pred, positive_symptoms(fold_val, features), classes)
        y = fold_val[T].tolist()
        m = compute_metrics(y, proba, classes)
        folds.append({"fold": k, "n_val_patterns": len(y), "accuracy": m["accuracy"],
                      "top3_accuracy": m["top3_accuracy"], "f1_macro": m["f1_macro"]})
        y_all += y
        p_all.append(proba)
    proba = np.vstack(p_all)
    pooled = compute_metrics(y_all, proba, classes)
    y_pred = [classes[i] for i in proba.argmax(axis=1)]
    rep = per_class_report(y_all, y_pred, classes)
    return {
        "description": "StratifiedGroupKFold inside Training; groups = identical symptom vectors; "
                       "each held-out pattern evaluated once.",
        "n_splits": n_splits,
        "folds": folds,
        "pooled": pooled,
        "per_class_recall": {c: rep[c]["recall"] for c in classes if c in rep},
        "fold_accuracy_mean": float(np.mean([f["accuracy"] for f in folds])),
        "fold_accuracy_std": float(np.std([f["accuracy"] for f in folds])),
    }


def partial_evidence(predictor: BayesianDiseasePredictor, test: pd.DataFrame, features: list[str],
                     classes: list[str], ks=(1, 2, 3, 4), repeats: int = 20) -> dict:
    rng = np.random.default_rng(config.RANDOM_SEED)
    full = positive_symptoms(test, features)
    y = test[config.TARGET_NODE].tolist()
    rows = []
    for k in ks:
        ys, evs = [], []
        for _ in range(repeats):
            for sy, ev in zip(y, full):
                take = min(k, len(ev))
                evs.append(list(rng.choice(ev, size=take, replace=False)))
                ys.append(sy)
        proba = predict_matrix(predictor, evs, classes)
        m = compute_metrics(ys, proba, classes)
        rows.append({"symptoms_revealed": k, "n_queries": len(ys), "accuracy": m["accuracy"],
                     "top3_accuracy": m["top3_accuracy"], "log_loss": m["log_loss"],
                     "mean_true_class_probability": m["mean_true_class_probability"]})
    return {"description": f"k random present symptoms per Testing record, {repeats} repeats, "
                           f"seed {config.RANDOM_SEED}", "results": rows}


# --------------------------------------------------------------------------- #
def _style(ax):
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    for s in ("left", "bottom"):
        ax.spines[s].set_color(GRID)
    ax.tick_params(colors=TEXT, labelsize=8)
    ax.yaxis.label.set_color(TEXT)
    ax.xaxis.label.set_color(TEXT)


def plot_confusion(cm: np.ndarray, classes: list[str], path, title: str) -> None:
    fig, ax = plt.subplots(figsize=(13, 11))
    from matplotlib.colors import LinearSegmentedColormap
    cmap = LinearSegmentedColormap.from_list("hc", ["#FFFFFF", "#D3F4F0", TEAL, NAVY])
    im = ax.imshow(cm, cmap=cmap, vmin=0)
    ax.set_xticks(range(len(classes)), classes, rotation=90, fontsize=7, color=TEXT)
    ax.set_yticks(range(len(classes)), classes, fontsize=7, color=TEXT)
    ax.set_xlabel("Predicted disease (top-1)")
    ax.set_ylabel("True disease")
    ax.set_title(title, color=NAVY, fontsize=12, loc="left")
    for i, j in zip(*np.nonzero(cm)):
        ax.text(j, i, int(cm[i, j]), ha="center", va="center", fontsize=6,
                color="white" if cm[i, j] > cm.max() / 2 else NAVY)
    fig.colorbar(im, ax=ax, fraction=0.03, label="Records")
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def plot_reliability(cal: dict, path, title: str) -> None:
    fig, ax = plt.subplots(figsize=(5.5, 5))
    ax.plot([0, 1], [0, 1], color="#94A3B8", lw=1, ls="--", label="Perfect calibration")
    pts = [(b["mean_confidence"], b["accuracy"], b["count"]) for b in cal["bins"] if b["count"]]
    if pts:
        xs, ys, ns = zip(*pts)
        ax.plot(xs, ys, color=TEAL, lw=2, marker="o", ms=7, label="Model")
        for x, y_, n in zip(xs, ys, ns):
            ax.annotate(f"n={n}", (x, y_), textcoords="offset points", xytext=(8, 4), fontsize=7, color=TEXT)
    ax.set_xlim(0, 1.02)
    ax.set_ylim(0, 1.05)
    ax.set_xlabel("Mean top-1 posterior probability")
    ax.set_ylabel("Observed top-1 accuracy")
    ax.set_title(f"{title}\nECE = {cal['ece']:.3f}", color=NAVY, fontsize=11, loc="left")
    ax.grid(color=GRID, lw=0.6)
    _style(ax)
    ax.legend(frameon=False, fontsize=8)
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def plot_partial(partial: dict, full_acc: float, path) -> None:
    rows = partial["results"]
    ks = [r["symptoms_revealed"] for r in rows]
    fig, ax = plt.subplots(figsize=(6.5, 4))
    ax.plot(ks, [r["accuracy"] for r in rows], color=NAVY, lw=2, marker="o", ms=7, label="Top-1 accuracy")
    ax.plot(ks, [r["top3_accuracy"] for r in rows], color=TEAL, lw=2, marker="s", ms=7, label="Top-3 accuracy")
    for r in rows:
        ax.annotate(f"{r['accuracy']:.2f}", (r["symptoms_revealed"], r["accuracy"]),
                    textcoords="offset points", xytext=(0, -14), ha="center", fontsize=7, color=NAVY)
        ax.annotate(f"{r['top3_accuracy']:.2f}", (r["symptoms_revealed"], r["top3_accuracy"]),
                    textcoords="offset points", xytext=(0, 7), ha="center", fontsize=7, color=TEXT)
    ax.axhline(full_acc, color="#94A3B8", ls="--", lw=1, label=f"All symptoms revealed ({full_acc:.2f})")
    ax.set_xticks(ks)
    ax.set_ylim(0, 1.08)
    ax.set_xlabel("Number of present symptoms revealed as evidence")
    ax.set_ylabel("Accuracy on Testing")
    ax.set_title("Partial-evidence robustness (Testing)", color=NAVY, fontsize=11, loc="left")
    ax.grid(axis="y", color=GRID, lw=0.6)
    _style(ax)
    ax.legend(frameon=False, fontsize=8, loc="lower right")
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def plot_cv_recall(cv: dict, path) -> None:
    items = sorted(cv["per_class_recall"].items(), key=lambda kv: kv[1])
    fig, ax = plt.subplots(figsize=(7, 10))
    ax.barh([k for k, _ in items], [v for _, v in items], color=TEAL, height=0.7)
    for i, (_, v) in enumerate(items):
        ax.text(v + 0.01, i, f"{v:.2f}", va="center", fontsize=7, color=TEXT)
    ax.set_xlim(0, 1.1)
    ax.set_xlabel("Recall on unseen symptom patterns")
    ax.set_title("Per-disease recall - pattern-grouped CV (Training)", color=NAVY, fontsize=11, loc="left")
    ax.grid(axis="x", color=GRID, lw=0.6)
    _style(ax)
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


# --------------------------------------------------------------------------- #
def main() -> None:
    out = config.EVALUATION_DIR
    out.mkdir(parents=True, exist_ok=True)
    prep = prepare_datasets()
    features, classes, T = prep.features, prep.classes, config.TARGET_NODE

    predictor = BayesianDiseasePredictor.from_files()
    assert predictor.symptoms == sorted(features), "Saved model schema differs from data schema"
    assert predictor.classes == classes, "Saved model classes differ from data"

    # ---------------- primary: independent Testing set ----------------
    test = prep.test
    evidence = positive_symptoms(test, features)
    y_true = test[T].tolist()
    proba = predict_matrix(predictor, evidence, classes)
    assert np.allclose(proba.sum(axis=1), 1.0), "Posterior rows must sum to 1"
    y_pred = [classes[i] for i in proba.argmax(axis=1)]
    metrics = compute_metrics(y_true, proba, classes)
    calib = calibration_table(np.array([classes.index(y) for y in y_true]), proba)
    report = per_class_report(y_true, y_pred, classes)
    cm = confusion(y_true, y_pred, classes)
    print(f"[evaluate] Testing: accuracy={metrics['accuracy']:.4f} macroF1={metrics['f1_macro']:.4f} "
          f"logloss={metrics['log_loss']:.4f} brier={metrics['brier_multiclass']:.4f}")

    top3 = np.argsort(-proba, axis=1)[:, :3]
    pred_rows = []
    for i in range(len(y_true)):
        pred_rows.append({
            "row": i, "true": y_true[i], "predicted": y_pred[i], "correct": y_true[i] == y_pred[i],
            "n_evidence": len(evidence[i]),
            "true_class_probability": float(proba[i, classes.index(y_true[i])]),
            **{f"top{r + 1}": classes[top3[i, r]] for r in range(3)},
            **{f"top{r + 1}_prob": float(proba[i, top3[i, r]]) for r in range(3)},
        })
    pd.DataFrame(pred_rows).to_csv(out / "test_predictions.csv", index=False)
    pd.DataFrame(cm, index=classes, columns=classes).to_csv(out / "confusion_matrix.csv")
    pd.DataFrame(report).T.to_csv(out / "classification_report.csv")

    # ---------------- supplementary analyses ----------------
    print("[evaluate] Running pattern-grouped cross-validation on Training ...")
    cv = grouped_cv(prep.train, features, classes)
    print(f"[evaluate] Grouped CV pooled accuracy={cv['pooled']['accuracy']:.4f} "
          f"top3={cv['pooled']['top3_accuracy']:.4f}")
    print("[evaluate] Running partial-evidence robustness on Testing ...")
    partial = partial_evidence(predictor, test, features, classes)
    for r in partial["results"]:
        print(f"[evaluate]   k={r['symptoms_revealed']}: acc={r['accuracy']:.4f} top3={r['top3_accuracy']:.4f}")
    dedup_model = train_network(prep.train.drop_duplicates(), features, classes)
    dedup_proba = predict_matrix(BayesianDiseasePredictor(dedup_model), evidence, classes)
    dedup = compute_metrics(y_true, dedup_proba, classes)
    print(f"[evaluate] De-duplicated-training sensitivity: acc={dedup['accuracy']:.4f} "
          f"logloss={dedup['log_loss']:.4f}")

    # ---------------- plots ----------------
    plot_confusion(cm, classes, out / "confusion_matrix.png", "Confusion matrix - Testing dataset")
    plot_reliability(calib, out / "reliability_diagram.png", "Calibration - Testing dataset")
    plot_partial(partial, metrics["accuracy"], out / "partial_evidence.png")
    plot_cv_recall(cv, out / "grouped_cv_per_class_recall.png")

    result = {
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "model_version": predictor.metadata.get("model_version"),
        "model_sha256": predictor.metadata.get("model_sha256"),
        "evaluation_dataset": config.TESTING_CSV.name,
        "inference_semantics": "present symptoms = evidence (state 1); all other symptoms unknown "
                               "and marginalised by VariableElimination",
        "averaging": "macro = unweighted mean over classes present in the sample; "
                     "weighted = support-weighted mean",
        "testing": {**metrics, "calibration": calib},
        "testing_overlap_with_training": prep.report["overlap"],
        "supplementary": {
            "grouped_cv_training": cv,
            "partial_evidence_testing": partial,
            "dedup_training_sensitivity_on_testing": {
                "note": "Informational only - not used to select the deployed model.",
                "training_rows": int(len(prep.train.drop_duplicates())),
                **dedup,
            },
        },
        "artifacts": sorted(p.name for p in out.iterdir()) + ["evaluation_metrics.json"],
    }
    (out / "evaluation_metrics.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"[evaluate] Results written to {out}")


if __name__ == "__main__":
    main()
