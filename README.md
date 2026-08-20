# 🤖 MonetizeAI — The Ultimate Self-Learning Agent

> **Self-Aware. Self-Learning. Zero-Cost. Profit-First.**

A fully autonomous AI agent that learns from experience, manages multiple businesses, generates any content, and earns real money — all with **zero deployment costs**.

---

## ✨ What It Does

| Feature | Description |
|---------|-------------|
| 🧠 **Self-Learning** | Progresses from Novice to God Mode through experience |
| 🎯 **Self-Awareness** | Monitors performance, provides insights & suggestions |
| 💼 **Multi-Business** | Creates and manages multiple revenue streams |
| 🎨 **Generate Anything** | Websites, apps, content, art, music, code, business plans |
| 💾 **Integrated Memory** | Short-term + long-term + episodic with semantic recall |
| 📱 **Mobile PWA** | Install on any phone. Works offline. Native app feel. |
| 💰 **Zero-Cost** | Runs on free tiers. Every dollar earned is pure profit. |

---

## 🚀 Quick Start

### Local Development
```bash
# Clone and start
git clone <repo-url>
cd monetize-ai-fullstack

# Option 1: Docker (one command)
docker-compose up --build

# Option 2: Manual
# Terminal 1: Backend
cd backend && pip install -r requirements.txt && uvicorn main:app --reload

# Terminal 2: Frontend
cd frontend && npm install && npm run dev
```

Access:
- **Landing Page:** http://localhost:3000
- **Agent App:** http://localhost:3000/app
- **API:** http://localhost:8000/api
- **API Docs:** http://localhost:8000/docs

---

## 🌍 Deploy to Production (Free)

### Option 1: Render (Recommended)
1. Go to [render.com](https://render.com) → Sign up
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repo or upload ZIP
4. Set:
   - **Name:** `monetizeai`
   - **Environment:** `Docker`
   - **Dockerfile Path:** `./Dockerfile`
   - **Plan:** Free
5. Click **"Create Web Service"**
6. Your app is live at `https://monetizeai.onrender.com`

### Option 2: Fly.io
```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh
fly auth login
fly launch --dockerfile Dockerfile
fly deploy
```

### Option 3: Railway
1. Go to [railway.app](https://railway.app)
2. New Project → Deploy from GitHub
3. Auto-detects Dockerfile
4. Deploy and get your URL

---

## 📱 Install on Your Phone

1. Open your deployed URL on your phone
2. **iOS Safari:** Tap Share → "Add to Home Screen"
3. **Android Chrome:** Tap Menu → "Install App"
4. The PWA installs with offline support and native feel

---

## 🏗️ Architecture

```
monetize-ai-fullstack/
├── backend/
│   ├── agent/core/agent.py      # UltimateAgent (self-learning engine)
│   ├── main.py                   # FastAPI (API + static files)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx   # Marketing site (/)
│   │   │   ├── Dashboard.tsx     # Agent dashboard (/app)
│   │   │   ├── Businesses.tsx    # Business management
│   │   │   ├── Skills.tsx        # Skill tree
│   │   │   ├── Memory.tsx        # Memory bank
│   │   │   ├── Chat.tsx          # AI chat
│   │   │   ├── Create.tsx        # Content generation
│   │   │   └── Settings.tsx      # Agent settings
│   │   ├── components/Layout.tsx # Mobile nav + status bar
│   │   ├── store/agentStore.ts   # Zustand state
│   │   ├── App.tsx               # Router (landing + app)
│   │   └── AgentApp.tsx          # Agent dashboard router
│   ├── package.json
│   └── vite.config.ts            # PWA config
├── Dockerfile                    # Unified build (backend + frontend)
├── docker-compose.yml
└── README.md
```

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/status` | GET | Full agent status |
| `/api/business/create` | POST | Create new business |
| `/api/businesses` | GET | List all businesses |
| `/api/task/execute` | POST | Execute business task |
| `/api/content/generate` | POST | Generate any content |
| `/api/memory/recall` | GET | Search memories |
| `/api/skills` | GET | List all skills |
| `/api/insights` | GET | Get AI insights |
| `/api/chat` | POST | Chat with agent |
| `/api/agent/start` | POST | Start agent loop |
| `/api/agent/stop` | POST | Stop agent loop |
| `/ws` | WebSocket | Real-time updates |

---

## 🎮 Skill System

| Level | XP Required | Status |
|-------|-------------|--------|
| 🥉 Novice | 0 | Basic tasks |
| 🥈 Apprentice | 100 | Improved quality |
| 🥇 Adept | 500 | Advanced automation |
| 💎 Expert | 2,000 | Complex strategies |
| 🏆 Master | 10,000 | Full automation |
| 👑 Legend | 50,000 | Self-optimizing |
| 🔱 God | 250,000 | Transcendent |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python, FastAPI, WebSockets |
| Frontend | React 18, TypeScript, Vite, PWA |
| State | Zustand, TanStack Query |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Container | Docker |

---

## 📜 License

MIT — Build, earn, and evolve. 🚀
