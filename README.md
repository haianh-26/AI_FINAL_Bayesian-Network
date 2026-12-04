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

## Running

```bat
scripts\run_all.bat
```

The script opens two server windows and then the browser. Alternatively, start each part separately:

```bat
scripts\run_backend.bat     REM http://localhost:8000  (API docs: http://localhost:8000/docs)
scripts\run_frontend.bat    REM http://localhost:5173
```

Starting the application **never retrains** the model.

## Model training and evaluation

```bat
scripts\train_model.bat
```

The script runs these four steps (from `backend\`):

```bat
..\.venv\Scripts\python -m ml.preprocessing.run_preprocessing   REM clean data -> datasets\processed\
..\.venv\Scripts\python -m ml.preprocessing.audit               REM regenerate docs\DATASET_AUDIT.md
..\.venv\Scripts\python -m ml.training.train                    REM Training.csv only -> models\
..\.venv\Scripts\python -m ml.evaluation.evaluate               REM Testing.csv only -> models\evaluation\
```

### Results (Testing.csv, model v1.0.0)

| Accuracy | Top-3 acc. | Macro F1 | Log loss | Brier | ECE |
|---|---|---|---|---|---|
| 0.9286 | 0.9762 | 0.9187 | 0.1566 | 0.0738 | 0.048 |

Pattern-grouped cross-validation inside Training (only unseen patterns) gives 0.9507 accuracy and 0.9967 top-3 accuracy. With only 2 reported symptoms, Testing accuracy drops to 0.70 (top-3: 0.90). Read [docs/MODEL_EVALUATION.md](docs/MODEL_EVALUATION.md) for the interpretation and limitations. Because of the Train/Test overlap, these figures overstate real-world performance.

## API usage

```powershell
Invoke-RestMethod http://localhost:8000/api/health
Invoke-RestMethod "http://localhost:8000/api/symptoms?search=fever"
Invoke-RestMethod -Method Post -Uri http://localhost:8000/api/predict -ContentType "application/json" `
  -Body '{"symptoms":["high_fever","headache","cough"]}'
```

Full reference: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

## Tests

```bat
scripts\run_tests.bat                 REM pytest (49) + Vitest (22) + type check + production build
cd frontend && npm run e2e            REM Playwright (6): full workflow on desktop + mobile viewports
```

## Documentation

| Document | Content |
|---|---|
| [RUN_GUIDE.md](RUN_GUIDE.md) | Step-by-step Windows instructions |
| [docs/DATASET_AUDIT.md](docs/DATASET_AUDIT.md) | Generated audit of both datasets |
| [docs/BAYESIAN_NETWORK_METHODOLOGY.md](docs/BAYESIAN_NETWORK_METHODOLOGY.md) | Structure, learning, smoothing, inference, reproducibility |
| [docs/MODEL_EVALUATION.md](docs/MODEL_EVALUATION.md) | Metrics, errors, calibration, limitations |
| [docs/SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md) | Components, layout, data flow |
| [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | Endpoint reference |

## Logo and images

Place your logo at `frontend/public/assets/logo.png`. The header picks it up automatically and otherwise shows a text logo.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Python was not found` | Install Python 3.10+ and tick *Add to PATH*, then re-run `scripts\setup.bat` |
| `Node.js was not found` | `winget install OpenJS.NodeJS.LTS` (or nodejs.org), then open a **new** terminal |
| Frontend shows "Cannot reach the HealthCheck API" | Start the backend (`scripts\run_backend.bat`) and check `frontend\.env` → `VITE_API_BASE_URL=http://localhost:8000` |
| `/api/health` says `degraded` / 503 errors | The model file is missing or invalid. Run `scripts\train_model.bat` |
| Port 8000 or 5173 already in use | Close the other process (`netstat -ano \| findstr :8000`, then `taskkill /PID <pid> /F`) |
| CORS error with another frontend URL | Set `HEALTHCHECK_CORS_ORIGINS=http://your-origin` before starting the backend |
| PowerShell blocks `npm` scripts | Use `cmd`, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| E2E tests cannot launch the browser | They use Microsoft Edge (`channel: msedge`). Install Edge, or run `npx playwright install chromium` and change the channel |
