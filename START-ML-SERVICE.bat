@echo off
echo ========================================
echo Starting ML Service
echo ========================================
echo.
echo Python ML API will start on port 5001
echo Make sure backend is running on port 5000
echo.
cd ml_service
python app.py
