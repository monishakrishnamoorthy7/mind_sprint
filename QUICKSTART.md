# 🚀 Quick Start - MongoDB Backend Integration

## ⚡ 5-Minute Quick Start

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Setup MongoDB

**Option A: Local (Windows)**
- Download: https://www.mongodb.com/try/download/community
- Run installer → MongoDB installed as service
- Verify: Open PowerShell, type `mongosh` (or `mongo`)

**Option B: Cloud (Recommended)**
- Go to: https://www.mongodb.com/cloud/atlas
- Create free account → Create cluster
- Get connection string: `mongodb+srv://username:password@cluster...`

### 3. Configure `.env`
Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/agro_credex
PORT=5000
NODE_ENV=development
JWT_SECRET=dev_secret
CORS_ORIGIN=http://localhost:5173
```

### 4. Start Backend
```bash
cd backend
npm start           # Production
npm run dev         # Development (auto-restart)
```

✅ Server runs on `http://localhost:5000`

### 5. Test It Works
```bash
curl http://localhost:5000/health
```

Expected response: Green check ✅

---

## 📚 API Quick Reference

### Farmer Signup
```javascript
import { registerFarmer } from './services/api';

await registerFarmer({
  firstName: 'Rajesh',
  lastName: 'Kumar',
  email: 'rajesh@example.com',
  phone: '9876543210',
  password: 'secure123',
  location: 'Punjab',
  agristackId: 'AGRI12345',
  primaryCrops: ['Wheat', 'Rice']
});
```

### Farmer Login
```javascript
import { loginFarmer } from './services/api';

await loginFarmer('rajesh@example.com', 'secure123');
// Farmer ID saved to localStorage automatically
```

### Submit Loan Application
```javascript
import { submitLoanApplication } from './services/api';

await submitLoanApplication({
  farmerId: localStorage.getItem('farmerId'),
  bankerId: 'banker_mongo_id',
  loanAmount: 50000,
  loanPurpose: 'Crop Production',
  tenure: 12
});
```

### Get Farmer Profile
```javascript
import { getFarmerProfile } from './services/api';

const profile = await getFarmerProfile(farmerId);
```

---

## 🔗 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/farmers/register` | Register farmer |
| POST | `/api/farmers/login` | Login farmer |
| GET | `/api/farmers/:id` | Get profile |
| PUT | `/api/farmers/:id` | Update profile |
| POST | `/api/bankers/register` | Register banker |
| POST | `/api/bankers/login` | Login banker |
| POST | `/api/loans` | Submit loan app |
| GET | `/api/loans/farmer/:id` | Get farmer's loans |
| PUT | `/api/loans/:id/status` | Update status |

---

## 📂 Project Structure

```
agro_credex/
├── backend/                    # NEW: Node.js/Express backend
│   ├── config/
│   │   └── database.js        # MongoDB connection
│   ├── models/
│   │   ├── Farmer.js          # Schema: Farmer
│   │   ├── Banker.js          # Schema: Banker
│   │   └── LoanApplication.js # Schema: Loans
│   ├── routes/
│   │   ├── farmers.js         # Farmer endpoints
│   │   ├── bankers.js         # Banker endpoints
│   │   └── loanApplications.js # Loan endpoints
│   ├── server.js              # Main Express app
│   ├── package.json
│   ├── .env                   # Configuration
│   └── README.md
├── src/
│   ├── components/            # React components
│   ├── services/
│   │   └── api.js            # NEW: API client
│   └── App.jsx
└── MONGODB_SETUP.md           # This guide
```

---

## 🧪 Test in Postman

Download Postman: https://www.postman.com

1. **Create Farmer**
   - Method: POST
   - URL: `http://localhost:5000/api/farmers/register`
   - Body (JSON):
   ```json
   {
     "firstName": "Test",
     "lastName": "User",
     "email": "test@example.com",
     "phone": "1234567890",
     "password": "pass123",
     "location": "Delhi",
     "agristackId": "TEST123",
     "primaryCrops": ["Wheat"]
   }
   ```

2. **Login**
   - Method: POST
   - URL: `http://localhost:5000/api/farmers/login`
   - Body: `{"email": "test@example.com", "password": "pass123"}`

3. **Get Profile** (after login, copy `_id` from response)
   - Method: GET
   - URL: `http://localhost:5000/api/farmers/{id}`

---

## ⚠️ Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| MongoDB Connection Error | Ensure mongod is running: `mongosh` |
| CORS Error | Check CORS_ORIGIN in .env matches frontend URL |
| Port 5000 in use | Change PORT in .env or kill process on :5000 |
| Dependencies missing | Run `npm install` in backend folder |
| Cannot login | Check email & password are correct |
| API not responding | Check if backend process is running |

---

## 🔐 Important Notes

⚠️ **Development Only:**
- Simple passwords ok
- `JWT_SECRET=dev_secret` is fine for testing
- Local MongoDB ok for development

⚠️ **Before Production:**
- Change `JWT_SECRET` to random string
- Use MongoDB Atlas (cloud)
- Set `NODE_ENV=production`
- Update `CORS_ORIGIN` to production domain
- Enable HTTPS/SSL

---

## 📞 Detailed Docs

For complete setup instructions, see:
- `MONGODB_SETUP.md` - Complete setup guide
- `BACKEND_SETUP.md` - API documentation
- `backend/README.md` - Backend overview

---

## ✅ Success Checklist

- [ ] Backend dependencies installed
- [ ] MongoDB running (local or Atlas)
- [ ] .env file configured
- [ ] Backend server running on :5000
- [ ] Health check passing (`/health` endpoint)
- [ ] Can register farmer from frontend
- [ ] Farmer data visible in MongoDB
- [ ] Frontend signup/login connected to backend
- [ ] Loan applications saving to database

---

**🎉 All set! Your backend is ready to use.**

Start the server with `npm start` and connect your frontend!
