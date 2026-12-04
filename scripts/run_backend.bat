@echo off
setlocal EnableExtensions
REM Start the FastAPI backend on http://localhost:8000 (API docs: /docs).
REM The trained model is loaded once at start-up; it is NOT retrained.
cd /d "%~dp0.."
set "ROOT=%CD%"
set "VPY=%ROOT%\.venv\Scripts\python.exe"

if not exist "%VPY%" (
  echo [ERROR] Python virtual environment not found. Run scripts\setup.bat first.
  exit /b 1
)
"%VPY%" -c "import fastapi, uvicorn, pgmpy" >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Backend dependencies are missing. Run scripts\setup.bat first.
  exit /b 1
)
if not exist "%ROOT%\models\bn_model.json" (
  echo [ERROR] Trained model models\bn_model.json not found.
  echo         Train it with:  cd backend ^&^& ..\.venv\Scripts\python -m ml.training.train
  exit /b 1
)

echo Starting HealthCheck API on http://localhost:8000  (docs: http://localhost:8000/docs)
echo Press Ctrl+C to stop.
cd /d "%ROOT%\backend"
"%VPY%" -m uvicorn app.main:app --host 127.0.0.1 --port 8000
endlocal
