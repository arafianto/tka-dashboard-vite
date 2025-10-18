# TKA Dashboard - Frontend

React + TypeScript + TailwindCSS + shadcn/ui frontend application for managing foreign workers (TKA - Tenaga Kerja Asing) in Indonesia.

## 🚀 Features

- **Modern UI** - Built with React 19, TypeScript, and TailwindCSS
- **Component Library** - shadcn/ui components for consistent design
- **Authentication** - JWT-based login with automatic token refresh
- **Role-based Access** - Different views for Admin and Client users
- **Real-time Dashboard** - Statistics and document expiration tracking
- **Responsive Design** - Mobile-friendly interface
- **Data Management** - Complete CRUD operations for all entities
- **Export Functionality** - Download data as CSV/Excel
- **Document Tracking** - Visual alerts for expiring documents

## 📋 Requirements

- Node.js 18+ 
- npm or yarn
- Backend API running on `http://localhost:8000`

## 🛠️ Installation

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the frontend directory:

```bash
# API Configuration
VITE_API_URL=http://localhost:8000/api
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📦 Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── ui/             # shadcn/ui components
│   │   ├── layout/         # Layout components (Navbar, Sidebar)
│   │   ├── dashboard/      # Dashboard-specific components
│   │   ├── workers/        # Worker management components
│   │   ├── documents/      # Document management components
│   │   └── extensions/     # Extension process components
│   ├── pages/              # Page components
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Companies.tsx
│   │   ├── Workers.tsx
│   │   ├── Documents.tsx
│   │   └── Extensions.tsx
│   ├── lib/                # Utilities and helpers
│   │   ├── api.ts         # API client and endpoints
│   │   └── utils.ts       # Utility functions
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts
│   ├── context/            # React context providers
│   │   └── AuthContext.tsx
│   ├── hooks/              # Custom React hooks
│   │   └── useAuth.ts
│   ├── App.tsx            # Main app component
│   └── main.tsx           # Entry point
├── public/                 # Static assets
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 🎨 UI Components

The application uses shadcn/ui components. To add more components:

```bash
# Example: Adding a Dialog component
npx shadcn-ui@latest add dialog

# Adding a Table component
npx shadcn-ui@latest add table

# Adding an Alert component
npx shadcn-ui@latest add alert
```

## 🔑 Authentication

### Login Flow

1. User enters credentials on `/login` page
2. Frontend calls `/api/token/` endpoint
3. Backend returns `access` and `refresh` tokens
4. Tokens are stored in localStorage
5. Access token is included in all API requests via Authorization header
6. Refresh token is used to obtain new access token when expired

### Protected Routes

All routes except `/login` require authentication. The app checks for valid tokens and redirects to login if not authenticated.

### User Roles

**Admin Users (`is_staff: true`)**
- View all companies and workers
- Approve/reject extension processes
- Access all management features
- Export data

**Client Users (`is_staff: false`)**
- View only their own company data
- Submit extension requests
- Track their workers' documents
- Limited access to own resources

## 📄 Pages Overview

### 1. Login Page (`/login`)
- Email/password authentication
- JWT token generation
- Remember me functionality
- Error handling

### 2. Dashboard (`/`)
- Summary statistics cards
- Documents expiring in 30/60/90 days
- Recent activities
- Quick action buttons
- Visual charts and graphs

### 3. Companies Page (`/companies`)
- List of all companies (Admin) or own company (Client)
- Create/Edit/Delete companies
- View company details
- Worker count per company

### 4. Workers Page (`/workers`)
- Searchable and filterable worker list
- Add new worker via modal
- View worker details with documents
- Filter by company, nationality, status
- Export to CSV

### 5. Documents Page (`/documents`)
- Complete document list
- Status badges (active, expired, expiring soon)
- Filter by type, status, worker
- Color-coded expiration warnings
- Renewal actions
- Export to CSV/Excel

### 6. Extension Processes Page (`/extensions`)
- Extension request tracking
- Status workflow visualization
- Submit new extension requests
- Admin: Approve/reject/complete
- Client: View submission status

## 🎯 Key Features

### Document Expiration Tracking

The system provides visual indicators for document status:

- 🔴 **Expired** - Red badge, documents past expiry date
- 🟡 **Expiring Soon** - Yellow/orange badge, expires within 30 days
- 🟢 **Valid** - Green badge, more than 30 days remaining

### Real-time Notifications

Alert banners appear when:
- Documents expire within 7 days
- Extension requests need approval
- System-wide alerts

### Data Export

Multiple export options:
- **CSV** - For worker and document lists
- **Excel** - For detailed document reports
- Includes all visible columns and filters

### Search and Filtering

All list views support:
- **Search** - By name, passport number, document number
- **Filters** - By status, type, company, nationality
- **Sorting** - By any column (ascending/descending)
- **Pagination** - Configurable page size

## 🔧 Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Type checking
npm run type-check
```

## 🌐 API Integration

All API calls are handled through the centralized API client in `src/lib/api.ts`.

### Example API Usage

```typescript
import { workersAPI } from '@/lib/api';

// Get all workers
const workers = await workersAPI.getAll({ company: 1 });

// Get worker by ID
const worker = await workersAPI.getById(123);

// Create new worker
const newWorker = await workersAPI.create({
  name: "John Doe",
  passport_number: "P12345678",
  nationality: "China",
  // ... other fields
});

// Update worker
const updated = await workersAPI.update(123, updatedData);

// Delete worker
await workersAPI.delete(123);
```

### Error Handling

The API client automatically handles:
- Token refresh on 401 errors
- Redirect to login on authentication failure
- Network error messages
- Validation error display

## 🎨 Styling

### TailwindCSS

The project uses TailwindCSS for styling. Custom colors and themes are defined in `tailwind.config.js`.

### Theme Customization

Edit CSS variables in `src/index.css`:

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 96.1%;
  --destructive: 0 84.2% 60.2%;
  /* ... more variables */
}
```

### Dark Mode Support

Dark mode is available and can be toggled. Theme colors are defined for both light and dark modes in the CSS variables.

## 🔒 Security Best Practices

1. **Token Storage** - Tokens stored in localStorage (consider httpOnly cookies for production)
2. **HTTPS** - Always use HTTPS in production
3. **CORS** - Backend properly configured with allowed origins
4. **Input Validation** - All forms validate user input
5. **XSS Prevention** - React automatically escapes content
6. **CSRF Protection** - Django CSRF tokens for state-changing operations

## 📱 Responsive Design

The application is fully responsive with breakpoints:

- **Mobile** - < 640px
- **Tablet** - 640px - 1024px
- **Desktop** - > 1024px

Sidebar collapses to hamburger menu on mobile devices.

## 🐛 Troubleshooting

### API Connection Issues

```bash
# Check if backend is running
curl http://localhost:8000/api/

# Check CORS configuration in backend settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
]
```

### Build Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

### TypeScript Errors

```bash
# Regenerate TypeScript config
npm run type-check
```

## 🚀 Production Deployment

### Build for Production

```bash
npm run build
```

This creates optimized files in the `dist/` directory.

### Environment Variables

For production, update `.env.production`:

```bash
VITE_API_URL=https://api.yourdomain.com/api
```

### Deployment Options

**Static Hosting:**
- Vercel
- Netlify
- AWS S3 + CloudFront
- GitHub Pages

**Docker:**

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com)
- [Vite Guide](https://vitejs.dev/guide/)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run linter and tests
4. Submit a pull request

## 📝 License

This project is proprietary software for TKA management.

## 💬 Support

For issues or questions, contact the development team.

---

**Default Login Credentials** (after seeding backend):

- **Admin:** `admin` / `admin123`
- **Client 1:** `client1` / `client123`
- **Client 2:** `client2` / `client123`
- **Client 3:** `client3` / `client123`
