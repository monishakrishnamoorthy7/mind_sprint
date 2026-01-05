# How to Run Agro Credex Application

## Quick Start Guide

### Prerequisites
✅ MongoDB is running (already confirmed)
✅ Node.js is installed
✅ Dependencies are installed in both frontend and backend

### Step-by-Step Instructions

#### 1. Start the Backend Server

**Option A: Using the Batch File (RECOMMENDED)**
- Double-click `START-BACKEND.bat` in the project root
- A new terminal window will open and start the server
- **Keep this window open** while using the application
- You should see:
  ```
  🚀 Agro Credex Backend Server Started
  📍 Running on: http://localhost:5000
  ✅ MongoDB Connected Successfully
  ```

**Option B: Manual Start**
- Open a new PowerShell/Command Prompt window
- Navigate to the backend folder:
  ```powershell
  cd c:\Users\LENOVO\OneDrive\Desktop\agro_credex\backend
  ```
- Start the server:
  ```powershell
  npm start
  ```
- **Keep this window open**

#### 2. Start the Frontend

In VS Code terminal or a new terminal:
```powershell
cd c:\Users\LENOVO\OneDrive\Desktop\agro_credex
npm run dev
```

#### 3. Access the Application

Open your browser and go to: **http://localhost:5173**

---

## Backend API Endpoints

### Farmer Endpoints
- **POST** `/api/farmers/register` - Register new farmer
- **POST** `/api/farmers/login` - Farmer login
- **GET** `/api/farmers/me` - Get current farmer profile (requires auth)
- **GET** `/api/farmers/:id` - Get farmer by ID
- **PUT** `/api/farmers/:id` - Update farmer profile
- **GET** `/api/farmers` - Get all farmers

### Banker Endpoints
- **POST** `/api/bankers/register` - Register new banker
- **POST** `/api/bankers/login` - Banker login
- **GET** `/api/bankers/me` - Get current banker profile (requires auth)
- **GET** `/api/bankers/:id` - Get banker by ID
- **PUT** `/api/bankers/:id` - Update banker profile
- **GET** `/api/bankers` - Get all bankers

### Loan Application Endpoints
- **POST** `/api/loans` - Create new loan application
- **GET** `/api/loans/:id` - Get loan by ID
- **GET** `/api/loans/farmer/:farmerId` - Get loans for specific farmer
- **GET** `/api/loans/banker/:bankerId` - Get loans for specific banker
- **PUT** `/api/loans/:id/status` - Update loan status
- **GET** `/api/loans` - Get all loans

### Chatbot Endpoints
- **POST** `/api/chatbot` - Send message to chatbot
- **GET** `/api/chatbot/languages` - Get supported languages

### Health Check
- **GET** `/health` - Check if backend is running

---

## Troubleshooting

### "Network Error" when registering/logging in
**Solution:** Make sure the backend server is running (see Step 1 above)

### Backend won't start
1. Check if MongoDB is running:
   ```powershell
   Get-Process mongod
   ```
2. Check if port 5000 is available:
   ```powershell
   Get-NetTCPConnection -LocalPort 5000
   ```
3. If port is in use, kill the process or change the port in `backend/.env`

### MongoDB connection error
1. Start MongoDB if not running
2. Check connection string in `backend/.env`:
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/agro_credex
   ```

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check `src/services/api.js` has correct API_BASE_URL
- Check CORS settings in `backend/server.js`

---

## Features Available

### For Farmers
✅ Multi-step registration with validation
✅ Login/Logout
✅ Dashboard with credit score and loan status
✅ Apply for loans
✅ Voice input support
✅ Multi-language support (English, Hindi, Punjabi, Tamil, Marathi, Gujarati)
✅ Chatbot assistance
✅ KYC verification

### For Bankers
✅ Registration and login
✅ Dashboard with application statistics
✅ View and manage loan applications
✅ Approve/reject loans
✅ Portfolio management
✅ Multi-language support

---

## Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb://127.0.0.1:27017/agro_credex
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
CORS_ORIGIN=*
PORT=5000
```

### Frontend
API URL is auto-detected:
- Development: `http://localhost:5000/api`
- Can be overridden with `VITE_API_URL` in `.env`

---

## Tech Stack

**Frontend:**
- React + Vite
- Bootstrap & React-Bootstrap
- Axios for API calls
- Font Awesome icons

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- bcryptjs for password hashing
- CORS enabled

---

## Need Help?

- Check the console for error messages
- Verify MongoDB is running
- Ensure backend is started before frontend
- Check that all dependencies are installed
- Review error logs in the terminal

---

**Happy Farming! 🌾**
