# 🚀 How to Start the Leave Management System

## 📋 Pre-Start Checklist

### ✅ Step 1: Install Prerequisites

1. **Node.js** (v16 or higher)
   - Check: Open Command Prompt and run `node --version`
   - If not installed: Download from https://nodejs.org/

2. **PostgreSQL** (v12 or higher)
   - Check: Run `psql --version`
   - If not installed: Download from https://www.postgresql.org/download/

3. **Google OAuth Client ID**
   - Go to: https://console.cloud.google.com/
   - Create a project → Enable Google+ API → Create OAuth 2.0 Client ID
   - Save your Client ID and Client Secret

---

## 🗄️ Step 2: Setup Database (ONE-TIME SETUP)

### Option A: Using pgAdmin (GUI)
1. Open pgAdmin
2. Right-click on "Databases" → Create → Database
3. Name: `leave_management`
4. Click "Save"
5. Right-click on `leave_management` → Query Tool
6. Open file: `d:\Leave Planning System\database\schema.sql`
7. Click "Execute" (F5)

### Option B: Using Command Line
```cmd
cd "d:\Leave Planning System"
psql -U postgres
CREATE DATABASE leave_management;
\c leave_management
\i database/schema.sql
\q
```

---

## ⚙️ Step 3: Configure Backend

### 3.1 Create Backend .env File

1. Navigate to: `d:\Leave Planning System\backend`
2. Copy `.env.example` to `.env`
3. Edit `.env` file with your details:

```env
PORT=5000
NODE_ENV=development

# Your PostgreSQL credentials
DB_HOST=localhost
DB_PORT=5432
DB_NAME=leave_management
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD

# Generate a random secret key
JWT_SECRET=my_super_secret_key_12345
JWT_EXPIRES_IN=7d

# Your Google OAuth credentials
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET

# Admin login credentials (you can change these)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
ADMIN_EMAIL=admin@company.com

FRONTEND_URL=http://localhost:3000
```

### 3.2 Install Backend Dependencies

Open Command Prompt:
```cmd
cd "d:\Leave Planning System\backend"
npm install
```

Wait for installation to complete...

---

## 🎨 Step 4: Configure Frontend

### 4.1 Create Frontend .env File

1. Navigate to: `d:\Leave Planning System\frontend`
2. Copy `.env.example` to `.env`
3. Edit `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
```

**⚠️ Important:** Use the SAME Google Client ID from backend!

### 4.2 Install Frontend Dependencies

Open Command Prompt:
```cmd
cd "d:\Leave Planning System\frontend"
npm install
```

Wait for installation to complete...

---

## 🎯 Step 5: START THE APPLICATION

### Method 1: Using Batch Scripts (EASIEST)

#### Terminal 1 - Start Backend
1. Navigate to: `d:\Leave Planning System\backend`
2. Double-click `start.bat`
3. Wait for message: "✅ Server is running on port 5000"

#### Terminal 2 - Start Frontend
1. Navigate to: `d:\Leave Planning System\frontend`
2. Double-click `start.bat`
3. Browser will open automatically at http://localhost:3000

### Method 2: Using Command Prompt

#### Terminal 1 - Backend
```cmd
cd "d:\Leave Planning System\backend"
npm run dev
```

#### Terminal 2 - Frontend (Open NEW terminal)
```cmd
cd "d:\Leave Planning System\frontend"
npm start
```

---

## 🔐 Step 6: Login to the Application

### Employee Login (Google OAuth)
1. Go to: http://localhost:3000
2. Click **"Employee Login"** tab
3. Click **"Sign in with Google"** button
4. Choose your Google account
5. You'll see the Employee Dashboard ✅

### Admin Login (Custom Credentials)
1. Go to: http://localhost:3000
2. Click **"Admin Login"** tab
3. Enter:
   - Username: `admin`
   - Password: `admin123`
4. Click "Sign In as Admin"
5. You'll see the Admin Dashboard ✅

---

## 🎉 Success Indicators

### Backend Running Successfully:
```
✅ Database connected successfully
✅ Database connection verified
🚀 Server is running on port 5000
📝 Environment: development
🌐 API URL: http://localhost:5000
```

### Frontend Running Successfully:
```
Compiled successfully!

You can now view leave-management-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

---

## ❌ Common Issues & Solutions

### Issue 1: "Port 5000 is already in use"
**Solution:** 
- Change `PORT=5001` in backend `.env`
- Update `REACT_APP_API_URL=http://localhost:5001` in frontend `.env`

### Issue 2: "Database connection failed"
**Solution:**
- Check PostgreSQL is running
- Verify credentials in backend `.env`
- Ensure database `leave_management` exists

### Issue 3: "Google OAuth error"
**Solution:**
- Verify Google Client ID is correct in both `.env` files
- Check authorized origins in Google Cloud Console include `http://localhost:3000`
- Don't use `127.0.0.1`, use `localhost`

### Issue 4: "Module not found" errors
**Solution:**
```cmd
# In backend or frontend directory
rmdir /s /q node_modules
del package-lock.json
npm install
```

### Issue 5: Backend starts but shows database errors
**Solution:**
- Make sure you ran the `schema.sql` file
- Check database name is exactly `leave_management`
- Verify PostgreSQL user has proper permissions

---

## 🔄 Daily Startup (After Initial Setup)

Once everything is configured, you only need to:

1. **Start Backend:**
   - Double-click `backend\start.bat` OR
   - Run `npm run dev` in backend folder

2. **Start Frontend:**
   - Double-click `frontend\start.bat` OR
   - Run `npm start` in frontend folder

3. **Open Browser:**
   - Go to http://localhost:3000

---

## 🛑 How to Stop the Application

- Press `Ctrl + C` in each terminal window
- Or simply close the terminal windows

---

## 📞 Need More Help?

- **Detailed Setup:** See `SETUP_GUIDE.md`
- **Quick Reference:** See `QUICK_START.md`
- **Project Overview:** See `README.md`

---

## 🎊 You're Ready!

Your Leave Management System should now be running!

**Next Steps:**
1. Login as employee to test Google OAuth
2. Login as admin to see management features
3. Explore the dashboard and features

Happy Leave Planning! 🌴✨
