@echo off
echo ========================================
echo   Starting Agro Credex Backend Server
echo ========================================
echo.
cd /d "%~dp0backend"
echo Current directory: %CD%
echo.
echo Starting server on http://localhost:5000
echo Keep this window open while using the app
echo Press Ctrl+C to stop the server
echo.
node server.js
pause
