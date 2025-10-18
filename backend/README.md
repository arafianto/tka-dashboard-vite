# TKA Dashboard - Backend

Django REST Framework backend for managing foreign workers (TKA - Tenaga Kerja Asing) in Indonesia.

## 🚀 Features

- **JWT Authentication** - Secure token-based authentication
- **Role-based Access Control** - Admin and Client user roles
- **RESTful API** - Complete CRUD operations for all entities
- **Document Tracking** - Track document validity and expiration dates
- **Extension Process Management** - Manage document renewal workflows
- **Export Capabilities** - Export data to CSV and Excel formats
- **Dashboard Statistics** - Real-time analytics and summaries
- **Django Admin Panel** - Full-featured admin interface

## 📋 Requirements

- Python 3.8+
- Django 5.0
- Django REST Framework 3.14
- PostgreSQL (optional, SQLite by default)

## 🛠️ Installation

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your settings
# For development, the default settings should work fine
```

### 4. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

Or use the seed command to create sample users (see below).

### 6. Seed Sample Data (Optional)

```bash
# Seed database with sample data
python manage.py seed_data

# Clear existing data and seed fresh
python manage.py seed_data --clear
```

This creates:
- Admin user: `admin` / `admin123`
- Client users: `client1`, `client2`, `client3` / `client123`
- 5 sample companies
- 50 sample workers
- Multiple documents with varying expiration dates
- Sample extension processes

### 7. Run Development Server

```bash
python manage.py runserver
```

The API will be available at `http://localhost:8000`

## 📚 API Endpoints

### Authentication

```
POST   /api/token/          - Obtain JWT token pair (login)
POST   /api/token/refresh/  - Refresh access token
POST   /api/token/verify/   - Verify token validity
```

### Companies

```
GET    /api/companies/           - List all companies
POST   /api/companies/           - Create new company
GET    /api/companies/{id}/      - Get company details
PUT    /api/companies/{id}/      - Update company
PATCH  /api/companies/{id}/      - Partial update company
DELETE /api/companies/{id}/      - Delete company
GET    /api/companies/{id}/workers/   - Get company workers
GET    /api/companies/{id}/documents/ - Get company documents
```

### Workers

```
GET    /api/workers/              - List all workers
POST   /api/workers/              - Create new worker
GET    /api/workers/{id}/         - Get worker details
PUT    /api/workers/{id}/         - Update worker
PATCH  /api/workers/{id}/         - Partial update worker
DELETE /api/workers/{id}/         - Delete worker
GET    /api/workers/{id}/documents/       - Get worker documents
GET    /api/workers/expiring_documents/   - Get workers with expiring docs
GET    /api/workers/export_csv/           - Export workers to CSV
```

### Documents

```
GET    /api/documents/            - List all documents
POST   /api/documents/            - Create new document
GET    /api/documents/{id}/       - Get document details
PUT    /api/documents/{id}/       - Update document
PATCH  /api/documents/{id}/       - Partial update document
DELETE /api/documents/{id}/       - Delete document
GET    /api/documents/expiring_soon/  - Get documents expiring soon
GET    /api/documents/expired/        - Get expired documents
GET    /api/documents/by_type/        - Filter documents by type
GET    /api/documents/export_csv/     - Export to CSV
GET    /api/documents/export_excel/   - Export to Excel
```

### Extension Processes

```
GET    /api/extensions/           - List all extension processes
POST   /api/extensions/           - Create new extension process
GET    /api/extensions/{id}/      - Get extension details
PUT    /api/extensions/{id}/      - Update extension
PATCH  /api/extensions/{id}/      - Partial update extension
DELETE /api/extensions/{id}/      - Delete extension
POST   /api/extensions/{id}/submit/    - Submit for review
POST   /api/extensions/{id}/approve/   - Approve (admin only)
POST   /api/extensions/{id}/reject/    - Reject (admin only)
POST   /api/extensions/{id}/complete/  - Mark as completed (admin only)
GET    /api/extensions/statistics/     - Get statistics
```

### Dashboard

```
GET    /api/dashboard/stats/              - Get dashboard statistics
GET    /api/dashboard/expiring_documents/ - Get expiring documents
GET    /api/dashboard/recent_activities/  - Get recent activities
```

## 🔑 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

### Login Example

```bash
curl -X POST http://localhost:8000/api/token/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

Response:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Using the Token

Include the access token in the Authorization header:

```bash
curl -X GET http://localhost:8000/api/workers/ \
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc..."
```

## 👥 User Roles

### Admin User (`is_staff=True`)
- Access to all companies, workers, and documents
- Can approve/reject extension processes
- Full CRUD operations on all resources
- Access to Django admin panel

### Client User (`is_staff=False`)
- Access only to their own company's data
- Can view their workers and documents
- Can submit extension processes
- Limited to their company's resources

## 🗄️ Database Models

### Company
- Basic company information
- Industry type
- Contact details
- Linked to user account for client access

### Worker
- Personal information (name, passport, nationality, DOB)
- Employment details (company, position, department)
- Contact information
- Photo (optional)
- Active/inactive status

### Document
- Document type (RPTKA, IMTA, Visa, KITAS, SKTT, Passport)
- Document number and dates
- Status (active, expired, pending, processing)
- Linked to worker
- File attachment (optional)

### ExtensionProcess
- Links company, worker, and document
- Status workflow (draft → pending → approved → completed)
- Submission and approval dates
- New document information after renewal
- Assigned staff member

## 🔧 Management Commands

### Check Expiring Documents

```bash
# Check documents expiring in next 30 days
python manage.py check_expiring_documents

# Check documents expiring in next 60 days
python manage.py check_expiring_documents --days 60

# Update expired documents status
python manage.py check_expiring_documents --update-status
```

### Seed Sample Data

```bash
# Seed with sample data
python manage.py seed_data

# Clear existing data and seed fresh
python manage.py seed_data --clear
```

## 📊 Filtering and Searching

Most endpoints support filtering, searching, and ordering:

### Filtering
```
GET /api/workers/?company=1
GET /api/workers/?nationality=China
GET /api/documents/?type=VISA&status=active
GET /api/extensions/?status=pending
```

### Searching
```
GET /api/workers/?search=John
GET /api/documents/?search=P12345
```

### Ordering
```
GET /api/workers/?ordering=name
GET /api/documents/?ordering=-expiry_date
```

### Pagination
```
GET /api/workers/?page=2
GET /api/workers/?page_size=20
```

## 🔒 Security Notes

**Important for Production:**

1. Change `SECRET_KEY` in `.env`
2. Set `DEBUG=False`
3. Configure `ALLOWED_HOSTS` properly
4. Use PostgreSQL instead of SQLite
5. Set up proper CORS configuration
6. Use HTTPS for all API requests
7. Implement rate limiting
8. Regular database backups

## 🐛 Troubleshooting

### Database Issues

```bash
# Delete database and start fresh
rm db.sqlite3
python manage.py migrate
python manage.py seed_data
```

### Migration Issues

```bash
# Reset migrations
find . -path "*/migrations/*.py" -not -name "__init__.py" -delete
find . -path "*/migrations/*.pyc" -delete
python manage.py makemigrations
python manage.py migrate
```

### CORS Issues

Make sure your frontend URL is in `CORS_ALLOWED_ORIGINS` in settings.py or .env file.

## 📝 Development Tips

### Django Admin

Access the admin panel at `http://localhost:8000/admin/`

The admin panel provides:
- User management
- Complete CRUD for all models
- Color-coded status indicators
- Document expiration warnings
- Extension process tracking

### API Documentation

You can explore the API using:
- Django REST Framework browsable API: `http://localhost:8000/api/`
- Tools like Postman or Insomnia
- curl commands from terminal

## 📄 License

This project is proprietary software for TKA management.

## 🤝 Support

For issues or questions, contact the development team.