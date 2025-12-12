@echo off
REM Agro Credex Backend Setup Script for Windows

echo.
echo ============================================
echo  Agro Credex Backend Installation
echo ============================================
echo.

REM Check if backend folder exists
if not exist "backend" (
    echo Creating backend folder...
    mkdir backend
)

REM Navigate to backend
cd backend

REM Check if node_modules exists
if not exist "node_modules" (
    echo.
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Error installing dependencies!
        pause
        exit /b 1
    )
) else (
    echo Dependencies already installed.
)

echo.
echo ============================================
echo  Setup Complete!
echo ============================================
echo.
echo Next steps:
echo 1. Install MongoDB locally or use MongoDB Atlas
echo 2. Configure .env file with your MongoDB URI
echo 3. Run: npm start (or npm run dev)
echo.
echo MongoDB Local Installation (optional):
echo - Download from: https://www.mongodb.com/try/download/community
echo - Or install with Chocolatey: choco install mongodb-community
echo.
echo MongoDB Atlas (Cloud):
echo - Create account at: https://www.mongodb.com/cloud/atlas
echo - Create a cluster and get connection string
echo.
pause
