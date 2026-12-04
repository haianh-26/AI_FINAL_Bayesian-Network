@echo off
setlocal EnableExtensions
REM Runs backend/ML tests (pytest), frontend unit tests (Vitest), type check and production build.
REM End-to-end tests (Playwright + Microsoft Edge) run with:  cd frontend ^&^& npm run e2e
cd /d "%~dp0.."
set "ROOT=%CD%"
where node >nul 2>&1 || set "PATH=%ProgramFiles%\nodejs;%PATH%"

echo === Backend + ML tests ===
pushd "%ROOT%\backend"
"%ROOT%\.venv\Scripts\python.exe" -m pytest || (popd & exit /b 1)
popd

echo === Frontend unit tests ===
pushd "%ROOT%\frontend"
call npm test || (popd & exit /b 1)
echo === Frontend type check + production build ===
call npm run build || (popd & exit /b 1)
popd
echo.
echo [OK] All tests passed.
endlocal
