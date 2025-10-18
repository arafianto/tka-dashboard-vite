@echo off
REM TKA Dashboard - Automated Setup Script for Windows
REM This script sets up both backend and frontend for development

echo ==========================================
echo   TKA Dashboard - Automated Setup
echo ==========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python 3 is not installed
    echo Please install Python 3.8 or higher
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed
    echo Please install Node.js 18 or higher
    pause
    exit /b 1
)

echo [OK] Python and Node.js found
echo.

REM Setup Backend
echo ==========================================
echo   Setting up Backend (Django)
echo ==========================================
echo.

cd backend

REM Create virtual environment if it doesn't exist
if not exist venv (
    echo Creating Python virtual environment...
    python -m venv venv
) else (
    echo Virtual environment already exists
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing Python dependencies...
python -m pip install --upgrade pip setuptools wheel >nul 2>&1
pip install -r requirements.txt

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating .env file...
    copy .env.example .env
    echo [OK] .env file created
)

REM Run migrations
echo Running database migrations...
python manage.py makemigrations
python manage.py migrate

REM Seed sample data
echo Seeding sample data...
python manage.py seed_data

echo.
echo [OK] Backend setup complete!
echo.
echo Backend credentials:
echo   Admin: admin / admin123
echo   Client 1: client1 / client123
echo   Client 2: client2 / client123
echo   Client 3: client3 / client123
echo.

cd ..

REM Setup Frontend
echo ==========================================
echo   Setting up Frontend (React)
echo ==========================================
echo.

cd frontend

REM Clean install dependencies
echo Installing Node.js dependencies...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json
call npm install

REM Create .env file if it doesn't exist
if not exist .env (
    echo Creating .env file...
    echo VITE_API_URL=http://localhost:8000/api > .env
    echo [OK] .env file created
)

echo.
echo [OK] Frontend setup complete!
echo.

cd ..

REM Final instructions
echo ==========================================
echo   Setup Complete! 🎉
echo ==========================================
echo.
echo To start the application:
echo.
echo Terminal 1 - Backend:
echo   cd backend
echo   venv\Scripts\activate
echo   python manage.py runserver
echo.
echo Terminal 2 - Frontend:
echo   cd frontend
echo   npm run dev
echo.
echo Access the application:
echo   Frontend: http://localhost:5173
echo   Backend API: http://localhost:8000/api
echo   Django Admin: http://localhost:8000/admin
echo.
echo Login with:
echo   Username: admin
echo   Password: admin123
echo.
echo ==========================================
echo.
pause
