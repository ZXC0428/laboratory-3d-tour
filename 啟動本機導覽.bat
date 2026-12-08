@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
    echo Node.js not found. Please install Node.js or open index.html online.
    pause
    exit /b 1
)
node local-server.cjs
pause
