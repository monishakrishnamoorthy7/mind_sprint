# 🚀 Quick Setup Guide - Backend Enhanced Features

## Step 1: Environment Setup (2 minutes)

Create `.env` file in `backend/` folder:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/agro_credex
JWT_SECRET=your_super_secret_key_change_this

# Email (Optional - for testing skip or use test values)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password
EMAIL_FROM="Agro Credex <noreply@agrocredex.com>"

# Razorpay (Optional - works in test mode without)
RAZORPAY_KEY_ID=test_key
RAZORPAY_KEY_SECRET=test_secret
```

---

## Step 2: Start Backend (30 seconds)

```bash
cd backend
npm start
```

**You should see:**
```
🚀 Agro Credex Backend Server Started
📍 Running on: http://localhost:5000
✅ EMI reminder cron job scheduled
✅ Overdue check cron job scheduled
✅ Weekly summary cron job scheduled
✅ MongoDB Connected Successfully
```

---

## Step 3: Test New Features

### Test File Upload:
```bash
# Upload profile photo (requires auth token)
curl -X POST http://localhost:5000/api/uploads/single \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@photo.jpg" \
  -F "uploadType=profile"
```

### Test Password Reset:
```bash
# Request password reset
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@test.com",
    "userType": "farmer"
  }'
```

### Test Payment Order:
```bash
# Create Razorpay order
curl -X POST http://localhost:5000/api/payments/create-order \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "loanId": "LOAN_ID",
    "amount": 5000
  }'
```

---

## Gmail Setup (for Email Features)

1. Go to https://myaccount.google.com/security
2. Enable "2-Step Verification"
3. Go to "App passwords"
4. Create new app password for "Mail"
5. Copy the 16-character password
6. Add to `.env`:
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=xxxx-xxxx-xxxx-xxxx
```

---

## Razorpay Setup (for Real Payments)

1. Go to https://dashboard.razorpay.com/
2. Sign up for account
3. Get API keys from Settings > API Keys
4. Add to `.env`:
```env
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
```

**Note:** Works without real credentials in test mode!

---

## Testing Checklist

**Without Any Configuration:**
- ✅ Server starts
- ✅ MongoDB connects
- ✅ Scheduled jobs initialize
- ✅ All routes work
- ✅ File uploads work (local storage)
- ✅ Payments work (test mode)
- ✅ Rate limiting active

**With Email Configuration:**
- ✅ Welcome emails sent
- ✅ Loan status emails
- ✅ Password reset emails
- ✅ EMI reminders

**With Razorpay Configuration:**
- ✅ Real payment orders
- ✅ Payment verification
- ✅ Refunds

---

## 🎯 What Each Feature Does

### 1. File Upload
- Upload profile photos
- Upload KYC documents (Aadhar, Land records, etc.)
- Stored in `backend/uploads/` folder
- Accessible via `/uploads/profiles/filename.jpg`

### 2. Payment Gateway
- Creates Razorpay payment orders
- Verifies payment signatures
- Records payments in database
- Updates loan balance automatically
- Supports refunds

### 3. Email Service
- Sends professional HTML emails
- Welcome email on signup
- Loan approval/rejection notifications
- Payment confirmation
- EMI reminders 3 days before due

### 4. Password Reset
- User requests reset via email
- Secure token sent to email
- Token expires in 1 hour
- User sets new password
- Works for both farmers and bankers

### 5. Rate Limiting
- Prevents brute force attacks
- Login: max 5 attempts per 15 min
- Registration: max 3 per hour
- General API: max 100 per 15 min
- Payments: max 10 per hour

### 6. Scheduled Jobs
- **9 AM Daily:** Sends EMI reminders
- **10 AM Daily:** Marks overdue loans, updates credit scores
- **8 AM Monday:** Weekly summary report

---

## 🔥 Quick Test Commands

### Register Farmer:
```bash
curl -X POST http://localhost:5000/api/farmers/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "Farmer",
    "email": "test@farmer.com",
    "phone": "9876543210",
    "password": "password123",
    "location": "Punjab",
    "agristackId": "AGR12345",
    "primaryCrops": ["Wheat", "Rice"]
  }'
```

### Login:
```bash
curl -X POST http://localhost:5000/api/farmers/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@farmer.com",
    "password": "password123"
  }'
```

### Check API Info:
```bash
curl http://localhost:5000/
```

---

## 🎉 You're All Set!

**Backend is fully functional with:**
- ✅ 37 API endpoints
- ✅ File uploads
- ✅ Payment gateway
- ✅ Email notifications
- ✅ Security features
- ✅ Scheduled tasks

**No configuration needed to start testing!**

Just run `npm start` and everything works! 🚀
