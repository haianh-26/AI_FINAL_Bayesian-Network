# Deployment (free hosting)

HealthCheck is deployed as two services from the same GitHub repository:

| Part | Host | Config file |
|---|---|---|
| FastAPI backend + Bayesian Network model | Render (Free web service) | `render.yaml` |
| React + Vite frontend | Vercel (Hobby/free) | `frontend/vercel.json` |

The trained model (`models/bn_model.json`, `models/model_metadata.json`, `models/evaluation/`) is committed
to the repository, so the backend loads it at start-up without retraining. Nothing about the model,
inference or API changes between local and hosted runs.

## 1. Backend on Render

1. Render dashboard → **New → Blueprint** → connect the GitHub repository → Render reads `render.yaml`.
2. Service `healthcheck-api` is created with:
   - Build: `pip install -r backend/requirements.txt` (Python 3.10.11 via `PYTHON_VERSION`)
   - Start: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Health check: `/api/health`
3. `HEALTHCHECK_CORS_ORIGINS` is left empty at first and set in step 3 below.
4. Check `https://<render-service>.onrender.com/api/health` returns `"model_loaded": true`.

## 2. Frontend on Vercel

1. Vercel dashboard → **Add New → Project** → import the GitHub repository.
2. **Root Directory:** `frontend` (framework preset: Vite; build `npm run build`, output `dist`).
3. Environment variables:
   - `VITE_API_BASE_URL` = `https://<render-service>.onrender.com` (no trailing slash)
   - `VITE_API_TIMEOUT_MS` = `90000` (a sleeping free Render service can take ~1 minute to wake up)
4. Deploy. `frontend/vercel.json` rewrites all routes to `index.html` so deep links such as `/check` work.

## 3. Connect them (CORS)

In Render → service → **Environment**, set
`HEALTHCHECK_CORS_ORIGINS` = `https://<vercel-project>.vercel.app` (comma-separate several origins), then save
(the service restarts). Only listed origins may call the API from a browser.

## Notes on the free plans

- Render Free services sleep after ~15 minutes without traffic; the first request then takes up to about a
  minute while the service starts. The UI shows its normal loading state meanwhile.
- Vite reads `VITE_*` variables at build time: after changing them in Vercel, redeploy the frontend.
- Both services redeploy automatically on every push to the `main` branch.
