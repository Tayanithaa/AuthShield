# 🛡️ AuthShield — Security Log Generation Platform

A full-stack **Next.js (App Router)** authentication web application designed as a security log generation platform for multi-agent cybersecurity systems. Every user action produces a structured security log stored in MongoDB Atlas.

---

## Features

| Feature | Description |
|---|---|
| **User Registration** | Email + password with bcrypt hashing (12 rounds) |
| **User Login** | JWT-based auth stored in HTTP-only cookies |
| **Protected Dashboard** | Requires valid JWT; displays security logs |
| **Admin Panel** | Role-based access — admin-only route |
| **Logout** | Clears auth cookie and logs the event |
| **Password Reset** | Simulated flow with event logging |
| **Brute-Force Detection** | 3+ failed logins in 5 min → `BRUTE_FORCE_ATTEMPT` alert |
| **Security Logging** | Every action writes a structured log to MongoDB |

---

## Log Schema

Every security event is stored with this structure:

```json
{
  "timestamp": "2026-02-26T12:00:00.000Z",
  "user": "user@example.com",
  "ip": "203.0.113.42",
  "event_type": "LOGIN_SUCCESS",
  "status": "SUCCESS",
  "raw_message": "User logged in: user@example.com"
}
```

### Event Types

| Event Type | Trigger |
|---|---|
| `REGISTER_SUCCESS` | Successful registration |
| `REGISTER_FAILED` | Failed registration (duplicate email, validation) |
| `LOGIN_SUCCESS` | Successful login |
| `LOGIN_FAILED` | Wrong credentials |
| `BRUTE_FORCE_ATTEMPT` | 3+ failed logins within 5 minutes |
| `LOGOUT` | User logs out |
| `PASSWORD_RESET` | Password reset requested |
| `ACCESS_DENIED` | Non-admin tries to access `/admin` |
| `ADMIN_ACCESS` | Admin accesses admin panel |
| `INVALID_TOKEN` | Expired or tampered JWT |

---

## Folder Structure

```
authshield/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/route.ts        # GET — admin-only endpoint
│   │   │   ├── dashboard/route.ts     # GET — protected user data
│   │   │   ├── login/route.ts         # POST — authenticate user
│   │   │   ├── logout/route.ts        # POST — clear session
│   │   │   ├── logs/route.ts          # GET — fetch security logs
│   │   │   ├── register/route.ts      # POST — create account
│   │   │   └── reset-password/route.ts# POST — simulate reset
│   │   ├── admin/page.tsx             # Admin panel UI
│   │   ├── dashboard/page.tsx         # User dashboard UI
│   │   ├── login/page.tsx             # Login form
│   │   ├── register/page.tsx          # Registration form
│   │   ├── reset-password/page.tsx    # Password reset form
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Landing page
│   │   └── globals.css                # Global styles
│   ├── lib/
│   │   ├── auth.ts                    # Password hashing + JWT helpers
│   │   ├── bruteForce.ts              # Brute-force detection logic
│   │   ├── getIp.ts                   # IP extraction utility
│   │   ├── logEvent.ts                # Reusable log writer
│   │   └── mongodb.ts                 # MongoDB connection singleton
│   ├── models/
│   │   ├── Log.ts                     # Mongoose Log schema
│   │   └── User.ts                    # Mongoose User schema
│   └── middleware.ts                  # Edge middleware (JWT + role guard)
├── .env.example                       # Template for environment variables
├── .env.local                         # Local env vars (not committed)
├── vercel.json                        # Vercel deployment config
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+
- **MongoDB Atlas** cluster (free tier works)
- **npm**

### 1. Clone and Install

```bash
cd authshield
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```env
# MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/authshield?retryWrites=true&w=majority

# JWT secret (min 32 characters, random)
JWT_SECRET=change-this-to-a-strong-random-secret-at-least-32-chars

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Create an Admin User

Register a normal user via the UI, then promote them in MongoDB:

```js
// In MongoDB Atlas Data Explorer or mongosh:
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

Or pass `role: "admin"` in the registration JSON body via curl:

```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin123!","role":"admin"}'
```

---

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/api/register` | Public | Register a new user |
| `POST` | `/api/login` | Public | Login and receive JWT cookie |
| `POST` | `/api/logout` | Any | Clear JWT cookie |
| `GET` | `/api/dashboard` | JWT | Get authenticated user info |
| `GET` | `/api/admin` | Admin | Admin-only endpoint |
| `GET` | `/api/logs` | JWT | Fetch security logs (query: `limit`, `event_type`) |
| `POST` | `/api/reset-password` | Public | Simulate password reset |

---

## Security Features

- **bcrypt** hashing (12 salt rounds)
- **JWT** with 1-hour expiry in HTTP-only, Secure, SameSite cookies
- **Edge Middleware** protects `/dashboard` and `/admin` routes
- **Brute-force detection** — 3 failed logins in 5 minutes triggers alert
- **Role-based access** — non-admin users get `ACCESS_DENIED` on `/admin`
- **IP capture** via `x-forwarded-for` header with fallback chain

---

## Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — AuthShield"
git remote add origin https://github.com/<your-user>/authshield.git
git push -u origin main
```

### 2. Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Vercel auto-detects Next.js — no build config changes needed

### 3. Set Environment Variables

In the Vercel dashboard, go to **Settings → Environment Variables** and add:

| Variable | Value |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A strong random secret (32+ chars) |
| `NEXT_PUBLIC_APP_URL` | Your Vercel URL (e.g. `https://authshield.vercel.app`) |

### 4. MongoDB Atlas Network Access

Whitelist `0.0.0.0/0` in MongoDB Atlas → **Network Access** so Vercel serverless functions can connect.

### 5. Deploy

Click **Deploy**. Vercel builds and deploys automatically on every push.

---

## Tech Stack

- **Next.js 16** (App Router, Turbopack)
- **TypeScript**
- **Tailwind CSS v4**
- **MongoDB Atlas** + **Mongoose**
- **bcryptjs** — password hashing
- **jsonwebtoken** — JWT signing/verification (API routes)
- **jose** — JWT verification (Edge Middleware)
- **Vercel** — deployment platform
