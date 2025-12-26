@echo off
echo ========================================
echo   Leave Management System - Backend
echo ========================================
echo.

cd /d "%~dp0"

echo Checking if node_modules exists...
if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Checking if .env file exists...
if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo ⚠️  IMPORTANT: Please edit backend\.env file with your configuration!
    echo    - Database credentials
    echo    - Google OAuth credentials
    echo    - Admin credentials
    echo.
    pause
)

echo Starting backend server...
echo.
call npm run dev
