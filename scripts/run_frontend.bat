@echo off
setlocal EnableExtensions
REM Start the React (Vite) frontend on http://localhost:5173
cd /d "%~dp0.."
set "ROOT=%CD%"

where node >nul 2>&1
if errorlevel 1 (
  if exist "%ProgramFiles%\nodejs\node.exe" (
    set "PATH=%ProgramFiles%\nodejs;%PATH%"
  ) else (
    echo [ERROR] Node.js was not found. Install it from https://nodejs.org/ and run scripts\setup.bat.
    exit /b 1
  )
)
if not exist "%ROOT%\frontend\node_modules" (
  echo [ERROR] Frontend packages are missing. Run scripts\setup.bat first.
  exit /b 1
)
cd /d "%ROOT%\frontend"
if not exist ".env" copy ".env.example" ".env" >nul

echo Starting HealthCheck frontend on http://localhost:5173
echo Press Ctrl+C to stop.
call npm run dev
endlocal
