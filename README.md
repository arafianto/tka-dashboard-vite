# TKA Dashboard - Foreign Worker Management System

A comprehensive fullstack web application for managing foreign workers (TKA - Tenaga Kerja Asing) in Indonesia. Built with Django REST Framework backend and React + TypeScript + TailwindCSS frontend.

![License](https://img.shields.io/badge/license-Proprietary-blue)
![Python](https://img.shields.io/badge/Python-3.8+-blue)
![Django](https://img.shields.io/badge/Django-5.0-green)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Document Types](#document-types)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

This system helps industrial companies in Indonesia manage foreign worker (TKA) permit processes. It tracks various documents including RPTKA, IMTA/Notifikasi, Visa, KITAS, SKTT, and Passport, monitors validity dates, sends reminders for upcoming expirations, and manages extension processes.

### Project Context

Our company assists industrial companies in Indonesia with foreign worker permit processes. The system provides:

- **Document Management** - Track all worker documents and expiration dates
- **Expiration Alerts** - Automatic reminders for documents expiring soon
- **Extension Workflow** - Streamlined document renewal process
- **Multi-company Support** - Manage multiple companies and their workers
- **Role-based Access** - Admin and client user permissions
- **Export Capabilities** - Generate reports in CSV/Excel format

---

## ✨ Features

### Core Features

- ✅ **JWT Authentication** - Secure token-based authentication with auto-refresh
- ✅ **Role-based Access Control** - Admin and Client user roles
- ✅ **Company Management** - CRUD operations for companies
- ✅ **Worker Management** - Complete worker profile management
- ✅ **Document Tracking** - Monitor document validity and expiration
- ✅ **Extension Process** - Manage document renewal workflows
- ✅ **Dashboard Analytics** - Real-time statistics and summaries
- ✅ **Expiration Alerts** - Visual warnings for expiring documents
- ✅ **Search & Filter** - Advanced filtering across all entities
- ✅ **Data Export** - Export to CSV and Excel formats
- ✅ **Responsive Design** - Mobile-friendly interface
- ✅ **Django Admin Panel** - Full-featured admin interface

### Document Types Supported

1. **RPTKA** - Rencana Penggunaan Tenaga Kerja Asing
2. **IMTA** - Izin Mempekerjakan Tenaga Asing
3. **Notifikasi** - Notification document
4. **Visa** - Work visa
5. **KITAS** - Kartu Izin Tinggal Terbatas
6. **SKTT** - Surat Keterangan Tempat Tinggal
7. **Passport** - International passport

---

## 🛠️ Tech Stack

### Backend

- **Framework:** Django 5.0
- **API:** Django REST Framework 3.14
- **Authentication:** JWT (djangorestframework-simplejwt)
- **Database:** PostgreSQL / SQLite
- **CORS:** django-cors-headers
- **Filtering:** django-filter
- **Export:** openpyxl (Excel support)

### Frontend

- **Framework:** React 19
- **Language:** TypeScript 5.9
- **Build Tool:** Vite 7
- **Styling:** TailwindCSS 3.4
- **UI Components:** shadcn/ui (Radix UI)
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **State Management:** React Query (TanStack Query)
- **Routing:** React Router v6
- **Charts:** Recharts

---

## 📁 Project Structure

```
tka-dashboard/
├── backend/                    # Django backend
│   ├── config/                # Django project settings
│   │   ├── settings.py       # Main configuration
│   │   ├── urls.py           # URL routing
│   │   └── wsgi.py           # WSGI application
│   ├── workers/               # Main Django app
│   │   ├── models.py         # Database models
│   │   ├── serializers.py    # DRF serializers
│   │   ├── views.py          # API views
│   │   ├── urls.py           # App URLs
│   │   ├── admin.py          # Django admin
│   │   ├── permissions.py    # Custom permissions
│   │   └── management/       # Management commands
│   │       └── commands/
│   │           ├── seed_data.py
│   │           └── check_expiring_documents.py
│   ├── requirements.txt       # Python dependencies
│   ├── manage.py             # Django management script
│   └── README.md             # Backend documentation
│
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── ui/          # shadcn/ui components
│   │   │   ├── layout/      # Layout components
│   │   │   └── ...          # Feature components
│   │   ├── pages/           # Page components
│   │   ├── lib/             # Utilities
│   │   │   ├── api.ts       # API client
│   │   │   └── utils.ts     # Helper functions
│   │   ├── types/           # TypeScript types
│   │   ├── hooks/           # Custom hooks
│   │   ├── context/         # React context
│   │   ├── App.tsx          # Main app
│   │   └── main.tsx         # Entry point
│   ├── public/              # Static assets
│   ├── package.json         # NPM dependencies
│   ├── vite.config.ts       # Vite configuration
│   ├── tailwind.config.js   # Tailwind configuration
│   └── README.md            # Frontend documentation
│
└── README.md                 # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.8+** - [Download](https://www.python.org/downloads/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **PostgreSQL** (optional, SQLite by default)
- **Git** - [Download](https://git-scm.com/)

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd tka-dashboard

# Setup backend
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver

# In a new terminal, setup frontend
cd frontend
npm install
npm run dev
```

### Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000/api
- **Django Admin:** http://localhost:8000/admin

### Default Login Credentials

After running `python manage.py seed_data`:

- **Admin User:** `admin` / `admin123`
- **Client User 1:** `client1` / `client123`
- **Client User 2:** `client2` / `client123`
- **Client User 3:** `client3` / `client123`

---

## 🔧 Backend Setup

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate

# On macOS/Linux:
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your settings (optional)
# Default settings work fine for development
```

### 4. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Seed Sample Data

```bash
# Create sample data for testing
python manage.py seed_data

# Or clear existing data and seed fresh
python manage.py seed_data --clear
```

This creates:
- Admin and client users
- 5 sample companies
- 50 sample workers
- Multiple documents with varying expiration dates
- Sample extension processes

### 6. Start Development Server

```bash
python manage.py runserver
```

Backend API available at: http://localhost:8000

### 7. Access Django Admin

Navigate to http://localhost:8000/admin and login with:
- Username: `admin`
- Password: `admin123`

---

## 💻 Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

```bash
# Create .env file
echo "VITE_API_URL=http://localhost:8000/api" > .env
```

### 3. Install shadcn/ui Components (Optional)

The essential components are already included. To add more:

```bash
# Install additional components as needed
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add table
npx shadcn-ui@latest add dropdown-menu
```

### 4. Start Development Server

```bash
npm run dev
```

Frontend available at: http://localhost:5173

### 5. Build for Production

```bash
npm run build
npm run preview
```

---

## 📖 Usage

### Login

1. Navigate to http://localhost:5173/login
2. Enter credentials (admin/admin123 or client1/client123)
3. Click "Login"

### Dashboard

The dashboard provides an overview:
- Total companies, workers, and documents
- Documents expiring in 30/60/90 days
- Recent activities
- Quick action buttons

### Managing Workers

1. Go to **Workers** page
2. Click **"Add Worker"** button
3. Fill in worker details
4. Submit form

### Managing Documents

1. Go to **Documents** page
2. View documents with expiration status
3. Filter by type, status, or company
4. Click on document to view/edit details

### Extension Process

**For Clients:**
1. Navigate to **Extensions** page
2. Click **"New Extension Request"**
3. Select worker and document
4. Add notes and submit

**For Admins:**
1. View pending extension requests
2. Review details
3. Approve, reject, or complete the process

### Exporting Data

1. Navigate to Workers or Documents page
2. Click **"Export"** button
3. Choose CSV or Excel format
4. File downloads automatically

---

## 📡 API Documentation

### Authentication Endpoints

```
POST   /api/token/          - Login (obtain tokens)
POST   /api/token/refresh/  - Refresh access token
POST   /api/token/verify/   - Verify token validity
```

### Companies

```
GET    /api/companies/           - List all companies
POST   /api/companies/           - Create company
GET    /api/companies/{id}/      - Get company details
PUT    /api/companies/{id}/      - Update company
DELETE /api/companies/{id}/      - Delete company
```

### Workers

```
GET    /api/workers/              - List all workers
POST   /api/workers/              - Create worker
GET    /api/workers/{id}/         - Get worker details
PUT    /api/workers/{id}/         - Update worker
DELETE /api/workers/{id}/         - Delete worker
GET    /api/workers/export_csv/   - Export to CSV
```

### Documents

```
GET    /api/documents/                 - List all documents
POST   /api/documents/                 - Create document
GET    /api/documents/{id}/            - Get document details
PUT    /api/documents/{id}/            - Update document
DELETE /api/documents/{id}/            - Delete document
GET    /api/documents/expiring_soon/   - Get expiring documents
GET    /api/documents/expired/         - Get expired documents
GET    /api/documents/export_csv/      - Export to CSV
GET    /api/documents/export_excel/    - Export to Excel
```

### Extension Processes

```
GET    /api/extensions/            - List extensions
POST   /api/extensions/            - Create extension
GET    /api/extensions/{id}/       - Get extension details
PUT    /api/extensions/{id}/       - Update extension
POST   /api/extensions/{id}/submit/    - Submit for review
POST   /api/extensions/{id}/approve/   - Approve (admin)
POST   /api/extensions/{id}/reject/    - Reject (admin)
POST   /api/extensions/{id}/complete/  - Complete (admin)
```

### Dashboard

```
GET    /api/dashboard/stats/              - Get statistics
GET    /api/dashboard/expiring_documents/ - Get expiring docs
GET    /api/dashboard/recent_activities/  - Get recent activities
```

### API Request Example

```bash
# Login
curl -X POST http://localhost:8000/api/token/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# Get workers (authenticated)
curl -X GET http://localhost:8000/api/workers/ \
  -H "Authorization: Bearer <your-access-token>"
```

---

## 👥 User Roles

### Admin User (`is_staff: true`)

**Permissions:**
- ✅ View all companies and workers
- ✅ Create, update, delete any resource
- ✅ Approve/reject extension processes
- ✅ Access Django admin panel
- ✅ Export all data
- ✅ Manage user accounts

**Use Case:** System administrators, company staff managing multiple clients

### Client User (`is_staff: false`)

**Permissions:**
- ✅ View only their own company's data
- ✅ Manage their company's workers
- ✅ View and track their documents
- ✅ Submit extension requests
- ❌ Cannot approve extensions
- ❌ Cannot access other companies' data
- ❌ Cannot access Django admin

**Use Case:** Company HR managers, compliance officers

---

## 📋 Document Types

### RPTKA (Rencana Penggunaan Tenaga Kerja Asing)
**Description:** Plan for Employment of Foreign Workers
**Required For:** All foreign worker employment
**Validity:** Typically 1 year

### IMTA (Izin Mempekerjakan Tenaga Asing)
**Description:** Permit to Employ Foreign Workers
**Required For:** Official work authorization
**Validity:** Typically 1 year

### Notifikasi
**Description:** Notification document
**Required For:** Certain employment categories
**Validity:** Varies

### Visa
**Description:** Work visa for entry to Indonesia
**Required For:** Entry and work authorization
**Validity:** Typically 6 months to 1 year

### KITAS (Kartu Izin Tinggal Terbatas)
**Description:** Limited Stay Permit Card
**Required For:** Long-term residence
**Validity:** Typically 1-2 years

### SKTT (Surat Keterangan Tempat Tinggal)
**Description:** Certificate of Domicile
**Required For:** Address registration
**Validity:** Varies by location

### Passport
**Description:** International passport
**Required For:** Identity and travel
**Validity:** Typically 5-10 years

---

## 🔒 Security Features

- ✅ JWT token-based authentication
- ✅ Automatic token refresh
- ✅ Role-based access control (RBAC)
- ✅ Password hashing with Django's built-in authentication
- ✅ CORS configuration for frontend-backend communication
- ✅ SQL injection protection (Django ORM)
- ✅ XSS protection (React escaping)
- ✅ CSRF protection for state-changing operations
- ✅ Environment-based configuration (.env files)

---

## 🚀 Deployment

### Backend Deployment (Django)

#### Using Gunicorn + Nginx

```bash
# Install gunicorn
pip install gunicorn

# Collect static files
python manage.py collectstatic

# Run with gunicorn
gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

#### Using Docker

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
RUN python manage.py collectstatic --noinput
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]
```

### Frontend Deployment

#### Using Vercel/Netlify

```bash
# Build
npm run build

# Deploy dist/ folder to hosting platform
```

#### Using Docker + Nginx

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
```

---

## 🐛 Troubleshooting

### Backend Issues

**Problem:** Database migration errors
```bash
# Solution: Reset database
rm db.sqlite3
python manage.py migrate
python manage.py seed_data
```

**Problem:** CORS errors
```python
# Solution: Check settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
]
```

**Problem:** JWT token errors
```bash
# Solution: Check token expiration in settings.py
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=5),
}
```

### Frontend Issues

**Problem:** API connection refused
```bash
# Solution: Ensure backend is running
cd backend
python manage.py runserver
```

**Problem:** Build errors
```bash
# Solution: Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Problem:** Path alias errors
```bash
# Solution: Check tsconfig.json and vite.config.ts
# Ensure @ alias is properly configured
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
python manage.py test workers
```

### Frontend Tests

```bash
cd frontend
npm run test
```

---

## 📊 Management Commands

### Check Expiring Documents

```bash
# Check documents expiring in next 30 days
python manage.py check_expiring_documents

# Check documents expiring in next 60 days
python manage.py check_expiring_documents --days 60

# Update expired documents status
python manage.py check_expiring_documents --update-status
```

**Output Example:**
```
=== Checking documents expiring in the next 30 days ===

⚠️  EXPIRED DOCUMENTS (5):
  - VISA | V123456 | John Doe (PT Manufaktur) | Expired 15 days ago

📅 EXPIRING SOON (12):
  🔴 KITAS | K789012 | Jane Smith (PT Konstruksi) | 5 days remaining
  🟡 IMTA | I456789 | Bob Chen (PT Tech) | 20 days remaining
```

### Seed Sample Data

```bash
# Seed with sample data
python manage.py seed_data

# Clear and seed fresh
python manage.py seed_data --clear
```

---

## 📈 Performance Optimization

### Backend

- Database indexing on frequently queried fields
- Select_related and prefetch_related for optimal queries
- Pagination for large datasets
- Caching for frequently accessed data

### Frontend

- Code splitting with React.lazy()
- Memoization with useMemo and useCallback
- Virtual scrolling for large lists
- Image optimization and lazy loading

---

## 🔄 Database Schema

```
Company (1) ----< (N) Worker (1) ----< (N) Document
                                       |
                                       |
                                       v
                              ExtensionProcess
```

---

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

This project is proprietary software. All rights reserved.

---

## 👨‍💻 Development Team

- **Backend Developer** - Django REST Framework
- **Frontend Developer** - React + TypeScript
- **UI/UX Designer** - Interface Design
- **Project Manager** - Project Coordination

---

## 📞 Support

For support, email support@tkadashboard.com or open an issue in the repository.

---

## 🙏 Acknowledgments

- Django and Django REST Framework teams
- React and TypeScript communities
- shadcn/ui for beautiful components
- TailwindCSS for utility-first CSS
- All open-source contributors

---

## 🗺️ Roadmap

- [ ] Email notifications for expiring documents
- [ ] SMS alerts for urgent renewals
- [ ] Mobile app (React Native)
- [ ] Advanced reporting and analytics
- [ ] Multi-language support (Bahasa Indonesia)
- [ ] Document OCR scanning
- [ ] Integration with government APIs
- [ ] Automated renewal workflows
- [ ] Calendar integration
- [ ] Team collaboration features

---

**Built with ❤️ for TKA Management in Indonesia**