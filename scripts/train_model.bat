@echo off
setlocal EnableExtensions
REM Manual pipeline: preprocessing -> dataset audit -> training -> evaluation.
cd /d "%~dp0..\backend"
set "VPY=%~dp0..\.venv\Scripts\python.exe"
if not exist "%VPY%" (
  echo [ERROR] Run scripts\setup.bat first.
  exit /b 1
)
"%VPY%" -m ml.preprocessing.run_preprocessing || exit /b 1
"%VPY%" -m ml.preprocessing.audit || exit /b 1
"%VPY%" -m ml.training.train || exit /b 1
"%VPY%" -m ml.evaluation.evaluate || exit /b 1
echo.
echo [OK] Model retrained and evaluated. Restart the backend to load the new model.
endlocal
