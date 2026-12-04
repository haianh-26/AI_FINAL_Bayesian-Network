# Run Guide (Windows 11)

All commands assume the project folder is `AI_Final_Project` (for example `D:\AI_Final_Project`). The `.bat` scripts work from any folder because they locate the project themselves.

## 1. Prerequisites

| Tool | Version used | Check with |
|---|---|---|
| Python | 3.10.11 (3.10+ required) | `python --version` |
| Node.js | 26.14.0 (20+ required) | `node --version` |
| npm | 11.21.3 | `npm --version` |

Installing Node.js: `winget install OpenJS.NodeJS.LTS`. Open a new terminal afterwards so `PATH` is refreshed.

No GPU is needed. Training takes under a second and evaluation about 10 seconds on a Core i5 CPU.

## 2. One-time setup

```bat
scripts\setup.bat
```

What the script does:

1. Checks that `Training.csv` and `Testing.csv` exist in the project root.
2. Creates the virtual environment `.venv` and installs `backend\requirements.txt`.
3. Runs `npm ci` in `frontend\` and copies `.env.example` to `.env`.
4. Trains and evaluates the model **only if** `models\bn_model.json` does not exist.

### Manual equivalent

```bat
python -m venv .venv
.venv\Scripts\python -m pip install -r backend\requirements.txt
cd frontend
npm ci
copy .env.example .env
cd ..
```

## 3. Start the application

### Everything at once

```bat
scripts\run_all.bat
```

This opens a **HealthCheck Backend** window and waits until `/api/health` responds. It then opens a **HealthCheck Frontend** window and the browser at http://localhost:5173. To stop, close both windows or press `Ctrl+C` in each.

### Separately (two terminals)

```bat
scripts\run_backend.bat
scripts\run_frontend.bat
```

Manual equivalent:

```bat
cd backend
..\.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

cd frontend
npm run dev
```

| URL | What |
|---|---|
| http://localhost:5173 | Web application |
| http://localhost:8000/api/health | API status |
| http://localhost:8000/docs | Interactive API documentation |

The backend loads `models\bn_model.json` once when it starts. It does not retrain.

## 4. Preprocessing, training and evaluation (manual)

```bat
scripts\train_model.bat
```

Or run the steps one at a time from `backend\`:

```bat
cd backend
..\.venv\Scripts\python -m ml.preprocessing.run_preprocessing
..\.venv\Scripts\python -m ml.preprocessing.audit
..\.venv\Scripts\python -m ml.training.train
..\.venv\Scripts\python -m ml.evaluation.evaluate
```

| Step | Reads | Writes |
|---|---|---|
| Preprocessing | `Training.csv`, `Testing.csv` | `datasets\processed\train_clean.csv`, `test_clean.csv`, `preprocessing_report.json` |
| Audit | both CSVs | `docs\DATASET_AUDIT.md` |
| Training | `Training.csv` only | `models\bn_model.json`, `models\model_metadata.json` |
| Evaluation | saved model + `Testing.csv` | `models\evaluation\*` (metrics JSON, CSVs, PNG charts) |

Optional: `python -m ml.training.train --alpha 1.0` sets the Laplace pseudo-count. Restart the backend after retraining.

To check the knowledge base against the model and its online sources:

```bat
cd backend
..\.venv\Scripts\python -m tools.verify_knowledge_base --online
```

## 5. Tests

```bat
scripts\run_tests.bat
```

This runs the backend/ML tests, the frontend unit tests, the TypeScript check and the production build. Run them individually with:

```bat
cd backend  && ..\.venv\Scripts\python -m pytest
cd frontend && npm test
cd frontend && npm run typecheck
cd frontend && npm run build
cd frontend && npm run e2e      REM starts both servers automatically, uses Microsoft Edge
```

## 6. Configuration

- **Frontend** (`frontend\.env`): `VITE_API_BASE_URL=http://localhost:8000`
- **Backend** (environment variables, optional): `HEALTHCHECK_MODEL_PATH`, `HEALTHCHECK_CORS_ORIGINS`, `HEALTHCHECK_LOG_LEVEL`. See `docs\SYSTEM_ARCHITECTURE.md`.

## 7. Adding the logo

Copy your image to `frontend\public\assets\logo.png`. No code change is needed.

## 8. Troubleshooting

See the *Troubleshooting* table in `README.md`.
