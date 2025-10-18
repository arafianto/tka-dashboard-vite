# TKA Dashboard - Quick Start Guide

Get up and running in 5 minutes! ⚡

---

## 🚀 Automated Setup (Recommended)

### For macOS/Linux:

```bash
# Make setup script executable
chmod +x setup.sh

# Run setup script
./setup.sh
```

### For Windows:

```cmd
# Run setup script
setup.bat
```

The script will:
- ✅ Create Python virtual environment
- ✅ Install Python dependencies
- ✅ Run database migrations
- ✅ Create sample data (users, companies, workers, documents)
- ✅ Install Node.js dependencies
- ✅ Configure environment variables

---

## 🎯 Manual Setup (Alternative)

### Step 1: Backend Setup (5 minutes)

```bash
# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv venv

# On Windows:
venv\Scripts\activate

# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create sample data
python manage.py seed_data

# Start backend server
python manage.py runserver
```

✅ Backend running at: http://localhost:8000

### Step 2: Frontend Setup (3 minutes)

Open a **NEW terminal window**:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://localhost:8000/api" > .env

# Start frontend server
npm run dev
```

✅ Frontend running at: http://localhost:5173

---

## 🔐 Login Credentials

After running `seed_data`, use these credentials:

### Admin Access (Full Access)
- **Username:** `admin`
- **Password:** `admin123`

### Client Access (Limited to own company)
- **Username:** `client1`
- **Password:** `client123`

or

- **Username:** `client2` / `client3`
- **Password:** `client123`

---

## 🌐 Access Points

Once both servers are running:

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:5173 | Main application UI |
| **Backend API** | http://localhost:8000/api | REST API endpoints |
| **Django Admin** | http://localhost:8000/admin | Admin panel |
| **API Docs** | http://localhost:8000/api/ | Browsable API |

---

## 📱 First Steps

### 1. Login
- Go to http://localhost:5173
- Enter username: `admin`
- Enter password: `admin123`
- Click "Login"

### 2. Explore Dashboard
- View summary statistics
- Check documents expiring soon
- See recent activities

### 3. View Workers
- Navigate to "Workers" page
- Browse the list of foreign workers
- Filter by company, nationality, or status
- Click on a worker to see details and documents

### 4. Check Documents
- Navigate to "Documents" page
- View all documents with expiration status
- Red badges = Expired
- Yellow badges = Expiring soon (< 30 days)
- Green badges = Valid

### 5. Manage Extensions
- Navigate to "Extensions" page
- View extension requests
- As admin: Approve/reject requests
- As client: Submit new extension requests

---

## 🎨 Features to Try

### Dashboard
- View real-time statistics
- Check documents expiring in 30/60/90 days
- Monitor recent activities

### Worker Management
- ➕ Add new worker
- ✏️ Edit worker information
- 📄 View worker documents
- 🔍 Search and filter workers

### Document Tracking
- 📋 List all documents
- ⚠️ See expiration warnings
- 📊 Export to CSV/Excel
- 🔔 Get renewal alerts

### Extension Process
- 📝 Submit extension requests
- ✅ Approve/reject (admin only)
- 📈 Track process status
- 🔄 Complete renewals

---

## 📊 Sample Data Overview

The seed command creates:

- **5 Companies** - Various industries
- **50 Workers** - Different nationalities
- **200+ Documents** - Various types and statuses
- **30 Extension Processes** - Different stages

This gives you a realistic dataset to explore!

---

## 🔄 Reset Data

To start fresh with new sample data:

```bash
cd backend
python manage.py seed_data --clear
```

This will:
1. Delete all existing data
2. Create fresh sample data
3. Reset user accounts

---

## 🛠️ Common Commands

### Backend

```bash
# Start server
python manage.py runserver

# Check expiring documents
python manage.py check_expiring_documents

# Create admin user
python manage.py createsuperuser

# Run tests
python manage.py test
```

### Frontend

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

---

## 🐛 Troubleshooting

### Backend not starting?

```bash
# Check Python version (needs 3.8+)
python --version

# Recreate virtual environment
rm -rf venv
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```

### Frontend not starting?

```bash
# Check Node version (needs 18+)
node --version

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database errors?

```bash
# Reset database
cd backend
rm db.sqlite3
python manage.py migrate
python manage.py seed_data
```

### CORS errors?

Check `backend/config/settings.py`:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
]
```

---

## 📚 Next Steps

1. **Explore the API**
   - Visit http://localhost:8000/api/
   - Try different endpoints
   - Use Django REST Framework's browsable API

2. **Check Django Admin**
   - Visit http://localhost:8000/admin
   - Login with admin/admin123
   - Manage data directly

3. **Read Full Documentation**
   - [Main README](./README.md)
   - [Backend README](./backend/README.md)
   - [Frontend README](./frontend/README.md)

4. **Customize for Your Needs**
   - Add custom fields to models
   - Create new API endpoints
   - Design custom UI components

---

## 💡 Tips

- **Use two terminal windows** - One for backend, one for frontend
- **Keep both servers running** - Frontend needs backend API
- **Check console logs** - Useful for debugging
- **Try different users** - Admin vs Client permissions
- **Explore all pages** - Dashboard, Companies, Workers, Documents, Extensions

---

## 🎯 Development Workflow

```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate  # or venv\Scripts\activate
python manage.py runserver

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Management commands (optional)
cd backend
source venv/bin/activate
python manage.py check_expiring_documents
```

---

## 🌟 What's Included

### Backend (Django)
- ✅ RESTful API with DRF
- ✅ JWT Authentication
- ✅ Role-based permissions
- ✅ PostgreSQL/SQLite support
- ✅ File uploads
- ✅ Export to CSV/Excel
- ✅ Admin panel

### Frontend (React)
- ✅ Modern React 19
- ✅ TypeScript
- ✅ TailwindCSS
- ✅ shadcn/ui components
- ✅ Responsive design
- ✅ Form validation
- ✅ API integration

---

## 📞 Need Help?

- 📖 Check the [Main README](./README.md)
- 🐛 Look at [Troubleshooting](#troubleshooting) section
- 💬 Check console logs in browser (F12)
- 📊 Review Django logs in terminal

---

## ✅ Success Checklist

- [ ] Backend server running (http://localhost:8000)
- [ ] Frontend server running (http://localhost:5173)
- [ ] Can login with admin/admin123
- [ ] Dashboard shows statistics
- [ ] Can view workers list
- [ ] Can view documents list
- [ ] Can navigate between pages

If all checked, you're ready to go! 🎉

---

**Happy coding! 🚀**