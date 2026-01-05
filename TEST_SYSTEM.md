# 🧪 Complete System Testing Guide

## Step-by-Step Manual Testing

### 1. Check MongoDB Status

```bash
# Open MongoDB shell
mongosh

# Check databases
show dbs

# Use agro_credex database
use agro_credex

# Check collections
show collections

# Count documents
db.farmers.countDocuments()
db.bankers.countDocuments()
db.loanapplications.countDocuments()
```

### 2. Test Backend Endpoints

#### A. Farmer Signup
```bash
curl -X POST http://localhost:5000/api/farmers/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Farmer",
    "email": "farmer@test.com",
    "password": "Test@1234",
    "phone": "9876543210",
    "village": "Test Village",
    "district": "Test District",
    "state": "Maharashtra",
    "landSize": 2.5,
    "soilHealth": 65,
    "irrigationType": "Drip",
    "cropsGrown": ["Rice", "Wheat"],
    "annualIncome": 150000
  }'
```

#### B. Farmer Login
```bash
curl -X POST http://localhost:5000/api/farmers/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@test.com",
    "password": "Test@1234"
  }'
```

#### C. Upload Document
```bash
# Get token from login response first, then:
curl -X POST http://localhost:5000/api/farmers/upload-document \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "document=@path/to/your/file.pdf" \
  -F "documentType=Land Document"
```

#### D. Create Loan Application
```bash
curl -X POST http://localhost:5000/api/loan-applications \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100000,
    "purpose": "Crop Production",
    "duration": 12
  }'
```

### 3. Test ML Prediction

```bash
curl -X POST http://localhost:5001/predict \
  -H "Content-Type: application/json" \
  -d '{
    "features": {
      "credit_score": 560,
      "land_size": 2.5,
      "soil_health": 65,
      "irrigation_type": 1,
      "annual_income": 150000,
      "existing_loans": 1,
      "loan_amount": 100000,
      "crop_diversity": 2,
      "farming_experience": 5,
      "market_access": 1,
      "insurance_coverage": 0,
      "government_scheme_enrolled": 1,
      "loan_repayment_history": 560,
      "collateral_value": 500000,
      "debt_to_income_ratio": 0.3
    }
  }'
```

### 4. Test RAG System

#### A. Test Document Retriever
```bash
cd ml_service
python document_retriever.py
```

#### B. Test AI Explanation Generator
```bash
python ai_explanation_generator.py
```

#### C. Test PDF Generation
```bash
python pdf_report_generator.py
```

### 5. Frontend Testing (Browser)

Open http://localhost:5173 and test:

#### A. Farmer Flow
1. Click "Farmer Signup" button
2. Fill form and submit
3. Login with credentials
4. Access dashboard
5. Click "Apply for Loan"
6. Upload documents (land document, ID proof)
7. Fill loan details
8. Submit application
9. Check "My Loans" section

#### B. Banker Flow
1. Click "Banker Signup" button
2. Fill form and submit
3. Login with credentials
4. View pending loans
5. Click on a loan to review
6. Approve/Reject loan
7. Check dashboard stats

### 6. MongoDB Data Verification

After testing, check if data is stored:

```javascript
// Check farmers
db.farmers.find().pretty()

// Check loan applications
db.loanapplications.find().pretty()

// Check if documents are referenced
db.farmers.find({ "documents": { $exists: true, $ne: [] } }).pretty()

// Check loan with ML predictions
db.loanapplications.find({ "creditScore": { $exists: true } }).pretty()

// Check rejected loans with explanations
db.loanapplications.find({ 
  "status": "rejected",
  "rejectionExplanation": { $exists: true } 
}).pretty()
```

---

## Expected Results

### After Farmer Signup
```json
{
  "success": true,
  "message": "Farmer registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "farmer": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "Test Farmer",
    "email": "farmer@test.com",
    "role": "farmer"
  }
}
```

### After Document Upload
```json
{
  "success": true,
  "message": "Document uploaded successfully",
  "document": {
    "type": "Land Document",
    "url": "uploads/documents/1234567890-filename.pdf",
    "uploadedAt": "2026-01-03T10:30:00.000Z"
  }
}
```

### After Loan Application
```json
{
  "success": true,
  "message": "Loan application submitted successfully",
  "loanApplication": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k2",
    "farmer": "65a1b2c3d4e5f6g7h8i9j0k1",
    "amount": 100000,
    "purpose": "Crop Production",
    "status": "pending",
    "createdAt": "2026-01-03T10:35:00.000Z"
  }
}
```

### After ML Prediction
```json
{
  "success": true,
  "credit_score": 560,
  "decision": "Rejected",
  "risk_level": "High",
  "risk_factors": [
    "Low Credit Score",
    "Past EMI Delays",
    "Poor Soil Health"
  ],
  "confidence": 0.85
}
```

---

## Troubleshooting

### MongoDB Not Running
```bash
# Windows
mongod --dbpath "C:\data\db"

# Or start as service
net start MongoDB
```

### Backend Not Starting
```bash
cd backend
npm install
npm start
```

### ML Service Not Running
```bash
cd ml_service
python app.py
```

### Frontend Not Loading
```bash
npm install
npm run dev
```

### File Upload Not Working
- Check `uploads/` folder exists in backend
- Check file size < 5MB
- Check file type is allowed (pdf, jpg, png)

### RAG System Issues
```bash
# Reinstall dependencies
pip install -r requirements_rag.txt

# Rebuild index
python setup_rag_system.py
```

---

## Data Verification Queries

### Check User Accounts
```javascript
// Count users
db.farmers.countDocuments()
db.bankers.countDocuments()

// Find specific user
db.farmers.findOne({ email: "farmer@test.com" })
```

### Check Loan Applications
```javascript
// All loans
db.loanapplications.find().count()

// Pending loans
db.loanapplications.find({ status: "pending" }).count()

// Approved loans
db.loanapplications.find({ status: "approved" }).count()

// Rejected loans with AI explanations
db.loanapplications.find({ 
  status: "rejected",
  "rejectionExplanation.main_explanation": { $exists: true }
})
```

### Check Document Uploads
```javascript
// Farmers with documents
db.farmers.aggregate([
  { $unwind: "$documents" },
  { $count: "total_documents" }
])

// Loan applications with documents
db.loanapplications.aggregate([
  { $match: { landDocuments: { $exists: true, $ne: [] } } },
  { $count: "loans_with_documents" }
])
```

---

## Complete Test Scenario

1. **Signup & Login** ✅
   - Create farmer account
   - Verify token received
   - Store token for next requests

2. **Profile Update** ✅
   - Upload profile image
   - Update farming details
   - Check MongoDB for updated data

3. **Document Upload** ✅
   - Upload land document
   - Upload ID proof
   - Verify files in `uploads/` folder
   - Check MongoDB references

4. **Loan Application** ✅
   - Create new loan application
   - ML prediction runs automatically
   - Check credit score in MongoDB

5. **Loan Rejection** ✅
   - If rejected, AI explanation generated
   - PDF report created
   - Check MongoDB for explanation data

6. **RAG System** ✅
   - Policy documents retrieved
   - Citations extracted
   - Farmer-friendly summary generated

7. **Banker Review** ✅
   - Banker logs in
   - Views pending loan
   - Approves/Rejects
   - Status updated in MongoDB

---

## Success Criteria

✅ MongoDB has data in all collections  
✅ Backend responds to all API calls  
✅ ML predictions are accurate  
✅ Files upload successfully  
✅ RAG system retrieves relevant policies  
✅ PDF reports are generated  
✅ Frontend buttons work  
✅ Navigation flows correctly  
✅ Data persists across page refreshes
