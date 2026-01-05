# 🚀 Start All Services Script

Write-Host "`n============================================================" -ForegroundColor Green
Write-Host "🚀 Starting Agro Credex Services" -ForegroundColor Green
Write-Host "============================================================`n" -ForegroundColor Green

# Check if MongoDB is running
Write-Host "1️⃣ Checking MongoDB..." -ForegroundColor Cyan
try {
    python -c "from pymongo import MongoClient; client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=2000); client.admin.command('ping'); print('✅ MongoDB is running')"
} catch {
    Write-Host "❌ MongoDB is not running. Please start MongoDB first." -ForegroundColor Red
    Write-Host "   Run: net start MongoDB" -ForegroundColor Yellow
    exit 1
}

Write-Host "`n2️⃣ Starting Backend (Port 5000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host '🔧 Starting Backend Server...' -ForegroundColor Green; npm start"

Write-Host "`n3️⃣ Starting ML Service (Port 5001)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\ml_service'; Write-Host '🤖 Starting ML Service...' -ForegroundColor Green; python app.py"

Write-Host "`n4️⃣ Starting Frontend (Port 5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; Write-Host '💻 Starting Frontend...' -ForegroundColor Green; npm run dev"

Write-Host "`n⏳ Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "`n============================================================" -ForegroundColor Green
Write-Host "✅ All Services Started!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green

Write-Host "`n📊 Service URLs:" -ForegroundColor Cyan
Write-Host "  🌐 Frontend:  http://localhost:5173" -ForegroundColor White
Write-Host "  🔧 Backend:   http://localhost:5000" -ForegroundColor White
Write-Host "  🤖 ML Service: http://localhost:5001" -ForegroundColor White

Write-Host "`n🧪 Test the system:" -ForegroundColor Cyan
Write-Host "  python test_system.py" -ForegroundColor Yellow

Write-Host "`n📚 To stop all services:" -ForegroundColor Cyan
Write-Host "  Press Ctrl+C in each terminal window" -ForegroundColor Yellow

Write-Host "`n============================================================`n" -ForegroundColor Green
