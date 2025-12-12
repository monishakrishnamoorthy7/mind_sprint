# MongoDB Backend Integration - Complete Setup Guide

## 🎯 Overview

This guide walks you through setting up the complete MongoDB backend for Agro Credex with full integration to the React frontend.

## 📋 Prerequisites

Before starting, ensure you have:

1. **Node.js** v14+ - Download from https://nodejs.org/
2. **MongoDB** - Either:
   - Local installation: https://www.mongodb.com/try/download/community
   - Cloud (MongoDB Atlas): https://www.mongodb.com/cloud/atlas (Recommended)
3. **npm** or **yarn** - Comes with Node.js

## 🚀 Step-by-Step Installation

### Step 1: Verify Node.js Installation
```bash
node --version    # Should show v14.0.0 or higher
npm --version     # Should show 6.0.0 or higher
```

### Step 2: Install Backend Dependencies

On Windows, run `install-backend.bat` or manually:

```bash
cd backend
npm install
```

Expected output shows all dependencies installed:
```
added 150 packages in 45s
```

### Step 3: Set Up MongoDB

#### Option A: Local MongoDB (Recommended for Development)

**Windows:**
1. Download from https://www.mongodb.com/try/download/community
2. Run installer and follow setup
3. MongoDB runs as a service by default
4. Verify with: `mongosh` in PowerShell

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

#### Option B: MongoDB Atlas (Cloud - Recommended for Production)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster
4. Get your connection string: `mongodb+srv://username:password@cluster.mongodb.net/agro_credex`
5. Copy this string - you'll need it next

### Step 4: Configure Environment Variables

Create/Update `backend/.env`:

```env
# For Local MongoDB:
MONGODB_URI=mongodb://localhost:27017/agro_credex

# OR For MongoDB Atlas (Cloud):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/agro_credex

PORT=5000
NODE_ENV=development
JWT_SECRET=dev_secret_key_change_in_production
CORS_ORIGIN=http://localhost:5173
MAX_FILE_SIZE=5242880
```

**Important**: Replace `username:password@cluster` with your actual Atlas credentials if using cloud MongoDB.

### Step 5: Start the Backend Server

```bash
cd backend
npm start        # For production
npm run dev      # For development (auto-restart on file changes)
```

Expected output:
```
==================================================
🚀 Agro Credex Backend Server Started
📍 Running on: http://localhost:5000
🌐 Environment: development
==================================================
```

### Step 6: Verify Backend is Running

Open a new terminal/PowerShell:
```bash
curl http://localhost:5000/health
```

Or visit in browser: `http://localhost:5000`

Expected response:
```json
{
  "success": true,
  "message": "🌾 Agro Credex Backend API",
  "version": "1.0.0",
  "endpoints": { ... }
}
```

### Step 7: Update Frontend Configuration (Optional)

The frontend is already configured to use `http://localhost:5000`. If you run the backend on a different port, update `src/services/api.js`:

```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:YOUR_PORT/api';
```

## 🧪 Testing the API

### Test Farmer Registration

```bash
curl -X POST http://localhost:5000/api/farmers/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Rajesh",
    "lastName": "Kumar",
    "email": "rajesh@example.com",
    "phone": "9876543210",
    "password": "password123",
    "location": "Punjab",
    "agristackId": "AGRI12345",
    "primaryCrops": ["Wheat", "Rice"]
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Farmer registered successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "Rajesh",
    "email": "rajesh@example.com",
    ...
  }
}
```

### Test Farmer Login

```bash
curl -X POST http://localhost:5000/api/farmers/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rajesh@example.com",
    "password": "password123"
  }'
```

### View MongoDB Data

Open MongoDB shell:
```bash
mongosh              # For MongoDB 6+
# or
mongo                # For MongoDB 5

use agro_credex
show collections
db.farmers.find()
db.bankers.find()
db.loanapplications.find()
```

## 🔄 Frontend-Backend Integration

### Example: Using API in React Component

```javascript
import { registerFarmer, loginFarmer } from './services/api';

function FarmerSignup() {
  const handleSignup = async (formData) => {
    try {
      const response = await registerFarmer({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: 'secure_password',
        location: formData.location,
        agristackId: formData.agristackId,
        primaryCrops: formData.primaryCrops,
        profilePhoto: formData.photoBase64
      });

      if (response.success) {
        alert('Registration successful!');
        // Navigate to dashboard
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  // ... component JSX
}
```

### Example: Getting Farmer Profile

```javascript
import { getFarmerProfile } from './services/api';

function FarmerDashboard() {
  useEffect(() => {
    const farmerId = localStorage.getItem('farmerId');
    if (farmerId) {
      getFarmerProfile(farmerId)
        .then(res => {
          if (res.success) {
            setFarmerData(res.data);
          }
        })
        .catch(err => console.error(err));
    }
  }, []);

  // ... component JSX
}
```

## 🛠️ Troubleshooting

### Issue: "MongoDB Connection Error"

**Solution:**
1. Verify MongoDB is running:
   - Windows: Check Services (services.msc) for MongoDB
   - Mac: `brew services list | grep mongo`
   - Linux: `systemctl status mongodb`
2. Check MONGODB_URI in `.env` is correct
3. If using Atlas, whitelist your IP address

### Issue: "CORS Error"

**Solution:**
- Ensure `CORS_ORIGIN` in `.env` matches your frontend URL
- Default is `http://localhost:5173` (Vite default)
- Update if frontend runs on different port

### Issue: "Port 5000 already in use"

**Solution:**
```bash
# Find process using port 5000
netstat -ano | findstr :5000    # Windows
lsof -i :5000                    # Mac/Linux

# Kill the process
taskkill /PID <PID> /F          # Windows
kill -9 <PID>                    # Mac/Linux

# Or use different port in .env
PORT=5001
```

### Issue: "Cannot find module 'mongoose'"

**Solution:**
```bash
cd backend
npm install
```

### Issue: Backend not responding

**Solution:**
1. Check console for error messages
2. Ensure Node.js is running: `node --version`
3. Restart the server
4. Check if PORT 5000 is available
5. Clear node_modules and reinstall:
   ```bash
   rm -rf node_modules
   npm install
   ```

## 📊 Database Schema Reference

### Farmer Collection
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String (10 digits),
  password: String (hashed),
  location: String,
  agristackId: String (unique),
  primaryCrops: [String],
  profilePhoto: String (URL or base64),
  kycStatus: String (pending/verified/rejected),
  creditScore: Number (0-1000),
  language: String (en/hi/pa/ta/mr),
  emailNotifications: Boolean,
  smsNotifications: Boolean,
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Banker Collection
```javascript
{
  _id: ObjectId,
  bankName: String,
  branchName: String,
  bankCode: String (unique),
  location: String,
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String (10 digits),
  password: String (hashed),
  licenseNumber: String (unique),
  licenseVerified: Boolean,
  profilePhoto: String,
  totalApplicationsReceived: Number,
  totalApplicationsApproved: Number,
  portfolioDefaultRate: Number (0-100),
  language: String,
  isActive: Boolean,
  isVerified: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### LoanApplication Collection
```javascript
{
  _id: ObjectId,
  applicationNumber: String (unique),
  farmerId: ObjectId (ref: Farmer),
  bankerId: ObjectId (ref: Banker),
  loanAmount: Number,
  loanPurpose: String,
  tenure: Number (1-60 months),
  interestRate: Number,
  status: String (submitted/under_review/approved/rejected/disbursed/closed),
  kycStatus: String,
  creditScore: Number,
  aadharVerified: Boolean,
  agristackVerified: Boolean,
  approvalDate: Date,
  disbursementDate: Date,
  expectedClosureDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Security Considerations

### Development
- Use simple passwords
- Use local MongoDB
- CORS allows `http://localhost:5173`

### Production
1. **Change JWT_SECRET** - Use a long, random string:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Use MongoDB Atlas** - Don't expose local MongoDB to internet

3. **Enable HTTPS** - Use SSL/TLS certificates

4. **Whitelist IPs** - On MongoDB Atlas, whitelist your server IP

5. **Environment Variables** - Never commit `.env` to git

6. **Validate Inputs** - Always validate on both frontend and backend

7. **Use Secrets Manager** - Store sensitive data safely

## 🚢 Deployment Options

### Heroku (Easiest for getting started)
```bash
heroku create agro-credex-backend
heroku config:set MONGODB_URI=mongodb+srv://...
git push heroku main
```

### AWS
- EC2 for compute
- RDS or Atlas for MongoDB
- Use Elastic IP

### DigitalOcean
- Droplet for server
- Use managed MongoDB or install locally
- Simple deployment

### Docker
```dockerfile
FROM node:16
WORKDIR /app
COPY . .
RUN npm install
CMD ["npm", "start"]
```

## 📚 Additional Resources

- MongoDB Docs: https://docs.mongodb.com/
- Mongoose Docs: https://mongoosejs.com/
- Express Docs: https://expressjs.com/
- API Testing: Download Postman (https://www.postman.com)

## ✅ Checklist

- [ ] Node.js installed (v14+)
- [ ] MongoDB installed or Atlas account created
- [ ] Backend dependencies installed (`npm install` in backend folder)
- [ ] `.env` file configured with MongoDB URI
- [ ] Backend server running (`npm start` or `npm run dev`)
- [ ] Backend health check passing (visit `http://localhost:5000`)
- [ ] Frontend running (`npm run dev` in root folder)
- [ ] Can register farmer via frontend
- [ ] Can view registered farmers in MongoDB
- [ ] API integration working (check browser console)

## 🎉 Next Steps

1. **Frontend Integration**: Connect signup pages to use backend API
2. **Authentication**: Implement JWT tokens for secure endpoints
3. **File Uploads**: Integrate AWS S3 for profile photos
4. **Email Verification**: Add email confirmation on signup
5. **Advanced Features**: Credit scoring, notifications, etc.

## 📞 Support

If you encounter issues:
1. Check console logs for error messages
2. Verify all prerequisites are installed
3. Ensure MongoDB is running
4. Check `.env` configuration
5. Refer to specific error in Troubleshooting section above

Happy coding! 🚀
