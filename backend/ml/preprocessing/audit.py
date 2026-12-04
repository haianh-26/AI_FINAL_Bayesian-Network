"""Generate ``docs/DATASET_AUDIT.md`` from the real dataset files.

Every number in the generated document is computed here from the files on
disk; nothing is typed in by hand.

Usage (from ``backend/``)::

    python -m ml.preprocessing.audit
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from itertools import combinations
from pathlib import Path

import pandas as pd

from ml import config
from ml.preprocessing.loader import (
    prepare_datasets,
    read_raw,
    read_raw_header,
)


def _md_table(headers: list[str], rows: list[list]) -> str:
    out = ["| " + " | ".join(headers) + " |", "|" + "|".join("---" for _ in headers) + "|"]
    out += ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]
    return "\n".join(out)


def _raw_profile(path: Path) -> dict:
    header = read_raw_header(path)
    df = read_raw(path)
    dtypes = df.dtypes.astype(str).value_counts().to_dict()
    missing = df.isna().sum()
    return {
        "path": path,
        "header": header,
        "df": df,
        "size_bytes": path.stat().st_size,
        "dtypes": dtypes,
        "missing": {c: int(v) for c, v in missing.items() if v},
        "duplicates": int(df.duplicated().sum()),
    }


def _identical_feature_groups(df: pd.DataFrame, features: list[str]) -> list[list[str]]:
    """Groups of symptom columns whose values are identical on every row."""
    seen: dict[tuple, list[str]] = {}
    for f in features:
        seen.setdefault(tuple(df[f].tolist()), []).append(f)
    return [g for g in seen.values() if len(g) > 1]


def build_audit() -> str:
    raw_tr = _raw_profile(config.TRAINING_CSV)
    raw_te = _raw_profile(config.TESTING_CSV)
    prep = prepare_datasets()
    rep = prep.report
    tr, te, feats = prep.train, prep.test, prep.features
    T = config.TARGET_NODE

    L: list[str] = []
    L.append("# Dataset Audit - HealthCheck Bayesian Network")
    L.append("")
    L.append(
        f"_Generated automatically by `backend/ml/preprocessing/audit.py` on "
        f"{datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}. "
        "Every figure below is computed directly from the files on disk._"
    )
    L.append("")

    # ------------------------------------------------------------------ files
    L.append("## 1. Files located in the workspace")
    L.append("")
    L.append(_md_table(
        ["Dataset", "File name", "Extension", "Path (relative to project root)", "Size", "Format"],
        [
            ["Training", p["path"].name, p["path"].suffix, f"`./{p['path'].name}`",
             f"{p['size_bytes']:,} bytes", "Comma-separated text with header row"]
            for p in (raw_tr,)
        ] + [
            ["Testing", p["path"].name, p["path"].suffix, f"`./{p['path'].name}`",
             f"{p['size_bytes']:,} bytes", "Comma-separated text with header row"]
            for p in (raw_te,)
        ],
    ))
    L.append("")
    L.append("The original files are read-only inputs: they are never renamed, moved or modified. "
             "Cleaned copies are written to `datasets/processed/`.")
    L.append("")

    # ------------------------------------------------------------------ raw shape
    L.append("## 2. Raw structure")
    L.append("")
    rows = []
    for name, p in (("Training", raw_tr), ("Testing", raw_te)):
        rows.append([
            name, p["df"].shape[0], p["df"].shape[1],
            ", ".join(f"{k}: {v}" for k, v in p["dtypes"].items()),
            sum(p["missing"].values()), p["duplicates"],
        ])
    L.append(_md_table(
        ["Dataset", "Rows", "Columns (as parsed by pandas)", "Data types", "Missing cells", "Duplicate rows"],
        rows,
    ))
    L.append("")
    for name, p in (("Training", raw_tr), ("Testing", raw_te)):
        if p["missing"]:
            L.append(f"- **{name} missing values by column:** " + ", ".join(
                f"`{c}` = {v}" for c, v in p["missing"].items()))
        else:
            L.append(f"- **{name}:** no missing values.")
    L.append("")
    L.append(f"- **Target disease column:** `{rep['training']['target_column']}` (detected automatically; "
             "it is the only text column). It is renamed to `disease` internally.")
    L.append(f"- **Symptom feature columns:** all remaining columns are integer-coded 0/1 symptom indicators.")
    L.append("")

    # ------------------------------------------------------------------ issues
    L.append("## 3. Invalid or inconsistent values found")
    L.append("")
    trr, ter = rep["training"], rep["testing"]
    L.append("### 3.1 Duplicated header in the raw files")
    L.append("")
    for name, r in (("Training", trr), ("Testing", ter)):
        L.append(f"- {name}: header names that appear more than once: "
                 + (", ".join(f"`{h}`" for h in r["raw_header_duplicates"]) or "none"))
    L.append("")
    for name, merged in (("Training", trr["merged_columns"]), ("Testing", ter["merged_columns"])):
        for target, info in merged.items():
            L.append(f"- {name}: columns {', '.join(f'`{c}`' for c in info['source_columns'])} "
                     f"(pandas names) both normalise to `{target}`. Positive counts per source column: "
                     f"{info['positives_per_source']}; after logical OR: {info['positives_after_or']}.")
    L.append("")
    L.append("Decision: the two copies are merged with a logical OR into a single `fluid_overload` node, "
             "because a Bayesian Network cannot contain two nodes with the same name and the first copy "
             "carries no information in Training.")
    L.append("")
    L.append("### 3.2 Empty trailing column")
    L.append("")
    L.append(f"- Training dropped empty columns: {trr['dropped_empty_columns'] or 'none'} "
             "(caused by a trailing comma on every line; 100 % missing).")
    L.append(f"- Testing dropped empty columns: {ter['dropped_empty_columns'] or 'none'}.")
    L.append("")
    L.append("### 3.3 Irregular column names")
    L.append("")
    renamed = {k: v for k, v in trr["renamed_columns"].items() if not k.startswith("fluid_overload")}
    L.append(_md_table(["Raw column name", "Normalised name"],
                       [[f"`{k}`", f"`{v}`"] for k, v in renamed.items()]))
    L.append("")
    L.append("### 3.4 Disease label whitespace")
    L.append("")
    for name, r in (("Training", trr), ("Testing", ter)):
        L.append(f"- {name}: " + ("; ".join(f"`{x}`" for x in r["labels_changed_by_normalisation"]) or "none"))
    L.append("")
    L.append("Labels keep their original spelling (e.g. `Peptic ulcer diseae`, `Osteoarthristis`); "
             "readable names are provided by the knowledge base so the model identifiers match the data exactly.")
    L.append("")
    L.append("### 3.5 Symptom values")
    L.append("")
    L.append("All symptom cells in both files contain only the integers 0 and 1 "
             "(validated during preprocessing; a non-binary value would abort the pipeline).")
    L.append("")
    const = rep["training_constant_features"]
    L.append(f"- Constant symptom features in Training after merging: {const or 'none'}.")
    groups = _identical_feature_groups(tr, feats)
    L.append(f"- Groups of symptom columns that are **identical on every Training row** "
             f"(perfectly correlated; {len(groups)} groups):")
    for g in groups:
        L.append(f"  - {', '.join(f'`{x}`' for x in g)}")
    L.append("")
    L.append("These groups strongly violate the Naive Bayes conditional-independence assumption: "
             "selecting all members of a group counts the same evidence several times, which makes "
             "posteriors over-confident.")
    L.append("")

    # ------------------------------------------------------------------ clean summary
    L.append("## 4. Cleaned datasets")
    L.append("")
    L.append(_md_table(
        ["Dataset", "Rows", "Symptom features", "Disease classes", "Duplicate rows", "Unique rows",
         "Symptoms per row (min / mean / max)"],
        [
            ["Training", len(tr), len(feats), trr["n_classes"], trr["duplicate_rows"], trr["unique_rows"],
             f"{tr[feats].sum(1).min()} / {tr[feats].sum(1).mean():.2f} / {tr[feats].sum(1).max()}"],
            ["Testing", len(te), len(feats), ter["n_classes"], ter["duplicate_rows"], ter["unique_rows"],
             f"{te[feats].sum(1).min()} / {te[feats].sum(1).mean():.2f} / {te[feats].sum(1).max()}"],
        ],
    ))
    L.append("")
    L.append(f"**Duplicate rows:** {trr['duplicate_rows']:,} of {len(tr):,} Training rows "
             f"({trr['duplicate_rows'] / len(tr):.1%}) are exact duplicates. They are **kept**, because "
             "removing them would silently discard most of the dataset and would change the class "
             "frequencies encoded by the author. Their effect is documented in `MODEL_EVALUATION.md`.")
    L.append("")
    L.append(f"**Conflicting patterns:** {rep['conflicting_patterns_training']} identical symptom vectors are "
             "labelled with more than one disease in Training.")
    L.append("")

    # ------------------------------------------------------------------ classes
    L.append("## 5. Class distribution")
    L.append("")
    tc, sc = trr["class_counts"], ter["class_counts"]
    utr = tr.drop_duplicates()[T].value_counts()
    L.append(_md_table(
        ["Disease label", "Training rows", "Unique Training patterns", "Testing rows"],
        [[k, tc[k], int(utr.get(k, 0)), sc.get(k, 0)] for k in sorted(tc)],
    ))
    L.append("")
    L.append(f"- Training imbalance ratio (max / min class count): {trr['imbalance_ratio_max_over_min']:.2f} "
             "- the classes are perfectly balanced, so the learned prior P(Disease) is uniform.")
    L.append(f"- Testing imbalance ratio: {ter['imbalance_ratio_max_over_min']:.2f}.")
    L.append(f"- Testing labels absent from Training: {rep['test_labels_not_in_training'] or 'none'}.")
    L.append("")

    # ------------------------------------------------------------------ schema
    L.append("## 6. Training vs. Testing schema")
    L.append("")
    tr_cols = [c for c in raw_tr["df"].columns]
    te_cols = [c for c in raw_te["df"].columns]
    L.append(f"- Columns only in Training (raw): {sorted(set(tr_cols) - set(te_cols)) or 'none'}")
    L.append(f"- Columns only in Testing (raw): {sorted(set(te_cols) - set(tr_cols)) or 'none'}")
    L.append(f"- Column order identical (ignoring Training's empty column): "
             f"{[c for c in tr_cols if not c.startswith('Unnamed')] == te_cols}")
    al = rep["schema_alignment"]
    L.append(f"- After cleaning, Testing features dropped: {al['features_only_in_this_dataset_dropped'] or 'none'}; "
             f"Training features missing in Testing: {al['training_features_missing_here_filled_with_0'] or 'none'}.")
    L.append("")

    # ------------------------------------------------------------------ leakage
    L.append("## 7. Overlap and potential leakage")
    L.append("")
    ov = rep["overlap"]
    L.append(f"- Testing rows identical (symptoms **and** label) to at least one Training row: "
             f"**{ov['test_rows_identical_to_a_training_row']} of {ov['test_rows']}**.")
    L.append(f"- Testing symptom vectors that also occur in Training: "
             f"**{ov['test_symptom_vectors_seen_in_training']} of {ov['test_rows']}**.")
    L.append(f"- Testing rows whose symptom vector never occurs in Training: row index(es) "
             f"{ov['test_row_indices_not_seen_in_training']}.")
    L.append("")
    L.append("This is an inherent property of the supplied datasets, not of the pipeline: the Testing file "
             "was drawn from the same small set of symptom templates as Training. No Testing information is "
             "used to fit the model, but accuracy on Testing therefore measures recall of known patterns, "
             "**not** generalisation to new patients. `MODEL_EVALUATION.md` adds two complementary "
             "analyses that do not rely on this overlap (pattern-grouped cross-validation inside Training and "
             "partial-evidence robustness on Testing).")
    L.append("")

    # ------------------------------------------------------------------ suitability
    L.append("## 8. Suitability for the proposed Bayesian Network")
    L.append("")
    L.append("- **Suitable.** Every feature is a binary symptom indicator and there is a single categorical "
             "disease target, which maps directly onto a Naive Bayes-structured Bayesian Network "
             "(Disease -> each symptom) with binary child nodes.")
    L.append("- 0 in the data means *symptom not recorded for this record*. The application treats an "
             "unselected symptom as *unknown* and marginalises it, which is the cautious interpretation.")
    L.append("- Limitations: very few distinct patterns per disease, perfectly correlated symptom groups, "
             "and near-total Train/Test overlap. The model can learn these associations but its reported "
             "Testing accuracy should not be read as clinical validity.")
    L.append("")

    # ------------------------------------------------------------------ column list
    L.append("## 9. Final symptom feature list")
    L.append("")
    L.append(f"{len(feats)} features (all `int` 0/1). Positive counts are from Training.")
    L.append("")
    freq = tr[feats].sum().astype(int)
    L.append(_md_table(["#", "Feature", "Positive rows in Training"],
                       [[i + 1, f"`{f}`", freq[f]] for i, f in enumerate(feats)]))
    L.append("")
    L.append("## 10. Raw column names")
    L.append("")
    L.append(f"Training header ({len(raw_tr['header'])} fields, including the empty trailing field):")
    L.append("")
    L.append("```text\n" + ", ".join(raw_tr["header"]) + "\n```")
    L.append("")
    return "\n".join(L)


def main() -> None:
    text = build_audit()
    config.DOCS_DIR.mkdir(parents=True, exist_ok=True)
    config.DATASET_AUDIT_MD.write_text(text, encoding="utf-8")
    print(f"Dataset audit written to {config.DATASET_AUDIT_MD}")


if __name__ == "__main__":
    main()
