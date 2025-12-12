# MongoDB Backend Integration Guide

## Overview
This guide explains how to set up and run the MongoDB backend for Agro Credex platform.

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

## Installation & Setup

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the `backend` folder with the following:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/agro_credex

# Server Port
PORT=5000

# Environment
NODE_ENV=development

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here_change_in_production

# CORS Origin
CORS_ORIGIN=http://localhost:5173

# File Upload Limit
MAX_FILE_SIZE=5242880
```

### 3. Start MongoDB Locally
If you're using MongoDB locally:

```bash
# On Windows
mongod

# On Mac/Linux
brew services start mongodb-community
```

Or use MongoDB Atlas (Cloud):
- Create a cluster at https://www.mongodb.com/cloud/atlas
- Get your connection string
- Replace `MONGODB_URI` in `.env` with your Atlas connection string
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/agro_credex?retryWrites=true&w=majority
```

### 4. Start the Backend Server
```bash
cd backend
npm start          # Production
npm run dev        # Development (with auto-restart)
```

The server will run on `http://localhost:5000`

## API Endpoints

### Health Check
```
GET /health
```
Response:
```json
{
  "success": true,
  "message": "✅ Agro Credex Backend is Running",
  "timestamp": "2024-01-10T10:00:00Z",
  "environment": "development"
}
```

### Farmer Endpoints

#### Register Farmer
```
POST /api/farmers/register
Content-Type: application/json

{
  "firstName": "Rajesh",
  "lastName": "Kumar",
  "email": "rajesh@example.com",
  "phone": "9876543210",
  "password": "password123",
  "location": "Punjab",
  "agristackId": "AGRI12345",
  "primaryCrops": ["Wheat", "Rice"],
  "profilePhoto": "base64_encoded_image"
}
```

#### Login Farmer
```
POST /api/farmers/login
Content-Type: application/json

{
  "email": "rajesh@example.com",
  "password": "password123"
}
```

#### Get Farmer Profile
```
GET /api/farmers/:farmerId
```

#### Update Farmer Profile
```
PUT /api/farmers/:farmerId
Content-Type: application/json

{
  "firstName": "Rajesh",
  "phone": "9876543210",
  "language": "hi"
}
```

#### Get All Farmers
```
GET /api/farmers
```

### Banker Endpoints

#### Register Banker
```
POST /api/bankers/register
Content-Type: application/json

{
  "bankName": "State Bank of India",
  "branchName": "Delhi Branch",
  "bankCode": "SBIN0001234",
  "location": "Delhi",
  "firstName": "Arun",
  "lastName": "Singh",
  "email": "arun@sbi.com",
  "phone": "9999999999",
  "password": "password123",
  "licenseNumber": "LIC123456",
  "profilePhoto": "base64_encoded_image"
}
```

#### Login Banker
```
POST /api/bankers/login
Content-Type: application/json

{
  "email": "arun@sbi.com",
  "password": "password123"
}
```

#### Get Banker Profile
```
GET /api/bankers/:bankerId
```

#### Update Banker Profile
```
PUT /api/bankers/:bankerId
Content-Type: application/json

{
  "phone": "9999999999",
  "language": "en"
}
```

#### Get All Bankers
```
GET /api/bankers
```

### Loan Application Endpoints

#### Submit Loan Application
```
POST /api/loans
Content-Type: application/json

{
  "farmerId": "farmer_mongo_id",
  "bankerId": "banker_mongo_id",
  "loanAmount": 50000,
  "loanPurpose": "Crop Production",
  "tenure": 12
}
```

#### Get Loan Application
```
GET /api/loans/:applicationId
```

#### Get Farmer's Applications
```
GET /api/loans/farmer/:farmerId
```

#### Get Banker's Applications
```
GET /api/loans/banker/:bankerId
```

#### Update Application Status
```
PUT /api/loans/:applicationId/status
Content-Type: application/json

{
  "status": "approved",
  "approvalRemarks": "Application approved based on credit score"
}
```

Possible statuses: `submitted`, `under_review`, `approved`, `rejected`, `disbursed`, `closed`

#### Get All Applications
```
GET /api/loans
```

## Using the API from Frontend

### Example: Register Farmer
```javascript
import { registerFarmer } from './services/api';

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
      profilePhoto: formData.profilePhotoBase64
    });

    if (response.success) {
      console.log('Registration successful:', response.data);
      // Navigate to dashboard
    }
  } catch (error) {
    console.error('Registration failed:', error.message);
  }
};
```

### Example: Login Farmer
```javascript
import { loginFarmer } from './services/api';

const handleLogin = async (email, password) => {
  try {
    const response = await loginFarmer(email, password);
    if (response.success) {
      console.log('Login successful');
      // Farmer ID is stored in localStorage
      // Navigate to farmer dashboard
    }
  } catch (error) {
    console.error('Login failed:', error.message);
  }
};
```

### Example: Submit Loan Application
```javascript
import { submitLoanApplication } from './services/api';

const handleLoanSubmission = async (farmerId, bankerId, loanDetails) => {
  try {
    const response = await submitLoanApplication({
      farmerId: farmerId,
      bankerId: bankerId,
      loanAmount: 75000,
      loanPurpose: 'Crop Production',
      tenure: 12
    });

    if (response.success) {
      console.log('Application submitted:', response.data.applicationNumber);
    }
  } catch (error) {
    console.error('Submission failed:', error.message);
  }
};
```

## Database Schema

### Farmer Collection
- firstName, lastName, email, phone, password
- location, agristackId, primaryCrops
- profilePhoto, kycStatus, creditScore
- language, emailNotifications, smsNotifications
- timestamps

### Banker Collection
- bankName, branchName, bankCode, location
- firstName, lastName, email, phone, password
- licenseNumber, licenseVerified, profilePhoto
- Portfolio metrics (totalApplications, defaultRate, etc.)
- language, emailNotifications, applicationAlerts
- timestamps

### LoanApplication Collection
- applicationNumber, farmerId, bankerId
- loanAmount, loanPurpose, tenure, interestRate
- status, kycStatus, creditScore
- aadharVerified, agristackVerified
- approvalDate, disbursementDate, expectedClosureDate
- timestamps

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running (`mongod` process)
- Check if MONGODB_URI is correct
- If using Atlas, whitelist your IP address
- Check firewall settings

### CORS Errors
- Make sure `CORS_ORIGIN` in `.env` matches your frontend URL
- The frontend should be running on the URL specified in CORS_ORIGIN

### Port Already in Use
- Change PORT in `.env` to a different port
- Or kill the process using the port: `lsof -i :5000` (Mac/Linux) or `netstat -ano | findstr :5000` (Windows)

### Backend Not Running
- Check console for error messages
- Ensure all dependencies are installed: `npm install`
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

## Development vs Production

### Development
- Set `NODE_ENV=development` in `.env`
- Run with `npm run dev` for auto-restart on file changes
- Detailed error messages are logged

### Production
- Set `NODE_ENV=production` in `.env`
- Use a process manager like PM2: `pm2 start server.js`
- Set secure JWT_SECRET
- Use MongoDB Atlas instead of local MongoDB
- Update CORS_ORIGIN to your frontend domain

## Next Steps

1. **Authentication**: Implement JWT token-based authentication for secured endpoints
2. **Email Verification**: Add email verification for user signup
3. **File Upload**: Integrate AWS S3 or similar for profile photo storage
4. **Credit Scoring**: Implement the AI credit scoring engine API
5. **SMS Notifications**: Integrate Twilio for SMS alerts
6. **Logging**: Add Winston or Bunyan for better logging

## Support
For issues or questions, refer to the API documentation or check the console logs for error details.
