@echo off
setlocal EnableDelayedExpansion

:: Nexus Startup Script (Batch version)
:: Double-click this file to start Nexus with Ollama

title Nexus Startup

echo.
echo ========================================
echo    Nexus - Local AI Code Editor
echo ========================================
echo.

:: Check if Ollama is installed
echo [1/3] Checking Ollama...
where ollama >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Ollama not found!
    echo.
    echo Please install Ollama first:
    echo   1. Visit: https://ollama.ai
    echo   2. Download and install for Windows
    echo   3. Run: ollama pull llama3
    echo   4. Run: ollama pull phi
    echo.
    pause
    exit /b 1
)
echo    OK - Ollama is installed
echo.

:: Start Ollama if not running
echo [2/3] Starting Ollama...
powershell -Command "$connection = Test-NetConnection -ComputerName localhost -Port 11434 -WarningAction SilentlyContinue -InformationLevel Quiet; if ($connection) { exit 0 } else { exit 1 }" >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo    OK - Ollama already running
) else (
    echo    Starting Ollama in background...
    start /B "" ollama serve >nul 2>nul
    timeout /t 3 /nobreak >nul
    echo    OK - Ollama started
)
echo.

:: Start Nexus
echo [3/3] Starting Nexus...
echo.
echo ========================================
echo   http://localhost:3000  (Frontend)
echo   http://localhost:3001  (Backend)
echo   http://localhost:11434 (Ollama)
echo ========================================
echo.
echo Press Ctrl+C to stop all servers
echo.

:: Run pnpm dev
pnpm dev
