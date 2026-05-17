# 🩺 SkinScan AI

> AI-powered skin condition analysis using Grok Vision API — a full-stack MERN application with JWT authentication, glassmorphism UI, and real-time dermatology insights.

---

## 🖥️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| AI | Grok Vision API (grok-2-vision-1212) |
| HTTP Client | Axios |

---

## 📁 Project Structure

```
bio projet/
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/        # Navbar, ScanCard, ResultPanel, etc.
│   │   ├── context/           # AuthContext
│   │   ├── pages/             # Login, Register, Dashboard, ScanPage
│   │   ├── services/          # Axios API instance
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── server/                    # Express backend
    ├── config/db.js           # MongoDB connection
    ├── controllers/           # authController, scanController
    ├── middleware/            # auth (JWT), upload (Multer)
    ├── models/                # User, Scan schemas
    ├── routes/                # auth, scan routes
    ├── index.js               # Express entry point
    ├── .env.example
    └── package.json
```

---

## ⚙️ Setup Instructions

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally OR a MongoDB Atlas connection string
- **Grok API Key** from [https://x.ai](https://x.ai)

---

### 1. Clone / Navigate to Project

```bash
cd "d:\bio projet"
```

---

### 2. Backend Setup

```bash
cd server
npm install
```

Copy the example env file and fill in your values:

```bash
copy .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/skinscan
JWT_SECRET=your_super_secret_key_here
XAI_API_KEY=xai-your-key-here
```

Start the backend dev server:

```bash
npm run dev
```

✅ Server runs at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../client
npm install
npm run dev
```

✅ App runs at: `http://localhost:5173`

---

## 🔌 API Reference

### Auth Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login + receive JWT | Public |

### Scan Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/scan/analyze` | Upload image + get AI analysis | 🔒 JWT |
| GET | `/api/scan/history` | Get scan history (search/filter) | 🔒 JWT |
| DELETE | `/api/scan/:id` | Delete a scan by ID | 🔒 JWT |

---

## 🧠 AI Analysis

Images are sent to the **Grok Vision API** using model `grok-2-vision-1212`.

The AI returns a structured JSON response:

```json
{
  "condition": "Eczema",
  "severity": "moderate",
  "cause": "Eczema is caused by a combination of genetic and environmental factors...",
  "remedy": "Apply fragrance-free moisturizer regularly. Use prescribed topical steroids...",
  "doctorRecommended": true
}
```

---

## 🔒 Security Features

- Passwords hashed with **bcrypt** (10 salt rounds)
- JWT tokens signed with a secret key (7-day expiry)
- API keys stored server-side only in `.env`
- Multer validates MIME type + enforces 5MB file size limit
- Protected routes reject requests without valid Bearer token
- User ownership verified before deleting scans

---

## 🎨 Design Features

- 🌑 Dark navy background (`#0a0f1e`)
- 💎 Glassmorphism cards with backdrop blur
- 🟢🟡🔴 Color-coded severity badges
- ✨ Smooth entrance animations (`fadeIn`, `slideUp`)
- 📱 Fully mobile-responsive layout
- 🔍 Real-time debounced search
- 📷 Camera capture support on mobile

---

## 🛠 Development Notes

- Vite proxies `/api/*` → `http://localhost:5000` in dev
- Images stored as base64 in MongoDB (no file system needed)
- Grok API responses are parsed defensively (falls back gracefully)
- All async operations use `async/await` with proper error handling
