# Agro Credex Deployment Guide

## Prerequisites
1. GitHub account
2. MongoDB Atlas account (free tier)
3. Render account (for backend)
4. Vercel account (for frontend)

## Step 1: Setup MongoDB Atlas (Database)

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up/Login
3. Create a new FREE cluster
4. Click "Connect" → "Connect your application"
5. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/agro_credex`)
6. Replace `<password>` with your actual password
7. Keep this connection string - you'll need it later

## Step 2: Push Code to GitHub

```bash
# If not already initialized
git init
git add .
git commit -m "Initial commit - ready for deployment"
git branch -M main
git remote add origin https://github.com/monishakrishnamoorthy7/mind_sprint.git
git push -u origin main
```

## Step 3: Deploy Backend to Render

1. Go to https://render.com
2. Sign up/Login with GitHub
3. Click "New +" → "Web Service"
4. Connect your GitHub repository: `monishakrishnamoorthy7/mind_sprint`
5. Configure:
   - **Name**: agro-credex-backend
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free
6. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `your-mongodb-atlas-connection-string`
   - `JWT_SECRET` = `your-secure-random-string-here`
   - `CORS_ORIGIN` = `*`
7. Click "Create Web Service"
8. Wait for deployment (5-10 minutes)
9. **Copy your backend URL** (e.g., `https://agro-credex-backend.onrender.com`)

## Step 4: Update Frontend API URL

1. Open `.env.production` file
2. Update `VITE_API_URL` with your Render backend URL:
   ```
   VITE_API_URL=https://agro-credex-backend.onrender.com/api
   ```
3. Commit and push:
   ```bash
   git add .env.production
   git commit -m "Update production API URL"
   git push
   ```

## Step 5: Deploy Frontend to Vercel

1. Go to https://vercel.com
2. Sign up/Login with GitHub
3. Click "Add New Project"
4. Import your repository: `monishakrishnamoorthy7/mind_sprint`
5. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave as root)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Add Environment Variable:
   - `VITE_API_URL` = `https://your-render-backend-url.onrender.com/api`
7. Click "Deploy"
8. Wait for deployment (2-3 minutes)
9. Your app will be live at: `https://your-project.vercel.app`

## Step 6: Test Your Deployment

1. Visit your Vercel URL
2. Try to register as a farmer/banker
3. Test login
4. Submit a loan application
5. Check if chatbot works
6. Test voice input feature

## Important Notes

### Free Tier Limitations
- **Render Free**: Backend sleeps after 15 minutes of inactivity (takes ~30 seconds to wake up on first request)
- **MongoDB Atlas Free**: 512MB storage limit
- **Vercel Free**: Unlimited bandwidth and deployments

### Security Considerations
1. Never commit `.env` files to GitHub
2. Use strong JWT_SECRET (generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
3. Update CORS_ORIGIN to your Vercel domain in production:
   - Change from `*` to `https://your-project.vercel.app`

### Troubleshooting

**Backend not responding:**
- Check Render logs for errors
- Verify MongoDB connection string is correct
- Make sure all environment variables are set

**Frontend can't connect to backend:**
- Check if VITE_API_URL is correct
- Verify backend is running (visit backend URL in browser)
- Check browser console for CORS errors

**Database connection fails:**
- Verify MongoDB Atlas connection string
- Check if your IP is whitelisted in MongoDB Atlas (allow 0.0.0.0/0 for all IPs)
- Ensure database user has read/write permissions

### Update Your Deployment

**To update backend:**
```bash
git add backend/
git commit -m "Update backend"
git push
```
Render will automatically redeploy.

**To update frontend:**
```bash
git add src/
git commit -m "Update frontend"
git push
```
Vercel will automatically redeploy.

## Alternative Deployment Options

### Railway (Backend Alternative)
- Similar to Render
- Better free tier (500 hours/month)
- https://railway.app

### Netlify (Frontend Alternative)
- Similar to Vercel
- Great for static sites
- https://netlify.com

### DigitalOcean App Platform
- $5/month for both frontend + backend
- Better performance than free tiers
- https://www.digitalocean.com/products/app-platform

## Post-Deployment Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Backend deployed on Render
- [ ] Frontend deployed on Vercel
- [ ] Environment variables configured
- [ ] At least one banker account created
- [ ] Test loan application flow
- [ ] Test multilingual chatbot
- [ ] Test voice input feature
- [ ] Share your live URL!

## Your Live URLs

**Frontend**: `https://your-project.vercel.app`
**Backend**: `https://agro-credex-backend.onrender.com`
**Database**: MongoDB Atlas

---

🎉 **Congratulations! Your Agro Credex application is now live!**
