# 🧪 Manual Testing Guide - Button Access, File Upload & MongoDB Verification

## ✅ Current Status

**MongoDB:** ✅ Running with existing data:
- 6 Farmers in database
- 4 Bankers in database
- 0 Loan applications (we'll create some)
- RAG System: ✅ Ready (document store exists)

**Services to Start:**
- ❌ Backend (Port 5000) - needs to start
- ❌ ML Service (Port 5001) - needs to start
- ❌ Frontend (Port 5173) - needs to start

---

## 🚀 Step 1: Start All Services

### Option A: Automatic Start
```powershell
.\start_services.ps1
```

### Option B: Manual Start (Separate Terminals)

**Terminal 1 - Backend:**
```powershell
cd backend
npm start
```
Wait for: `Server running on port 5000`

**Terminal 2 - ML Service:**
```powershell
cd ml_service
python app.py
```
Wait for: `ML Service running on http://0.0.0.0:5001`

**Terminal 3 - Frontend:**
```powershell
npm run dev
```
Wait for: `Local: http://localhost:5173/`

---

## 🧪 Step 2: Test Frontend Buttons

### Open Browser
Navigate to: **http://localhost:5173**

### Test All Buttons:

1. **Farmer Signup Button** ✅
   - Click "Farmer Signup"
   - Fill form:
     ```
     Name: Test Farmer 123
     Email: farmer123@test.com
     Password: Test@1234
     Phone: 9876543210
     Village: Test Village
     District: Pune
     State: Maharashtra
     Land Size: 2.5
     Soil Health: 65
     Irrigation: Drip
     Crops: Rice, Wheat
     Annual Income: 150000
     ```
   - Click Submit
   - Should redirect to dashboard

2. **Login Button** ✅
   - Click "Login"
   - Enter email: farmer123@test.com
   - Enter password: Test@1234
   - Click Login
   - Should show dashboard

3. **Dashboard Buttons** ✅
   - "Apply for Loan" button
   - "My Loans" button
   - "Profile" button
   - "Settings" button
   - "Logout" button

---

## 📤 Step 3: Test Document Upload

### Upload Profile Image:
1. Go to Profile section
2. Click "Upload Profile Image" button
3. Select an image file (JPG/PNG, <5MB)
4. Click Upload
5. ✅ Check: Image preview appears

### Upload Documents for Loan:
1. Click "Apply for Loan"
2. Fill loan details:
   ```
   Amount: ₹100,000
   Purpose: Crop Production
   Duration: 12 months
   ```
3. **Upload Land Document:**
   - Click "Upload Land Document" button
   - Select PDF file
   - ✅ Check: File name appears

4. **Upload ID Proof:**
   - Click "Upload ID Proof" button
   - Select PDF/JPG file
   - ✅ Check: File name appears

5. Click "Submit Application"
6. ✅ Check: Success message appears

---

## 🔍 Step 4: Verify MongoDB Storage

### Option A: Using Python Script
```powershell
python test_system.py
```
This will show all data in MongoDB.

### Option B: MongoDB Compass (GUI)
1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Select database: `agro_credex`
4. Check collections:
   - `farmers` - Should see farmer123@test.com
   - `loanapplications` - Should see new loan
   - `bankers` - Should see existing bankers

### Option C: Python Script (Quick Check)
```python
from pymongo import MongoClient

client = MongoClient('mongodb://localhost:27017/')
db = client['agro_credex']

print("📊 Farmers:", db.farmers.count_documents({}))
print("🏦 Bankers:", db.bankers.count_documents({}))
print("💰 Loans:", db.loanapplications.count_documents({}))

# Show latest farmer
farmer = db.farmers.find_one(sort=[('createdAt', -1)])
if farmer:
    print(f"\n Latest Farmer: {farmer['name']} ({farmer['email']})")
    if 'documents' in farmer and farmer['documents']:
        print(f"   Documents uploaded: {len(farmer['documents'])}")

# Show latest loan
loan = db.loanapplications.find_one(sort=[('createdAt', -1)])
if loan:
    print(f"\n Latest Loan: ₹{loan['amount']:,}")
    print(f"   Status: {loan['status']}")
    if 'landDocuments' in loan and loan['landDocuments']:
        print(f"   Land documents: {len(loan['landDocuments'])}")
```

Save as `check_mongodb.py` and run: `python check_mongodb.py`

---

## 🤖 Step 5: Test RAG System with Real Data

### Test Loan Rejection with AI Explanation:

1. **Create a loan that will be rejected:**
   - Login as farmer
   - Apply for loan with ₹500,000 (high amount)
   - Upload documents

2. **Banker reviews and rejects:**
   - Login as banker (create one if needed)
   - Go to "Pending Loans"
   - Click on the loan
   - Click "Reject"
   - Reason: "Low credit score"

3. **Check AI Explanation Generated:**
   ```python
   from pymongo import MongoClient
   
   client = MongoClient('mongodb://localhost:27017/')
   db = client['agro_credex']
   
   # Find rejected loan
   loan = db.loanapplications.find_one({'status': 'rejected'})
   if loan:
       print("❌ Rejected Loan:")
       print(f"   Amount: ₹{loan['amount']:,}")
       print(f"   Reason: {loan.get('rejectionReason', 'N/A')}")
       
       if 'rejectionExplanation' in loan:
           exp = loan['rejectionExplanation']
           print("\n📚 AI Explanation:")
           print(f"   Main: {exp.get('main_explanation', 'N/A')[:100]}...")
           print(f"   Policy Refs: {len(exp.get('policy_references', []))}")
           print(f"   Schemes: {len(exp.get('relevant_schemes', []))}")
   ```

4. **Check PDF Generated:**
   - Look in `backend/uploads/rejection_letters/`
   - Should see PDF file
   - Open PDF to verify content

---

## ✅ Verification Checklist

### Frontend Buttons:
- [ ] Signup button works
- [ ] Login button works
- [ ] "Apply for Loan" button opens form
- [ ] "Upload Document" buttons open file picker
- [ ] "Submit" buttons trigger actions
- [ ] "Logout" button logs out user
- [ ] Navigation buttons work

### File Uploads:
- [ ] Profile image uploads successfully
- [ ] Land document uploads successfully
- [ ] ID proof uploads successfully
- [ ] Files stored in `backend/uploads/` folder
- [ ] File paths saved in MongoDB

### MongoDB Storage:
- [ ] New farmer record created
- [ ] Farmer documents array populated
- [ ] Loan application created
- [ ] Loan status tracked (pending → approved/rejected)
- [ ] ML credit score saved in loan
- [ ] Rejection explanation saved (if rejected)

### RAG System:
- [ ] Document retriever finds relevant policies
- [ ] AI explanation generated for rejection
- [ ] PDF report created
- [ ] Policy citations included
- [ ] Government schemes recommended
- [ ] Improvement tips provided

---

## 🐛 Troubleshooting

### Backend not starting:
```powershell
cd backend
npm install
npm start
```

### ML Service not starting:
```powershell
cd ml_service
pip install -r requirements.txt
python app.py
```

### Frontend not loading:
```powershell
npm install
npm run dev
```

### File upload fails:
- Check `backend/uploads/` folder exists
- Check file size < 5MB
- Check file type is allowed

### MongoDB not accessible:
```powershell
# Start MongoDB service
net start MongoDB

# Or start manually
mongod --dbpath "C:\data\db"
```

### RAG system not working:
```powershell
cd ml_service
pip install -r requirements_rag.txt
python setup_rag_system.py
```

---

## 📊 Expected MongoDB Structure

### Farmer Document:
```json
{
  "_id": ObjectId("..."),
  "name": "Test Farmer 123",
  "email": "farmer123@test.com",
  "password": "$2a$10$hashed...",
  "phone": "9876543210",
  "village": "Test Village",
  "district": "Pune",
  "state": "Maharashtra",
  "landSize": 2.5,
  "soilHealth": 65,
  "irrigationType": "Drip",
  "cropsGrown": ["Rice", "Wheat"],
  "annualIncome": 150000,
  "documents": [
    {
      "type": "Profile Image",
      "url": "uploads/profiles/123456-image.jpg",
      "uploadedAt": ISODate("2026-01-03T...")
    }
  ],
  "createdAt": ISODate("2026-01-03T..."),
  "updatedAt": ISODate("2026-01-03T...")
}
```

### Loan Application Document:
```json
{
  "_id": ObjectId("..."),
  "farmer": ObjectId("..."),
  "amount": 100000,
  "purpose": "Crop Production",
  "duration": 12,
  "status": "pending",
  "landDocuments": ["uploads/documents/123456-land.pdf"],
  "idProof": ["uploads/documents/123456-id.jpg"],
  "creditScore": 560,
  "decision": "Rejected",
  "riskLevel": "High",
  "riskFactors": ["Low Credit Score", "Past EMI Delays"],
  "rejectionExplanation": {
    "main_explanation": "After careful review...",
    "policy_references": [...],
    "improvement_tips": [...],
    "relevant_schemes": [...],
    "reapply_timeline": {...}
  },
  "createdAt": ISODate("2026-01-03T..."),
  "submittedAt": ISODate("2026-01-03T...")
}
```

---

## 🎯 Success Criteria

✅ All buttons are clickable and functional  
✅ File uploads work and show preview  
✅ Files stored in correct folders  
✅ MongoDB contains farmer data  
✅ MongoDB contains loan applications  
✅ MongoDB contains document references  
✅ ML predictions are saved  
✅ RAG explanations are generated  
✅ PDFs are created  
✅ Data persists across page refreshes

---

## 📞 Quick Commands

```powershell
# Start all services
.\start_services.ps1

# Test system
python test_system.py

# Check MongoDB
python check_mongodb.py

# View logs
# Backend: Check terminal where backend is running
# ML Service: Check terminal where ML service is running
# Frontend: Check browser console (F12)
```

---

## 🎉 What to Expect

After following this guide:
1. ✅ All 3 services running
2. ✅ Frontend accessible at http://localhost:5173
3. ✅ All buttons working
4. ✅ Documents uploading successfully
5. ✅ Data saved in MongoDB
6. ✅ RAG system generating explanations
7. ✅ PDFs being created

**Your Agro Credex system will be fully operational!** 🚀
