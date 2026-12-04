"""Metric helpers for multiclass probabilistic evaluation."""

from __future__ import annotations

from typing import Any

import numpy as np
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    log_loss,
    precision_score,
    recall_score,
)

EPS = 1e-15


def multiclass_brier(y_true_idx: np.ndarray, proba: np.ndarray) -> float:
    """Multiclass Brier score: mean over samples of sum_k (p_k - y_k)^2. Range [0, 2]."""
    onehot = np.zeros_like(proba)
    onehot[np.arange(len(y_true_idx)), y_true_idx] = 1.0
    return float(np.mean(np.sum((proba - onehot) ** 2, axis=1)))


def top_k_accuracy(y_true_idx: np.ndarray, proba: np.ndarray, k: int) -> float:
    topk = np.argsort(-proba, axis=1)[:, :k]
    return float(np.mean([y in row for y, row in zip(y_true_idx, topk)]))


def calibration_table(y_true_idx: np.ndarray, proba: np.ndarray, n_bins: int = 10) -> dict[str, Any]:
    """Top-label reliability table and Expected Calibration Error (ECE)."""
    conf = proba.max(axis=1)
    pred = proba.argmax(axis=1)
    correct = (pred == y_true_idx).astype(float)
    edges = np.linspace(0.0, 1.0, n_bins + 1)
    bins, ece = [], 0.0
    for lo, hi in zip(edges[:-1], edges[1:]):
        mask = (conf > lo) & (conf <= hi) if lo > 0 else (conf >= lo) & (conf <= hi)
        n = int(mask.sum())
        if n:
            acc, mc = float(correct[mask].mean()), float(conf[mask].mean())
            ece += n / len(conf) * abs(acc - mc)
        else:
            acc = mc = None
        bins.append({"bin_lower": float(lo), "bin_upper": float(hi), "count": n,
                     "accuracy": acc, "mean_confidence": mc})
    return {"n_bins": n_bins, "ece": float(ece), "bins": bins,
            "mean_top1_confidence": float(conf.mean()), "top1_accuracy": float(correct.mean())}


def compute_metrics(y_true: list[str], proba: np.ndarray, classes: list[str]) -> dict[str, Any]:
    """All headline metrics for one evaluation run.

    ``proba`` columns follow ``classes``. Probabilities are clipped to
    ``[EPS, 1]`` and re-normalised before log loss to avoid ``log(0)``.
    """
    idx = {c: i for i, c in enumerate(classes)}
    y_idx = np.array([idx[y] for y in y_true])
    y_pred = [classes[i] for i in proba.argmax(axis=1)]
    clipped = np.clip(proba, EPS, 1.0)
    clipped = clipped / clipped.sum(axis=1, keepdims=True)
    present = sorted(set(y_true), key=classes.index)

    out = {
        "n_samples": len(y_true),
        "n_classes_in_sample": len(present),
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "top3_accuracy": top_k_accuracy(y_idx, proba, 3),
        "precision_macro": float(precision_score(y_true, y_pred, labels=present, average="macro", zero_division=0)),
        "recall_macro": float(recall_score(y_true, y_pred, labels=present, average="macro", zero_division=0)),
        "f1_macro": float(f1_score(y_true, y_pred, labels=present, average="macro", zero_division=0)),
        "precision_weighted": float(precision_score(y_true, y_pred, labels=present, average="weighted", zero_division=0)),
        "recall_weighted": float(recall_score(y_true, y_pred, labels=present, average="weighted", zero_division=0)),
        "f1_weighted": float(f1_score(y_true, y_pred, labels=present, average="weighted", zero_division=0)),
        "log_loss": float(log_loss(y_true, clipped, labels=classes)),
        "brier_multiclass": multiclass_brier(y_idx, proba),
        "mean_true_class_probability": float(proba[np.arange(len(y_idx)), y_idx].mean()),
    }
    return out


def per_class_report(y_true: list[str], y_pred: list[str], classes: list[str]) -> dict[str, Any]:
    present = sorted(set(y_true) | set(y_pred), key=classes.index)
    return classification_report(y_true, y_pred, labels=present, output_dict=True, zero_division=0)


def confusion(y_true: list[str], y_pred: list[str], classes: list[str]) -> np.ndarray:
    return confusion_matrix(y_true, y_pred, labels=classes)
