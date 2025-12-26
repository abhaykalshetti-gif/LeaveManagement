# ⚡ Quick Start Guide

## Prerequisites Check
- [ ] Node.js installed (v16+)
- [ ] PostgreSQL installed and running
- [ ] Google OAuth Client ID obtained

## 1️⃣ Database Setup (One-time)

```bash
# Create database
createdb leave_management

# Run schema
cd "d:\Leave Planning System"
psql -U postgres -d leave_management -f database/schema.sql
```

## 2️⃣ Backend Setup

```bash
# Navigate to backend
cd "d:\Leave Planning System\backend"

# Install dependencies (first time only)
npm install

# Create .env file and configure it
copy .env.example .env
# Edit .env with your database credentials and Google OAuth details

# Start backend server
npm run dev
```

**Backend should be running on:** http://localhost:5000

## 3️⃣ Frontend Setup (New Terminal)

```bash
# Navigate to frontend
cd "d:\Leave Planning System\frontend"

# Install dependencies (first time only)
npm install

# Create .env file and configure it
copy .env.example .env
# Edit .env with your Google Client ID

# Start frontend server
npm start
```

**Frontend should open automatically at:** http://localhost:3000

## 4️⃣ Login

### Employee Login:
- Click "Employee Login" tab
- Sign in with Google

### Admin Login:
- Click "Admin Login" tab
- Username: `admin`
- Password: `admin123`

## 🎯 That's It!

You're now running the Leave Management System!

---

**Need detailed instructions?** See [SETUP_GUIDE.md](./SETUP_GUIDE.md)
