# 🎯 TKA Dashboard - Complete User Guide

**Congratulations!** Your TKA Dashboard is now **100% complete** with all pages fully functional!

---

## 🚀 Quick Start

### 1. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
python manage.py runserver
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 2. Access & Login

- Open browser: **http://localhost:5173**
- Login with:
  - **Admin:** `admin` / `admin123`
  - **Client:** `client1` / `client123`

---

## 📋 Complete Features

### ✅ What's Working

1. **Dashboard** - Real-time statistics and expiring documents
2. **Companies** - Full CRUD operations with grid view
3. **Workers** - Complete management with filters and export
4. **Documents** - Track expiration, export CSV/Excel
5. **Extensions** - Workflow management with approval system

---

## 🏢 How to Use: COMPANIES

### View All Companies
1. Click **"Companies"** in the sidebar
2. See all companies in a card grid layout
3. Each card shows:
   - Company name and industry
   - Contact information
   - Total workers count
   - Active workers count

### Add New Company
1. Click **"Add Company"** button (top right)
2. Fill in the form:
   - **Name:** e.g., "PT ABC Manufacturing"
   - **Industry:** Select from dropdown (Manufacturing, Construction, etc.)
   - **Address:** Full company address
   - **Contact Person:** Name of contact
   - **Email:** contact@company.com
   - **Phone:** +62-21-1234567
3. Click **"Create"**
4. ✅ Company created!

### Edit Company
1. Find the company card
2. Click **"Edit"** button
3. Update information
4. Click **"Update"**

### Delete Company
1. Find the company card
2. Click **"Delete"** button
3. Confirm deletion
4. ⚠️ **Warning:** This will also delete all associated workers and documents!

### Filter Companies
- **Search:** Type company name
- **Industry:** Filter by industry type

---

## 👥 How to Use: WORKERS

### View All Workers
1. Click **"Workers"** in the sidebar
2. See complete workers list in table format
3. Table shows:
   - Name and age
   - Passport number
   - Nationality
   - Company
   - Position
   - Status (Active/Inactive)
   - Document alerts

### Add New Worker
1. Click **"Add Worker"** button (top right)
2. Fill in the form:
   - **Name:** Full name (e.g., "Zhang Wei")
   - **Passport Number:** e.g., "P12345678"
   - **Nationality:** e.g., "China", "Japan", "India"
   - **Date of Birth:** YYYY-MM-DD format
   - **Gender:** Male or Female
   - **Company:** Select from dropdown
   - **Position:** Job title (e.g., "Senior Engineer")
   - **Department:** Optional (e.g., "Production")
   - **Phone:** +62-812-3456789
   - **Email:** Optional
   - **Active:** Check if worker is currently active
3. Click **"Create"**
4. ✅ Worker created!

### Edit Worker
1. Find the worker in the table
2. Click **"Edit"** in the Actions column
3. Update information
4. Click **"Update"**

### Delete Worker
1. Find the worker in the table
2. Click **"Delete"** in the Actions column
3. Confirm deletion
4. ⚠️ **Warning:** This will also delete all associated documents!

### Filter Workers
- **Search:** Type name or passport number
- **Company:** Filter by company
- **Status:** Filter by Active/Inactive

### Export Workers
1. Click **"Export CSV"** button (top right)
2. File downloads automatically
3. Open with Excel or any spreadsheet software

---

## 📄 How to Use: DOCUMENTS

### View All Documents
1. Click **"Documents"** in the sidebar
2. See all documents with expiration tracking
3. **Color-coded badges:**
   - 🟢 **Green (Active):** More than 30 days until expiry
   - 🟡 **Yellow (Expiring Soon):** Less than 30 days
   - 🔴 **Red (Expired):** Past expiry date

### Statistics Cards
- **Total Documents:** All documents count
- **Expired:** Documents past expiry date
- **Expiring Soon:** Documents expiring within 30 days
- **Active:** Valid documents

### Add New Document
1. Click **"Add Document"** button (top right)
2. Fill in the form:
   - **Document Type:** Select (RPTKA, IMTA, Visa, KITAS, SKTT, Passport)
   - **Document Number:** e.g., "RPTKA-2024-001"
   - **Worker:** Select from dropdown
   - **Status:** Active, Expired, Pending, or Processing
   - **Issue Date:** When document was issued
   - **Expiry Date:** When document expires
   - **Issuing Authority:** Optional (e.g., "Ministry of Manpower")
   - **Notes:** Optional additional information
3. Click **"Create"**
4. ✅ Document created!

### Edit Document
1. Find the document in the table
2. Click **"Edit"** in the Actions column
3. Update information
4. Click **"Update"**

### Delete Document
1. Find the document in the table
2. Click **"Delete"** in the Actions column
3. Confirm deletion

### Filter Documents
- **Search:** Type document number or worker name
- **Document Type:** Filter by type (RPTKA, IMTA, etc.)
- **Status:** Filter by Active, Expired, etc.

### Export Documents
- **Export CSV:** Click "Export CSV" button
- **Export Excel:** Click "Export Excel" button
- Both include all visible filtered data

---

## 🔄 How to Use: EXTENSIONS

### View Extension Processes
1. Click **"Extensions"** in the sidebar
2. See all document renewal/extension requests
3. **Status workflow:**
   - 🔵 **Draft:** Initial creation
   - 🟡 **Pending:** Submitted for review
   - 🔵 **Approved:** Admin approved
   - 🟢 **Completed:** Process finished
   - 🔴 **Rejected:** Admin rejected
   - ⚫ **Cancelled:** User cancelled

### Statistics Cards
- **Total:** All extension processes
- **Pending:** Waiting for admin review
- **Approved:** Approved by admin
- **Completed:** Successfully completed
- **Rejected:** Rejected requests

### Create New Extension Request
1. Click **"New Extension Request"** button (top right)
2. Fill in the form:
   - **Company:** Select company
   - **Worker:** Select worker
   - **Document:** Select document to renew (shows only selected worker's documents)
   - **Status:** Start with "Draft"
   - **Notes:** Reason for extension or additional information
3. Click **"Create"**
4. ✅ Extension request created!

### Submit Extension for Review
1. Find your draft extension in the table
2. Click **"Submit"** in the Actions column
3. Confirm submission
4. Status changes to **"Pending"**
5. Admin will be notified

### Approve Extension (Admin Only)
1. Find pending extension in the table
2. Click **"Approve"** in the Actions column
3. Confirm approval
4. Status changes to **"Approved"**

### Reject Extension (Admin Only)
1. Find pending extension in the table
2. Click **"Reject"** in the Actions column
3. Enter rejection reason
4. Confirm rejection
5. Status changes to **"Rejected"**

### Edit Extension
1. Can only edit if status is "Draft" or "Rejected"
2. Click **"Edit"** in the Actions column
3. Update information
4. Click **"Update"**

### Delete Extension
1. Find the extension in the table
2. Click **"Delete"** in the Actions column
3. Confirm deletion

### Filter Extensions
- **Status:** Filter by workflow status
- **Company:** Filter by company

---

## 🎯 Common Workflows

### Workflow 1: Onboard New Worker

1. **Add Company** (if not exists)
   - Go to Companies → Add Company
   - Fill in company details
   
2. **Add Worker**
   - Go to Workers → Add Worker
   - Fill in personal details
   - Select the company
   
3. **Add Documents**
   - Go to Documents → Add Document (repeat for each document type)
   - Add RPTKA, IMTA, Visa, KITAS, Passport
   - Set appropriate expiry dates

### Workflow 2: Renew Expiring Document

1. **Check Dashboard**
   - See documents expiring soon
   
2. **Create Extension Request**
   - Go to Extensions → New Extension Request
   - Select worker and document
   - Add notes about renewal
   
3. **Submit for Review**
   - Click "Submit" on the extension
   
4. **Admin Approval** (Admin only)
   - Review and approve the request
   
5. **Update Document** (after renewal)
   - Go to Documents
   - Edit the document
   - Update expiry date

### Workflow 3: Export Reports

1. **Workers Report**
   - Go to Workers
   - Apply filters if needed
   - Click "Export CSV"
   
2. **Documents Report**
   - Go to Documents
   - Apply filters (e.g., expiring soon)
   - Click "Export Excel" or "Export CSV"

---

## 👤 User Roles

### Admin User (is_staff: true)

**Can Do:**
- ✅ View ALL companies, workers, documents
- ✅ Add/Edit/Delete any data
- ✅ Approve/Reject extension requests
- ✅ Export all data
- ✅ Access Django admin panel

**Login:** `admin` / `admin123`

### Client User (is_staff: false)

**Can Do:**
- ✅ View only THEIR company's data
- ✅ Manage their company's workers
- ✅ Add/Edit/Delete their workers' documents
- ✅ Submit extension requests
- ✅ Export their company's data

**Cannot Do:**
- ❌ View other companies' data
- ❌ Approve/Reject extensions
- ❌ Access Django admin

**Login:** `client1` / `client123`

---

## 🎨 UI Features

### Visual Indicators

**Document Status:**
- 🟢 Green Badge = Active, >30 days left
- 🟡 Yellow Badge = Expiring Soon, <30 days
- 🔴 Red Badge = Expired

**Worker Status:**
- ✅ Green "Active" badge = Currently employed
- ⚫ Gray "Inactive" badge = No longer employed
- 🔴 Red "Expired Docs" badge = Has expired documents

**Extension Status:**
- ⚫ Gray = Draft
- 🟡 Yellow = Pending Review
- 🔵 Blue = Approved
- 🟢 Green = Completed
- 🔴 Red = Rejected

### Responsive Design
- **Desktop:** Full table view with all columns
- **Tablet:** Optimized layout
- **Mobile:** Card view with essential information

---

## 🔍 Search & Filter Tips

### Smart Searching

**Workers:**
- Search by name: "Zhang"
- Search by passport: "P123"
- Search is case-insensitive

**Documents:**
- Search by document number: "RPTKA"
- Search by worker name: "Wei"

**Companies:**
- Search by company name

### Efficient Filtering

1. **Use multiple filters together:**
   - Company + Status in Workers page
   - Document Type + Status in Documents page
   
2. **Clear filters to see all data:**
   - Set dropdowns back to "All"

3. **Export filtered data:**
   - Apply filters first
   - Then click Export

---

## 📊 Dashboard Analytics

### Statistics Cards
- **Total Companies:** Count of all companies
- **Total Workers:** All workers registered
- **Active Workers:** Currently employed
- **Total Documents:** All documents tracked
- **Expired Documents:** Needs immediate attention

### Expiration Summary
- **Expiring in 30 Days:** Urgent - needs action soon
- **Expiring in 60 Days:** Plan renewal process
- **Expiring in 90 Days:** Monitor and prepare

### Documents Expiring Soon List
- Shows top 10 documents expiring in next 30 days
- Color-coded by urgency
- Click to view details

---

## 💡 Best Practices

### Document Management

1. **Set Reminders:**
   - Check dashboard daily
   - Review "Expiring Soon" section
   
2. **Proactive Renewal:**
   - Start extension process 60 days before expiry
   - Don't wait until last minute
   
3. **Keep Information Updated:**
   - Update document status when renewed
   - Update worker contact information

### Worker Management

1. **Complete Profiles:**
   - Fill all required fields
   - Add contact information
   
2. **Regular Updates:**
   - Update worker status (Active/Inactive)
   - Keep passport information current
   
3. **Document all Documents:**
   - Add all 7 document types
   - Track expiration dates

### Extension Workflow

1. **Clear Notes:**
   - Write detailed reasons for extension
   - Include any special circumstances
   
2. **Timely Submission:**
   - Submit for review early
   - Don't wait for document to expire
   
3. **Follow Up:**
   - Check extension status regularly
   - Update documents after approval

---

## 🔧 Troubleshooting

### "No data showing"
- **Solution:** Check filters - they might be too restrictive
- Reset all filters to "All"

### "Can't see other companies"
- **Solution:** You're logged in as Client user
- Client users only see their own company
- Login as Admin to see all companies

### "Can't approve extension"
- **Solution:** Only Admin users can approve
- Extension must be in "Pending" status
- Login as Admin user

### "Export not downloading"
- **Solution:** Check browser's download settings
- Allow popups/downloads from localhost
- Try different browser

### "Changes not saving"
- **Solution:** Check required fields (marked with *)
- Check date formats (YYYY-MM-DD)
- Check browser console for errors (F12)

---

## 📱 Keyboard Shortcuts

### Navigation
- **Esc** - Close modals
- **Tab** - Navigate form fields
- **Enter** - Submit forms

### Quick Actions
- **Ctrl+F / Cmd+F** - Find in page
- **F5** - Refresh page

---

## 🎓 Training Scenarios

### Scenario 1: New Company Onboarding
**Time:** 10 minutes

1. Add company: PT New Manufacturing
2. Add 3 workers with different nationalities
3. Add all required documents for each worker
4. Check dashboard for overview

### Scenario 2: Document Renewal
**Time:** 5 minutes

1. Go to Dashboard
2. Find expiring document
3. Create extension request
4. Submit for review
5. (Admin) Approve request

### Scenario 3: Generate Reports
**Time:** 3 minutes

1. Go to Documents page
2. Filter: "Expiring Soon"
3. Export to Excel
4. Review report in spreadsheet

---

## 📈 Metrics to Monitor

### Weekly Checks
- Documents expiring in next 30 days
- Pending extension requests
- Inactive workers that should be removed

### Monthly Reviews
- Total documents processed
- Extension approval rate
- Worker turnover rate

---

## 🎉 You're All Set!

The TKA Dashboard is now fully functional with:
- ✅ 5 complete pages
- ✅ Full CRUD operations
- ✅ Real-time statistics
- ✅ Export capabilities
- ✅ Workflow management
- ✅ Role-based access

### Need Help?
1. Check this guide
2. Review inline tooltips
3. Check browser console for errors
4. Review backend logs

---

## 🔗 Quick Links

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000/api
- **Django Admin:** http://localhost:8000/admin
- **API Docs:** http://localhost:8000/api/ (browsable)

---

## 📚 Additional Resources

- **README.md** - Complete project overview
- **QUICKSTART.md** - 5-minute setup guide
- **INSTALLATION.md** - Detailed setup instructions
- **SETUP_COMPLETE.md** - Setup status and credentials

---

**Made with ❤️ for TKA Management**

Last Updated: 2024
Version: 1.0.0 - COMPLETE ✅