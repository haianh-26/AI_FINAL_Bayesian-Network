@echo off
setlocal EnableExtensions
REM Start backend and frontend in two windows, wait for the API, then open the browser.
cd /d "%~dp0"

if not exist "%~dp0..\.venv\Scripts\python.exe" (
  echo [ERROR] Setup has not been run. Run scripts\setup.bat first.
  exit /b 1
)

start "HealthCheck Backend" cmd /k ""%~dp0run_backend.bat""

echo Waiting for the API to become ready on http://localhost:8000 ...
set /a TRIES=0
:wait
set /a TRIES+=1
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://127.0.0.1:8000/api/health; exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 goto :ready
if %TRIES% GEQ 40 (
  echo [ERROR] The backend did not start within 80 seconds. Check the "HealthCheck Backend" window.
  exit /b 1
)
ping -n 3 127.0.0.1 >nul
goto :wait

:ready
echo [OK] API is running.
start "HealthCheck Frontend" cmd /k ""%~dp0run_frontend.bat""
ping -n 6 127.0.0.1 >nul
start "" http://localhost:5173
echo.
echo HealthCheck is starting:
echo   Frontend : http://localhost:5173
echo   API      : http://localhost:8000
echo   API docs : http://localhost:8000/docs
echo Close the two server windows to stop the application.
endlocal
