# TKA Dashboard - Complete Installation Guide

This guide will walk you through setting up the TKA Dashboard from scratch.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Installation](#quick-installation)
3. [Detailed Setup](#detailed-setup)
4. [Verification](#verification)
5. [Troubleshooting](#troubleshooting)
6. [Next Steps](#next-steps)

---

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

| Software | Minimum Version | Download Link |
|----------|----------------|---------------|
| **Python** | 3.8+ | https://www.python.org/downloads/ |
| **Node.js** | 18+ | https://nodejs.org/ |
| **npm** | 9+ | Comes with Node.js |
| **Git** | Latest | https://git-scm.com/ |

### Optional (Recommended for Production)

- **PostgreSQL** 13+ - For production database
- **Docker** & **Docker Compose** - For containerized deployment

### System Requirements

- **RAM:** 4GB minimum, 8GB recommended
- **Disk Space:** 2GB free space
- **OS:** Windows 10+, macOS 10.14+, or Linux

---

## ⚡ Quick Installation

### Option 1: Automated Setup (Recommended)

#### For macOS/Linux:

```bash
# Make script executable
chmod +x setup.sh

# Run setup
./setup.sh
```

#### For Windows:

```cmd
# Run setup
setup.bat
```

The automated script will:
- ✅ Create Python virtual environment
- ✅ Install all dependencies
- ✅ Setup database
- ✅ Create sample data
- ✅ Configure environment variables

**Setup time:** ~5-10 minutes

---

### Option 2: Docker Setup

```bash
# Build and start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

**Access:**
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- Database: localhost:5432

---

## 📦 Detailed Setup

If automated setup doesn't work, follow these detailed steps:

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd tka-dashboard
```

### Step 2: Backend Setup

#### 2.1 Navigate to Backend

```bash
cd backend
```

#### 2.2 Create Virtual Environment

**Windows:**
```cmd
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

**Verify activation:**
You should see `(venv)` in your terminal prompt.

#### 2.3 Install Python Dependencies

```bash
# Upgrade pip
pip install --upgrade pip

# Install requirements
pip install -r requirements.txt
```

**Expected output:**
```
Successfully installed Django-5.0.0 djangorestframework-3.14.0 ...
```

#### 2.4 Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env if needed (optional for development)
```

**Default `.env` works for development!**

#### 2.5 Setup Database

```bash
# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate
```

**Expected output:**
```
Operations to perform:
  Apply all migrations: admin, auth, contenttypes, sessions, workers
Running migrations:
  Applying contenttypes.0001_initial... OK
  Applying auth.0001_initial... OK
  ...
```

#### 2.6 Create Sample Data

```bash
python manage.py seed_data
```

**Expected output:**
```
=== Seeding Database ===
✓ Admin user created (admin/admin123)
✓ Client user created (client1/client123)
✓ Created 5 companies
✓ Created 50 workers
✓ Created 200+ documents
✓ Created 30 extension processes
```

#### 2.7 Start Backend Server

```bash
python manage.py runserver
```

**Expected output:**
```
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

**✅ Backend is now running!**

Keep this terminal open and proceed to frontend setup.

---

### Step 3: Frontend Setup

Open a **NEW terminal window**.

#### 3.1 Navigate to Frontend

```bash
cd frontend
```

#### 3.2 Install Node Dependencies

```bash
npm install
```

**Expected output:**
```
added 1234 packages in 45s
```

**If you see warnings about vulnerabilities:**
```bash
npm audit fix
```

#### 3.3 Configure Environment

```bash
# Create .env file
echo "VITE_API_URL=http://localhost:8000/api" > .env
```

**Or manually create `.env`:**
```env
VITE_API_URL=http://localhost:8000/api
```

#### 3.4 Start Frontend Server

```bash
npm run dev
```

**Expected output:**
```
  VITE v7.1.7  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**✅ Frontend is now running!**

---

## ✅ Verification

### Check Backend

1. Open browser: http://localhost:8000/api/
2. You should see Django REST Framework interface
3. Try: http://localhost:8000/admin (login: admin/admin123)

### Check Frontend

1. Open browser: http://localhost:5173
2. You should see the login page
3. Login with: **admin** / **admin123**
4. You should see the dashboard with statistics

### Test Full Flow

1. **Login**
   - Go to http://localhost:5173
   - Username: `admin`
   - Password: `admin123`
   - Click "Sign In"

2. **View Dashboard**
   - Should see statistics cards
   - Should see documents expiring soon

3. **Navigate Pages**
   - Click "Workers" in sidebar
   - Click "Documents" in sidebar
   - Click "Extensions" in sidebar

**If all above works → Installation Successful! 🎉**

---

## 🐛 Troubleshooting

### Common Issues

#### Issue 1: Python not found

**Error:**
```
'python' is not recognized as an internal or external command
```

**Solution:**
```bash
# Try python3 instead
python3 --version

# Or reinstall Python and add to PATH
```

#### Issue 2: Virtual environment activation fails

**Windows Error:**
```
cannot be loaded because running scripts is disabled
```

**Solution:**
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy RemoteSigned

# Then activate again
venv\Scripts\activate
```

#### Issue 3: Module not found errors

**Error:**
```
ModuleNotFoundError: No module named 'rest_framework'
```

**Solution:**
```bash
# Ensure virtual environment is activated
# You should see (venv) in prompt

# Reinstall requirements
pip install -r requirements.txt
```

#### Issue 4: Database migration errors

**Error:**
```
django.db.utils.OperationalError: no such table
```

**Solution:**
```bash
# Delete database and recreate
rm db.sqlite3
python manage.py migrate
python manage.py seed_data
```

#### Issue 5: Port already in use

**Error:**
```
Error: That port is already in use.
```

**Solution:**
```bash
# For backend (port 8000)
python manage.py runserver 8001

# For frontend (port 5173)
npm run dev -- --port 5174
```

#### Issue 6: CORS errors in browser

**Error:**
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:**
Check `backend/config/settings.py`:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
```

#### Issue 7: npm install fails

**Error:**
```
npm ERR! code ECONNREFUSED
```

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

#### Issue 8: Frontend shows blank page

**Check browser console (F12):**

1. Network errors → Check backend is running
2. 401 errors → Clear localStorage and login again
3. Module errors → Run `npm install` again

**Solution:**
```bash
# Clear browser cache
# Restart frontend server
npm run dev
```

---

## 🔍 Verification Checklist

Use this checklist to verify your installation:

- [ ] Python version is 3.8 or higher
- [ ] Node.js version is 18 or higher
- [ ] Virtual environment created and activated
- [ ] Backend dependencies installed
- [ ] Database migrations completed
- [ ] Sample data seeded
- [ ] Backend server starts without errors
- [ ] Can access http://localhost:8000/api/
- [ ] Can access http://localhost:8000/admin
- [ ] Frontend dependencies installed
- [ ] Frontend server starts without errors
- [ ] Can access http://localhost:5173
- [ ] Can login with admin/admin123
- [ ] Dashboard displays statistics
- [ ] Can navigate between pages
- [ ] No console errors in browser

**All checked? You're ready to go! 🚀**

---

## 📚 Next Steps

### For Development

1. **Explore the API**
   ```bash
   # Open browsable API
   http://localhost:8000/api/
   ```

2. **Check Django Admin**
   ```bash
   # Open admin panel
   http://localhost:8000/admin
   # Login: admin/admin123
   ```

3. **Read Documentation**
   - Main README: `README.md`
   - Backend: `backend/README.md`
   - Frontend: `frontend/README.md`
   - Quick Start: `QUICKSTART.md`

4. **Test Features**
   - Create new worker
   - Add documents
   - Submit extension request
   - Export data to CSV

### For Production

1. **Configure PostgreSQL**
   ```bash
   # Update backend/.env
   DB_ENGINE=django.db.backends.postgresql
   DB_NAME=tka_dashboard
   DB_USER=your_user
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_PORT=5432
   ```

2. **Set Security Settings**
   ```bash
   # Update backend/.env
   DEBUG=False
   SECRET_KEY=generate-new-secret-key
   ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
   ```

3. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

4. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.yml up -d
   ```

---

## 💡 Tips for Success

1. **Keep Both Servers Running**
   - Terminal 1: Backend
   - Terminal 2: Frontend
   - Terminal 3: Commands (optional)

2. **Use Sample Data**
   - Seed data provides realistic examples
   - Reset anytime: `python manage.py seed_data --clear`

3. **Check Logs**
   - Backend: Terminal output
   - Frontend: Browser console (F12)

4. **Read Error Messages**
   - Most errors are self-explanatory
   - Check terminal output first

5. **Use Version Control**
   ```bash
   git add .
   git commit -m "Initial setup"
   ```

---

## 🆘 Getting Help

### Resources

- **Documentation:** Check README files
- **API Docs:** http://localhost:8000/api/
- **Django Docs:** https://docs.djangoproject.com/
- **React Docs:** https://react.dev/
- **Vite Docs:** https://vitejs.dev/

### Common Commands Reference

#### Backend Commands
```bash
# Start server
python manage.py runserver

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser

# Seed data
python manage.py seed_data

# Check expiring documents
python manage.py check_expiring_documents
```

#### Frontend Commands
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Install dependencies
npm install

# Clear cache
rm -rf node_modules package-lock.json && npm install
```

---

## 🎯 Quick Reference

### Default Credentials
```
Admin:    admin    / admin123
Client 1: client1  / client123
Client 2: client2  / client123
Client 3: client3  / client123
```

### Default Ports
```
Frontend:     5173
Backend:      8000
PostgreSQL:   5432 (if using)
```

### File Locations
```
Backend code:    backend/
Frontend code:   frontend/src/
Database:        backend/db.sqlite3
Static files:    backend/staticfiles/
Media files:     backend/media/
```

---

## ✅ Installation Complete!

You should now have:
- ✅ Backend running on http://localhost:8000
- ✅ Frontend running on http://localhost:5173
- ✅ Sample data loaded
- ✅ Ability to login and navigate

**Start developing!** 🚀

Check `QUICKSTART.md` for a guided tour of features.

---

**Last Updated:** 2024
**Version:** 1.0.0