@echo off
echo ========================================
echo Installing Python ML Service
echo ========================================
echo.

cd ml_service

echo [1/4] Installing Python packages...
pip install -r requirements.txt

echo.
echo [2/4] Generating training data...
python generate_training_data.py

echo.
echo [3/4] Training ML model...
python train_model.py

echo.
echo [4/4] Setup complete!
echo.
echo ========================================
echo To start ML service, run:
echo   cd ml_service
echo   python app.py
echo ========================================
pause
