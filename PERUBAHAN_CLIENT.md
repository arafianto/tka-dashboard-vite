# 📋 Perubahan Sistem: Client One-to-One dengan Company

## 🎯 Ringkasan Perubahan

Sistem telah diubah sehingga **setiap user klien hanya terhubung dengan 1 perusahaan saja**.

### Sebelumnya:
- 1 user klien bisa melihat beberapa perusahaan (ForeignKey)
- Semua user bisa akses halaman Companies

### Sekarang: ✅
- **1 user klien = 1 perusahaan** (OneToOneField)
- **Admin:** Bisa lihat semua perusahaan, pekerja, dokumen
- **Klien:** Hanya bisa lihat pekerja & dokumen di perusahaan mereka sendiri
- **Halaman Companies hanya untuk Admin**

---

## 🔐 Perbedaan Akses

### Admin (is_staff=True)
**Dapat Mengakses:**
- ✅ Halaman Dashboard - Statistik semua perusahaan
- ✅ Halaman Companies - CRUD semua perusahaan
- ✅ Halaman Workers - Semua pekerja dari semua perusahaan
- ✅ Halaman Documents - Semua dokumen dari semua pekerja
- ✅ Halaman Extensions - Semua proses perpanjangan
- ✅ Approve/Reject extension requests
- ✅ Django Admin panel

**Login:** `admin` / `admin123`

---

### Klien (is_staff=False)
**Dapat Mengakses:**
- ✅ Halaman Dashboard - Statistik perusahaan mereka saja
- ❌ **Halaman Companies - TIDAK ADA** (otomatis redirect ke dashboard)
- ✅ Halaman Workers - Pekerja di perusahaan mereka saja
- ✅ Halaman Documents - Dokumen pekerja di perusahaan mereka saja
- ✅ Halaman Extensions - Proses perpanjangan perusahaan mereka saja
- ✅ Submit extension requests (tidak bisa approve)
- ❌ Tidak bisa akses Django Admin

**Login:**
- `client1` / `client123` → PT Industri Manufaktur Indonesia
- `client2` / `client123` → PT Konstruksi Pembangunan
- `client3` / `client123` → PT Teknologi Digital Nusantara

---

## 🏗️ Perubahan Teknis

### 1. Model Database

**Backend: `workers/models.py`**

```python
# SEBELUMNYA (ForeignKey - Many-to-One)
user = models.ForeignKey(User, on_delete=models.SET_NULL, 
                        null=True, blank=True, 
                        related_name='companies')

# SEKARANG (OneToOneField - One-to-One)
user = models.OneToOneField(User, on_delete=models.SET_NULL, 
                           null=True, blank=True, 
                           related_name='company')
```

**Artinya:**
- 1 User hanya bisa punya 1 Company
- Akses: `user.company` (singular, bukan `user.companies`)

### 2. Backend Views

**Filter data berdasarkan company user:**

```python
# SEBELUMNYA
Worker.objects.filter(company__user=user)

# SEKARANG
Worker.objects.filter(company=user.company)
```

**Semua views diupdate:**
- `CompanyViewSet` - Admin semua, klien hanya company mereka
- `WorkerViewSet` - Admin semua, klien hanya worker di company mereka
- `DocumentViewSet` - Admin semua, klien hanya dokumen worker di company mereka
- `ExtensionProcessViewSet` - Admin semua, klien hanya extension di company mereka
- `DashboardViewSet` - Statistik disesuaikan dengan akses user

### 3. Frontend Routes

**App.tsx diupdate:**

```typescript
// Sidebar - Companies link hanya untuk admin
{user?.is_staff && (
    <NavLink to="/companies" icon="building">
        Companies
    </NavLink>
)}

// Routes - Companies page redirect ke dashboard untuk klien
<Route path="/companies" element={
    <ProtectedRoute>
        {user?.is_staff ? (
            <Companies />
        ) : (
            <Navigate to="/" replace />
        )}
    </ProtectedRoute>
} />
```

---

## 📊 Struktur Data

### Hubungan Database

```
User (Klien) ─── 1:1 ──→ Company ─── 1:N ──→ Worker ─── 1:N ──→ Document
                                           │
                                           └── 1:N ──→ ExtensionProcess
```

### Contoh Data

**User: client1**
- ↓ (OneToOne)
- Company: PT Industri Manufaktur Indonesia
  - ↓ (Many)
  - Workers: 10 pekerja
    - ↓ (Many)
    - Documents: ~70 dokumen
    - ExtensionProcesses: 6 proses perpanjangan

**Klien hanya bisa lihat:**
- 1 perusahaan mereka
- 10 pekerja di perusahaan mereka
- 70 dokumen dari pekerja mereka
- 6 extension processes mereka

---

## 🔄 Migrasi Database

Migrasi sudah dibuat dan dijalankan:

```bash
# File migrasi
workers/migrations/0002_alter_company_user.py

# Operasi:
- Alter field user on company (ForeignKey → OneToOneField)
```

**Sudah dijalankan:**
```bash
python manage.py makemigrations
python manage.py migrate
python manage.py seed_data --clear
```

---

## 🚀 Cara Menggunakan

### Testing sebagai Admin

1. **Login:** `admin` / `admin123`
2. **Sidebar menampilkan:**
   - Dashboard
   - **Companies** ✅
   - Workers
   - Documents
   - Extensions
3. **Akses semua data:**
   - Lihat 5 companies
   - Lihat 50 workers dari semua company
   - Lihat 223+ dokumen dari semua workers
   - Approve/reject extensions

### Testing sebagai Klien

1. **Login:** `client1` / `client123`
2. **Sidebar menampilkan:**
   - Dashboard
   - **(Tidak ada Companies)** ❌
   - Workers
   - Documents
   - Extensions
3. **Akses data perusahaan sendiri saja:**
   - Dashboard: Statistik PT Industri Manufaktur Indonesia
   - Workers: Hanya pekerja di PT Industri Manufaktur Indonesia
   - Documents: Hanya dokumen pekerja di PT Industri Manufaktur Indonesia
   - Extensions: Hanya proses perpanjangan di PT Industri Manufaktur Indonesia

4. **Coba akses Companies:**
   - Ketik URL: `http://localhost:5173/companies`
   - Otomatis redirect ke dashboard (`/`)

---

## 🎨 Perubahan UI

### Sidebar Navigation

**Admin:**
```
Dashboard
Companies      ← Ada
Workers
Documents
Extensions
```

**Klien:**
```
Dashboard
Workers        ← Companies tidak muncul
Documents
Extensions
```

### Dashboard Stats

**Admin melihat:**
- Total Companies: 5
- Total Workers: 50
- Total Documents: 223
- (Semua data dari semua perusahaan)

**Klien melihat:**
- Total Companies: 1 (perusahaan mereka)
- Total Workers: ~10 (pekerja di perusahaan mereka)
- Total Documents: ~70 (dokumen pekerja mereka)
- (Hanya data dari 1 perusahaan mereka)

---

## 📝 Mapping Client ke Company

### Data Seed

| Username | Password | Company | Workers | Documents |
|----------|----------|---------|---------|-----------|
| admin | admin123 | *Semua (5)* | Semua (50) | Semua (223+) |
| client1 | client123 | PT Industri Manufaktur | ~10 | ~70 |
| client2 | client123 | PT Konstruksi Pembangunan | ~10 | ~70 |
| client3 | client123 | PT Teknologi Digital Nusantara | ~10 | ~70 |

**Catatan:** 2 perusahaan terakhir tidak punya user klien (hanya admin yang bisa akses):
- PT Mining Resources International
- PT Healthcare Services Indonesia

---

## 🔧 Troubleshooting

### Klien tidak bisa lihat data

**Penyebab:**
- User tidak terhubung dengan company
- Relationship OneToOne belum di-set

**Solusi:**
```bash
# Di Django Admin
1. Login sebagai admin
2. Buka Companies
3. Edit company
4. Set field "User" ke user klien yang sesuai
5. Save
```

**Atau via Django Shell:**
```python
from django.contrib.auth.models import User
from workers.models import Company

user = User.objects.get(username='client1')
company = Company.objects.get(name='PT Industri Manufaktur Indonesia')
company.user = user
company.save()
```

### Klien masih bisa akses Companies page

**Penyebab:**
- Frontend belum rebuild
- Cache browser

**Solusi:**
```bash
# Rebuild frontend
cd frontend
npm run build

# Clear browser cache
# Atau buka Incognito/Private window
```

### Error "User has no attribute 'company'"

**Penyebab:**
- User tidak punya company yang terhubung
- User adalah admin (tidak perlu company)

**Solusi:**
- Pastikan user klien sudah di-assign ke company
- Atau check `hasattr(user, 'company')` sebelum akses

---

## ✅ Checklist Verifikasi

### Setelah Login sebagai Klien

- [ ] Sidebar tidak menampilkan "Companies"
- [ ] Dashboard hanya menampilkan data 1 perusahaan
- [ ] Workers page hanya menampilkan pekerja di perusahaan klien
- [ ] Documents page hanya menampilkan dokumen pekerja di perusahaan klien
- [ ] Extensions page hanya menampilkan proses perpanjangan di perusahaan klien
- [ ] Tidak bisa submit extension untuk pekerja di perusahaan lain
- [ ] URL `/companies` redirect ke dashboard

### Setelah Login sebagai Admin

- [ ] Sidebar menampilkan "Companies"
- [ ] Dashboard menampilkan data dari semua perusahaan
- [ ] Companies page menampilkan semua 5 perusahaan
- [ ] Workers page menampilkan semua 50 pekerja
- [ ] Documents page menampilkan semua 223+ dokumen
- [ ] Extensions page menampilkan semua proses perpanjangan
- [ ] Bisa approve/reject extensions

---

## 📚 File yang Diubah

### Backend
1. `workers/models.py` - OneToOneField
2. `workers/views.py` - Filter berdasarkan `user.company`
3. `workers/management/commands/seed_data.py` - Assign user ke company
4. `workers/migrations/0002_alter_company_user.py` - Migrasi database

### Frontend
1. `src/App.tsx` - Hide Companies untuk klien, redirect route

---

## 🎯 Kesimpulan

### Keuntungan Perubahan Ini

1. **Lebih Aman**
   - Klien hanya bisa akses data perusahaan mereka
   - Tidak bisa lihat data perusahaan lain
   - Clear separation of concerns

2. **Lebih Sederhana**
   - 1 user = 1 perusahaan (mudah dipahami)
   - Tidak perlu manage multiple companies per user
   - UI lebih clean untuk klien

3. **Sesuai Use Case**
   - Setiap perusahaan punya 1 user untuk login
   - Admin tetap bisa manage semua
   - Scale better untuk banyak perusahaan

### Migration dari User Lama

Jika ada user yang sudah punya data:

```bash
# Backup dulu
python manage.py dumpdata > backup.json

# Jalankan migrasi
python manage.py migrate

# Assign user ke company secara manual
# Via Django Admin atau shell
```

---

## 📞 Kontak

Jika ada pertanyaan atau issue terkait perubahan ini, silakan:
- Check dokumentasi ini
- Review kode di `workers/models.py` dan `workers/views.py`
- Test dengan login sebagai admin dan klien
- Check Django Admin untuk manage user-company relationship

---

**Versi:** 1.1.0  
**Tanggal:** 2024  
**Status:** ✅ Implemented & Tested  
**Breaking Change:** Yes - Requires migration