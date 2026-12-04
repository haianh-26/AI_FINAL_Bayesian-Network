@echo off
setlocal EnableExtensions
REM ============================================================
REM  HealthCheck - one-time setup (Python venv + npm packages)
REM  Usage: double-click, or run  scripts\setup.bat
REM ============================================================
cd /d "%~dp0.."
set "ROOT=%CD%"
echo.
echo === HealthCheck setup in %ROOT% ===

REM ---- datasets -------------------------------------------------
if not exist "%ROOT%\Training.csv" (
  echo [ERROR] Training.csv not found in %ROOT%. The model cannot be trained without it.
  goto :fail
)
if not exist "%ROOT%\Testing.csv" (
  echo [ERROR] Testing.csv not found in %ROOT%. The model cannot be evaluated without it.
  goto :fail
)

REM ---- Python ---------------------------------------------------
set "PY="
where py >nul 2>&1 && (py -3.10 --version >nul 2>&1 && set "PY=py -3.10")
if not defined PY (
  where python >nul 2>&1 && set "PY=python"
)
if not defined PY (
  echo [ERROR] Python was not found. Install Python 3.10+ from https://www.python.org/downloads/ and tick "Add to PATH".
  goto :fail
)
echo [OK] Using Python: & %PY% --version

if not exist "%ROOT%\.venv\Scripts\python.exe" (
  echo [..] Creating virtual environment .venv
  %PY% -m venv "%ROOT%\.venv" || goto :fail
)
echo [..] Installing Python dependencies (backend\requirements.txt)
"%ROOT%\.venv\Scripts\python.exe" -m pip install --upgrade pip >nul
"%ROOT%\.venv\Scripts\python.exe" -m pip install -r "%ROOT%\backend\requirements.txt" || goto :fail
echo [OK] Python dependencies installed

REM ---- Node.js --------------------------------------------------
where node >nul 2>&1
if errorlevel 1 (
  if exist "%ProgramFiles%\nodejs\node.exe" (
    set "PATH=%ProgramFiles%\nodejs;%PATH%"
  ) else (
    echo [ERROR] Node.js was not found. Install the LTS version from https://nodejs.org/ ^(or: winget install OpenJS.NodeJS.LTS^).
    goto :fail
  )
)
for /f "delims=" %%v in ('node --version') do echo [OK] Using Node.js %%v
echo [..] Installing frontend packages (npm ci)
pushd "%ROOT%\frontend"
call npm ci || (popd & goto :fail)
if not exist ".env" copy ".env.example" ".env" >nul
popd
echo [OK] Frontend packages installed

REM ---- Model ----------------------------------------------------
if exist "%ROOT%\models\bn_model.json" (
  echo [OK] Trained model found: models\bn_model.json
) else (
  echo [..] No trained model found - running preprocessing, training and evaluation once
  pushd "%ROOT%\backend"
  "%ROOT%\.venv\Scripts\python.exe" -m ml.preprocessing.run_preprocessing || (popd & goto :fail)
  "%ROOT%\.venv\Scripts\python.exe" -m ml.training.train || (popd & goto :fail)
  "%ROOT%\.venv\Scripts\python.exe" -m ml.evaluation.evaluate || (popd & goto :fail)
  popd
)

echo.
echo === Setup complete. Start the app with scripts\run_all.bat ===
endlocal
exit /b 0

:fail
echo.
echo === Setup FAILED - see the message above ===
endlocal
exit /b 1
