# HealthCheck – Smart Symptom Checker

**Bayesian Network for Disease Diagnosis**: a university final project in Artificial Intelligence.

HealthCheck is a full-stack web application. Users select the symptoms they have, and a **Bayesian Network** trained on the supplied `Training.csv` dataset estimates the posterior probability of 41 diseases. The computation uses exact **Variable Elimination** inference (pgmpy). Results are shown with interactive charts, explanations learned from the data, and educational information from WHO, NHS and MedlinePlus.

> ⚠️ **Academic project, not a medical device.** Predictions are statistical estimates from a small public dataset and are not a medical diagnosis.

---

## Features

- A genuine Bayesian Network built with pgmpy: `disease → each of 131 symptoms`, with Laplace-smoothed CPDs learned from `Training.csv` only
- Exact posterior P(Disease | symptoms) by `VariableElimination`. Selected symptoms are **present**; unselected symptoms are **unknown** and are marginalised, never assumed absent
- Independent evaluation on `Testing.csv`: accuracy, precision, recall, F1, log loss, Brier score, calibration and a confusion matrix, plus robustness analyses
- FastAPI backend with Pydantic validation, CORS, logging, a 503 response when the model is missing, and OpenAPI docs
- React + TypeScript frontend with six pages: Home, Symptom Checker, Review, Results, Health Information and About
- Medical knowledge base for all 41 diseases, with automatically checked references, kept separate from inference
- 49 backend/ML tests, 22 frontend tests and 6 end-to-end browser tests, all run and passing
- Windows `.bat` scripts for setup, running, retraining and testing

## Architecture

```text
React SPA (Vite :5173) ──Axios──▶ FastAPI (:8000) ──▶ BayesianDiseasePredictor (pgmpy VariableElimination)
                                        │                    ▲ loaded once at start-up
                                        └─▶ Knowledge base   │
                                                     models/bn_model.json ◀── ML pipeline ◀── Training.csv
                                                                                 evaluation ◀── Testing.csv
```

See [docs/SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md) for details.

## Technologies

| Layer | Stack (versions as installed) |
|---|---|
| Frontend | React 19.3, TypeScript 7.0, Vite 8.4, Tailwind CSS 4.3, React Router 7.18, Recharts 3.11, Lucide React, Axios 1.22 |
| Backend | Python 3.10.11, FastAPI 0.162, Uvicorn 0.54, Pydantic 2.14 |
| AI / ML | pgmpy 1.1.2, pandas 2.3.3, NumPy 2.2.6, scikit-learn 1.7.2, NetworkX 3.4.2, Matplotlib 3.10 |
| Testing | pytest 9.2, Vitest 5.1, Testing Library, Playwright 1.65 (with installed Microsoft Edge) |

Exact versions are pinned in `backend/requirements.txt` and `frontend/package.json` / `package-lock.json`. Developed on Windows 11 with Node.js 26.14 and npm 11.21, CPU only.

## Dataset

The two original files sit in the project root and are **never modified**:

| File | Rows | Columns | Content |
|---|---|---|---|
| `Training.csv` | 4,920 | 134 (132 symptoms, `prognosis`, empty trailing column) | 41 diseases × 120 rows |
| `Testing.csv` | 42 | 133 | 41 diseases (1-2 rows each) |

After cleaning (a duplicated `fluid_overload` header is merged, the empty column is dropped, names and labels are normalised) there are **131 binary symptom features and 41 classes**. Important findings, all documented in [docs/DATASET_AUDIT.md](docs/DATASET_AUDIT.md):

- 93.8 % of Training rows are exact duplicates (304 unique rows). They are kept and reported.
- 41 of the 42 Testing symptom patterns also appear in Training.

## Installation

Prerequisites: Windows 10/11, **Python 3.10+** and **Node.js 20+** (LTS).

```bat
scripts\setup.bat
```

This creates `.venv`, installs `backend\requirements.txt`, runs `npm ci` in `frontend`, creates `frontend\.env`, and trains the model only if `models\bn_model.json` is missing. Manual steps are in [RUN_GUIDE.md](RUN_GUIDE.md).

