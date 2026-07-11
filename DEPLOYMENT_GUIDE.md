# Deployment Guide

## Frontend → Vercel | Backend → Render

---

## Backend Deployment (Render)

### 1. Push backend to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/studyai-backend.git
git push -u origin main
```

### 2. Create Render Web Service
1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repository
3. Configure:
   - **Name:** `studyai-backend`
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn wsgi:app --workers 2 --timeout 120`

### 3. Set Environment Variables on Render
```
GROQ_API_KEY=gsk_your_groq_key
GROQ_MODEL=llama-3.3-70b-versatile
FLASK_SECRET_KEY=your-production-secret-key
USE_LOCAL_STORAGE=false
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-key-id
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n
FIREBASE_CLIENT_EMAIL=your@service-account.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

> **Note:** If using local storage on Render, set `USE_LOCAL_STORAGE=true` (data resets on redeploy).

### 4. Deploy
Click **Create Web Service**. Render will build and deploy automatically.

Your backend URL: `https://studyai-backend.onrender.com`

---

## Frontend Deployment (Vercel)

### 1. Install Vercel CLI (optional)
```bash
npm install -g vercel
```

### 2. Configure environment variables
Create a `.env.production` file (do NOT commit this):
```env
REACT_APP_API_URL=https://studyai-backend.onrender.com
REACT_APP_USE_LOCAL_AUTH=false
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
```

### 3. Deploy via Vercel Dashboard
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Set **Root Directory** to `frontend`
4. Add all environment variables from above
5. Click **Deploy**

### 4. Deploy via CLI
```bash
cd frontend
vercel --prod
```

### 5. Update CORS on Backend
After getting your Vercel URL, update Render environment variable:
```
ALLOWED_ORIGINS=https://your-app.vercel.app
```

---

## Vercel Configuration

Create `frontend/vercel.json` for SPA routing:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## Production Checklist

- [ ] `FLASK_SECRET_KEY` is a strong random string
- [ ] `GROQ_API_KEY` is set on Render
- [ ] Firebase credentials are configured (or `USE_LOCAL_STORAGE=true`)
- [ ] `ALLOWED_ORIGINS` includes your Vercel domain
- [ ] `REACT_APP_API_URL` points to your Render backend
- [ ] HTTPS is enabled on both services (automatic on Vercel/Render)
