# 🌸 FlowCare — Complete Setup Guide

> Gamified Period & Wellness Tracker
> Bharat Academix CodeQuest Hackathon 2026
> Team: P. Abhinay Srinivas | L. Nithusha | S. Bhavya Sree

---

## ⚡ Quick Start (3 Steps)

### Step 1 — Install
```bash
npm install
```

### Step 2 — Setup .env
Create a file called `.env` in the root folder:
```
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=flowcare2026supersecret
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
```

### Step 3 — Run
```bash
node server.js
```
Open: http://localhost:3000

---

## 🗄️ Database Setup (MongoDB Atlas — Free)

1. Go to https://cloud.mongodb.com → Sign up free
2. Create a **free cluster** (M0 Sandbox)
3. Go to **Database Access** → Add user with password
4. Go to **Network Access** → Add IP: `0.0.0.0/0`
5. Go to **Connect** → Drivers → Copy connection string
6. Replace `<password>` with your password
7. Paste into `.env` as `MONGODB_URI`

### Seed Demo Data (Optional but Recommended for Demo!)
```bash
node database/seed.js
```
This creates 2 demo accounts with full data:
- **demo@flowcare.com** / demo1234 (General, Level 3)
- **pcos@flowcare.com** / demo1234 (PCOS, Delayed Period)

---

## 🤖 Gemini API Setup (Free)

1. Go to https://aistudio.google.com/app/apikey
2. Click **Create API Key**
3. Copy and paste into `.env` as `GEMINI_API_KEY`

---

## 📁 Project Structure

```
flowcare/
├── server.js                  # Main Express server
├── package.json               # Dependencies & scripts
├── .env                       # Your config (create this!)
├── .env.example               # Template
│
├── database/
│   └── seed.js                # Demo data seeder
│
├── backend/
│   ├── middleware/
│   │   └── auth.js            # JWT authentication
│   ├── models/
│   │   ├── User.js            # User + avatar + gamification
│   │   ├── Cycle.js           # Period cycle data
│   │   ├── Symptom.js         # Daily symptoms
│   │   └── Mood.js            # Mood journal
│   └── routes/
│       ├── auth.js            # Register / Login / Me
│       ├── cycle.js           # Log period, predictions, phase
│       ├── symptoms.js        # Log symptoms, patterns
│       ├── gamification.js    # Streaks, badges, XP, avatar
│       ├── chatbot.js         # Flora AI + Vent Mode
│       ├── diet.js            # Indian diet + exercise plans
│       └── mood.js            # Mood log + wellness tips
│
└── frontend/
    ├── index.html             # Landing + Login/Register
    ├── css/main.css           # Complete stylesheet
    ├── js/app.js              # Shared utilities + avatar
    └── pages/
        ├── dashboard.html     # Hub: avatar, score, streaks, habits
        ├── tracker.html       # Cycle log + symptom sliders
        ├── diet.html          # Indian meal plans + yoga routines
        ├── chatbot.html       # Flora AI chat + Vent Mode
        ├── gamification.html  # Badges, levels, avatar moods
        ├── mood.html          # Mood journal + chart
        ├── delayed.html       # Delayed period support
        └── insights.html      # Pattern intelligence + tips
```

---

## 🎮 Features

| Feature | Status |
|---|---|
| Register / Login with condition selection | ✅ |
| Period & cycle tracking + predictions | ✅ |
| Symptom logging (severity sliders) | ✅ |
| Indian-context diet plans (4 phases) | ✅ |
| Phase-specific yoga & exercise routines | ✅ |
| Flora AI Chatbot (Gemini API) | ✅ |
| Vent Mode — just be heard, no advice | ✅ |
| Duolingo-style streaks & XP | ✅ |
| 2D Flora avatar (changes with health score) | ✅ |
| Badge collection system | ✅ |
| Level progression system | ✅ |
| Mood journal + wellness tips | ✅ |
| Delayed period support + breathing | ✅ |
| Symptom pattern intelligence | ✅ |
| Condition-specific insights (PCOS, etc.) | ✅ |
| Period Health Score (0-100) | ✅ |

---

## 🔑 API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user

### Cycle
- `POST /api/cycle/log` — Log period
- `GET /api/cycle/phase` — Current phase + day
- `GET /api/cycle/predict` — Next 3 predictions
- `GET /api/cycle/history` — Past cycles

### Symptoms
- `POST /api/symptoms/log` — Log today's symptoms
- `GET /api/symptoms/history` — Past 30 days
- `GET /api/symptoms/patterns` — AI pattern insights

### Gamification
- `POST /api/gamification/complete` — Mark habit done
- `GET /api/gamification/status` — Streaks, badges, XP

### Chatbot
- `POST /api/chatbot/message` — Send message to Flora

### Diet
- `GET /api/diet/plan?phase=&condition=` — Meal plan
- `GET /api/diet/exercise?phase=&condition=` — Exercises

### Mood
- `POST /api/mood/log` — Log mood + journal
- `GET /api/mood/history` — Past 30 moods

---

## 👥 Team
- **Leader:** P. Abhinay Srinivas
- **Members:** L. Nithusha | S. Bhavya Sree

**Bharat Academix CodeQuest Hackathon 2026**
