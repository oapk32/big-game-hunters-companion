@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 24 or newer first.& pause & exit /b 1)
start "" http://127.0.0.1:8765
node server.cjs
pause
