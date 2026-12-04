# System Architecture

## 1. Overview

```text
┌──────────────────────────┐   HTTP/JSON (Axios)   ┌───────────────────────────────┐
│  React + TypeScript SPA  │ ───────────────────▶  │  FastAPI backend (Uvicorn)    │
│  Vite dev server :5173   │ ◀───────────────────  │  :8000  /api/*   /docs        │
└──────────────────────────┘                       │                               │
                                                   │  ModelService ──▶ Predictor   │
                                                   │   (loaded once)   (pgmpy VE)  │
                                                   │  KnowledgeService (JSON, sep.)│
                                                   └──────────────┬────────────────┘
                                                                  │ reads at start-up
                                    ┌─────────────────────────────┴───────────────┐
                                    │ models/bn_model.json      (network + CPDs)  │
                                    │ models/model_metadata.json                  │
                                    │ models/evaluation/evaluation_metrics.json   │
                                    └─────────────────────────────▲───────────────┘
                                                                  │ written by
┌──────────────┐  read-only  ┌────────────────────────── ML pipeline (offline) ──────────────────────┐
│ Training.csv │ ──────────▶ │ preprocessing ─▶ training (Training only) ─▶ evaluation (Testing only) │
│ Testing.csv  │             └───────────────────────────────────────────────────────────────────────┘
└──────────────┘
```

The offline ML pipeline and the online API are deliberately separate. The API never trains anything. It only loads the saved artefacts.

## 2. Repository layout

```text
AI_Final_Project/
├── Training.csv, Testing.csv        original datasets (never modified)
├── backend/
│   ├── app/                         FastAPI application
│   │   ├── main.py                  app factory, lifespan (model loaded once), CORS, routers
│   │   ├── core/                    settings (env vars), logging
│   │   ├── api/deps.py              dependency injection (services, 503 when model missing)
│   │   ├── api/routes/              health, symptoms, predict, diseases, model_info
│   │   ├── schemas/api.py           Pydantic request/response models + validation
│   │   ├── services/                ModelService, KnowledgeService
│   │   └── data/                    medical_knowledge.json, symptom_categories.json
│   ├── ml/
│   │   ├── config.py                paths + modelling constants
│   │   ├── preprocessing/           loader.py (cleaning/validation), audit.py, run_preprocessing.py
│   │   ├── training/                bayesian_network.py, serialization.py, train.py
│   │   ├── evaluation/              metrics.py, evaluate.py
│   │   └── inference/predictor.py   BayesianDiseasePredictor (VariableElimination)
│   ├── tools/verify_knowledge_base.py
│   ├── tests/                       pytest suite (49 tests)
│   ├── requirements.txt, pytest.ini
├── frontend/
│   ├── public/assets/               put logo.png here (optional)
│   ├── src/
│   │   ├── components/              Layout, Logo, ui (Button, Card, states), ProbabilityChart, ...
│   │   ├── pages/                   Home, SymptomChecker, Review, Results, HealthInfo, About, NotFound
│   │   ├── context/                 AssessmentContext (selection + result, sessionStorage)
│   │   ├── hooks/useAsync.ts        loading / error / reload state
│   │   ├── services/api.ts          central Axios client + error normalisation
│   │   ├── types/api.ts             TypeScript mirrors of the API schemas
│   │   ├── utils/format.ts
│   │   └── test/                    Vitest tests + fixtures captured from the real API
│   ├── e2e/                         Playwright end-to-end tests (real backend, Edge)
│   └── package.json, vite.config.ts, tsconfig.json, playwright.config.ts, .env(.example)
├── datasets/processed/              cleaned copies + preprocessing_report.json (generated)
├── models/                          trained model, metadata, evaluation outputs (generated)
├── docs/                            this documentation
├── scripts/                         Windows .bat scripts
├── README.md, RUN_GUIDE.md, .gitignore
```

## 3. Backend design

- **App factory** (`create_app(settings, load_model)`). Tests can build an app with custom paths, for example a missing model to test HTTP 503.
- **Lifespan start-up** loads the model once through `ModelService.load()`. If loading fails, the API still starts: `/api/health` reports `degraded` with the reason, and model-dependent endpoints return **503**.
- **Dependency injection.** Routes receive `ModelService`, `KnowledgeService` and `Settings` through `Depends`, which keeps them thin and testable.
- **Separation of concerns.** `ml.inference.predictor` computes probabilities. `KnowledgeService` supplies display labels, categories and educational text. The two never influence each other: the knowledge base is attached to the response *after* inference.
- **Validation.** Pydantic checks the request shape, non-empty strings, duplicates and the 1–50 item limit (all HTTP 422). The predictor checks that every symptom is a model node (unknown names give HTTP 422 with the offending names listed).
- **Logging.** Uses standard `logging` with timestamps. Model loading, load failures and each prediction (count of symptoms, top disease) are logged. Symptoms themselves are not logged.
- **CORS.** Allowed origins come from `HEALTHCHECK_CORS_ORIGINS` (default `http://localhost:5173,http://127.0.0.1:5173`), with methods GET, POST and OPTIONS.
- **Concurrency.** Sync route handlers run in FastAPI's thread pool. The Variable Elimination engine is guarded by a lock, and a query takes about 10 ms.

### Configuration (environment variables)

| Variable | Default |
|---|---|
| `HEALTHCHECK_MODEL_PATH` | `models/bn_model.json` |
| `HEALTHCHECK_METADATA_PATH` | `models/model_metadata.json` |
| `HEALTHCHECK_EVALUATION_PATH` | `models/evaluation/evaluation_metrics.json` |
| `HEALTHCHECK_CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` |
| `HEALTHCHECK_LOG_LEVEL` | `INFO` |

## 4. Frontend design

| Route | Page | Data source |
|---|---|---|
| `/` | Home: hero, how it works, CTA, disclaimer, live model status | `GET /api/health` |
| `/check` | Symptom Checker: search, category filters, select / deselect, counter, clear, 50-item limit | `GET /api/symptoms` |
| `/review` | Review: remove symptoms, PRESENT / UNKNOWN explanation, submit | `POST /api/predict` |
| `/results` | Results: top-3 chart (Recharts), probabilities, learned likelihoods, educational info, references, disclaimer, new assessment | response of `/predict` |
| `/health-info`, `/health-info/:slug` | Health Information: list and detail | `GET /api/diseases`, `GET /api/diseases/{slug}` |
| `/about` | About: project, stack, BN explanation, live evaluation metrics, limitations | `GET /api/model/info` |

- **State.** `AssessmentContext` holds the selected symptoms and the last result, persisted in `sessionStorage` so a page refresh keeps progress. Any change to the selection clears the previous result, so a result always matches the symptoms shown.
- **API layer.** `services/api.ts` is the only place that talks HTTP. The base URL comes from `VITE_API_BASE_URL` (`frontend/.env`). All errors are converted to readable `ApiError` messages (backend unreachable, 422 validation details, 503 model missing).
- **Every page** handles loading, error (with retry) and empty states.
- **Design.** Navy `#102B46` and teal `#16B8A6` on white and slate neutrals. Teal text uses a darker AA-contrast shade (`#0B7A6E`). The layout is responsive, with a mobile menu and a sticky mobile selection bar. Accessibility features include a skip link, `aria-pressed` on toggles and `role="alert"`/`role="status"` on state messages.
- **Code splitting.** Results (Recharts), About and Health Information are lazy-loaded.
- **Logo.** `/assets/logo.png` is used if present, otherwise a text logo is shown.

## 5. Data flow of a prediction

1. The user selects symptoms (model node ids taken from `/api/symptoms`).
2. Review page: `POST /api/predict {"symptoms": [...]}`.
3. Pydantic validation runs, then `predictor.predict()` checks the names, builds `evidence = {s: 1}` and calls `VariableElimination.query(["disease"], evidence)`.
4. The posterior is normalised, sorted and checked to sum to 1, and the top 3 are taken.
5. Learned `P(s|d)` values and knowledge-base entries are attached, along with the disclaimer.
6. The React app stores the result and renders the chart and cards.
