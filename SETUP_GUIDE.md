# 🚀 Leave Management System - Setup Guide

This guide will walk you through setting up and running the Employee Leave & Availability Management System.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download here](https://www.postgresql.org/download/)
- **Google OAuth Credentials** - [Get from Google Cloud Console](https://console.cloud.google.com/)

## 🗄️ Step 1: Database Setup

### 1.1 Create PostgreSQL Database

Open your PostgreSQL client (pgAdmin or command line) and create a new database:

```sql
CREATE DATABASE leave_management;
```

### 1.2 Run Database Schema

Execute the schema file to create tables:

```bash
# Using psql command line
psql -U postgres -d leave_management -f database/schema.sql

# Or copy and paste the contents of database/schema.sql into pgAdmin Query Tool
```

## 🔑 Step 2: Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable **Google+ API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure OAuth consent screen
6. Create OAuth Client ID:
   - Application type: **Web application**
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000`
7. Copy your **Client ID** and **Client Secret**

## ⚙️ Step 3: Backend Configuration

### 3.1 Navigate to Backend Directory

```bash
cd "d:\Leave Planning System\backend"
```

### 3.2 Install Dependencies

```bash
npm install
```

### 3.3 Configure Environment Variables

Create a `.env` file in the backend directory:

```bash
copy .env.example .env
```

Edit the `.env` file with your actual values:

```env
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=leave_management
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
ADMIN_EMAIL=admin@company.com

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### 3.4 Start Backend Server

```bash
npm run dev
```

You should see:
```
✅ Database connected successfully
✅ Database connection verified
🚀 Server is running on port 5000
📝 Environment: development
🌐 API URL: http://localhost:5000
```

## 🎨 Step 4: Frontend Configuration

### 4.1 Open New Terminal and Navigate to Frontend

```bash
cd "d:\Leave Planning System\frontend"
```

### 4.2 Install Dependencies

```bash
npm install
```

### 4.3 Configure Environment Variables

Create a `.env` file in the frontend directory:

```bash
copy .env.example .env
```

Edit the `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id_here
```

**Important:** Use the same Google Client ID from Step 2.

### 4.4 Start Frontend Development Server

```bash
npm start
```

The application will automatically open in your browser at `http://localhost:3000`

## 🎯 Step 5: Access the Application

### Employee Login
1. Go to `http://localhost:3000`
2. Click on **Employee Login** tab
3. Click **Sign in with Google**
4. Use your Google account to sign in
5. You'll be redirected to the Employee Dashboard

### Admin Login
1. Go to `http://localhost:3000`
2. Click on **Admin Login** tab
3. Enter credentials:
   - **Username:** `admin` (or what you set in backend .env)
   - **Password:** `admin123` (or what you set in backend .env)
4. You'll be redirected to the Admin Dashboard

## 🔧 Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check database credentials in backend `.env`
- Ensure database `leave_management` exists

### Google OAuth Error
- Verify `GOOGLE_CLIENT_ID` is correct in both backend and frontend `.env`
- Check authorized origins in Google Cloud Console
- Make sure you're accessing via `http://localhost:3000` (not 127.0.0.1)

### Port Already in Use
- Backend (5000): Change `PORT` in backend `.env`
- Frontend (3000): The app will prompt you to use a different port

### Module Not Found Errors
- Delete `node_modules` folder
- Delete `package-lock.json`
- Run `npm install` again

## 📱 Quick Start Commands

### Start Both Servers (Use 2 Terminal Windows)

**Terminal 1 - Backend:**
```bash
cd "d:\Leave Planning System\backend"
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd "d:\Leave Planning System\frontend"
npm start
```

## 🎨 Features Available

### Employee Features
- ✅ Google OAuth Login
- ✅ View Dashboard with Statistics
- 📝 Add/Edit/Delete Leaves (UI in progress)
- 📅 View Leave Calendar (UI in progress)

### Admin Features
- ✅ Custom Credential Login
- ✅ View Dashboard
- 👥 View All Employees (UI in progress)
- 📊 View All Leaves (UI in progress)
- 📈 Track Employee Availability (UI in progress)

## 🔐 Default Admin Credentials

- **Username:** `admin`
- **Password:** `admin123`

**⚠️ Important:** Change these credentials in production!

## 📞 Need Help?

If you encounter any issues:
1. Check that both backend and frontend servers are running
2. Verify all environment variables are set correctly
3. Check browser console for errors (F12)
4. Check backend terminal for error messages

## 🎉 You're All Set!

Your Leave Management System is now running. Start by:
1. Logging in as an employee with Google
2. Or logging in as admin to see the management view

Happy Leave Planning! 🌴
