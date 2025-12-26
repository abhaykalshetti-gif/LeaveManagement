@echo off
echo ========================================
echo   Leave Management System - Frontend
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
    echo ⚠️  IMPORTANT: Please edit frontend\.env file with your Google Client ID!
    echo.
    pause
)

echo Starting frontend server...
echo.
call npm start
