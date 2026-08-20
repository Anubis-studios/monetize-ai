# 🚀 Deployment Guide — MonetizeAI

## Option 1: Render + Vercel (RECOMMENDED — Easiest)

### Step 1: Deploy Backend to Render (Free)
1. Go to [render.com](https://render.com) and sign up (free)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repo or upload this ZIP
4. Configure:
   - **Name:** `monetizeai-backend`
   - **Environment:** `Docker`
   - **Dockerfile Path:** `./backend/Dockerfile`
   - **Plan:** Free
5. Click **"Create Web Service"**
6. Wait for deployment (2-3 minutes)
7. Copy your backend URL: `https://monetizeai-backend.onrender.com`

### Step 2: Deploy Frontend to Vercel (Free)
1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click **"Add New Project"**
3. Import your GitHub repo or upload this ZIP
4. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Add Environment Variables:
   - `VITE_API_URL` = `https://monetizeai-backend.onrender.com`
   - `VITE_WS_URL` = `wss://monetizeai-backend.onrender.com/ws`
6. Click **"Deploy"**
7. Your site will be live in ~1 minute

### Step 3: Update CORS
In `backend/main.py`, update the CORS origins:
```python
allow_origins=[
    "https://your-frontend.vercel.app",
    "https://your-frontend-git-main.vercel.app"
]
```

---

## Option 2: Railway + Netlify

### Backend on Railway
1. Go to [railway.app](https://railway.app) → Sign up
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your repo
4. Railway auto-detects the Dockerfile
5. Deploy and copy the URL

### Frontend on Netlify
1. Go to [netlify.com](https://netlify.com) → Sign up
2. Drag & drop the `frontend/dist` folder (after building)
3. Or connect GitHub repo with `netlify.toml` config
4. Add environment variables in Site Settings

---

## Option 3: Fly.io (Free $5/mo credit)

### Backend
```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Launch
fly launch --dockerfile backend/Dockerfile

# Deploy
fly deploy
```

### Frontend
Deploy to Vercel/Netlify as above, pointing to Fly.io backend URL.

---

## 📱 PWA Install on Phone

After deploying:
1. Open your Vercel/Netlify URL on your phone
2. **iOS Safari:** Tap Share → "Add to Home Screen"
3. **Android Chrome:** Tap Menu → "Add to Home Screen"
4. The app installs with:
   - Full-screen mode (no browser chrome)
   - Offline support
   - Push notification capability
   - Native app feel

---

## 🔐 Environment Variables Summary

| Variable | Value | Where |
|----------|-------|-------|
| `VITE_API_URL` | Backend URL | Vercel/Netlify |
| `VITE_WS_URL` | Backend WS URL | Vercel/Netlify |
| `PYTHONUNBUFFERED` | `1` | Render/Railway |
| `PORT` | `8000` | Render |

---

## 💰 Total Cost: $0/month

All services used have generous free tiers:
- **Render:** Free web service (sleeps after 15min idle)
- **Vercel:** Free hobby plan (unlimited deployments)
- **Netlify:** Free starter plan (100GB bandwidth)
- **Railway:** $5 free credit/month
- **Fly.io:** $5 free credit/month
