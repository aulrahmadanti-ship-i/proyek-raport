# E-Raport Routes Documentation

## Authentication Routes

```
GET    /               → Landing page (redirects to dashboard if logged in)
GET    /login          → Login page
POST   /login          → Process login
GET    /logout         → Logout (clears session)
```

---

## Admin Routes (`/admin/*`)

### Dashboard
```
GET    /admin/dashboard    → Admin dashboard with statistics
```

### User Management
```
GET    /admin/users                → List all users (paginated)
GET    /admin/users/create         → Create user form
POST   /admin/users                → Save new user
GET    /admin/users/:id/edit       → Edit user form
POST   /admin/users/:id            → Update user
POST   /admin/users/:id/delete     → Delete user
```

### Guru Management
```
GET    /admin/guru                 → List all gurus
GET    /admin/guru/:id/edit        → Edit guru form
POST   /admin/guru/:id             → Update guru
POST   /admin/guru/:id/delete      → Delete guru
```

### Siswa Management
```
GET    /admin/siswa                → List all students
GET    /admin/siswa/:id/edit       → Edit student form
POST   /admin/siswa/:id            → Update student
POST   /admin/siswa/:id/delete     → Delete student
```

### Academic Data Management

#### Tahun Ajaran (TAPEL)
```
GET    /admin/tapel                → List academic years
GET    /admin/tapel/create         → Create form
POST   /admin/tapel                → Save new tapel
GET    /admin/tapel/:id/edit       → Edit form
POST   /admin/tapel/:id            → Update tapel
POST   /admin/tapel/:id/delete     → Delete tapel
POST   /admin/tapel/:id/activate   → Set as active tapel
```

#### Mata Pelajaran (MAPEL)
```
GET    /admin/mapel                → List subjects
GET    /admin/mapel/create         → Create form
POST   /admin/mapel                → Save new mapel
GET    /admin/mapel/:id/edit       → Edit form
POST   /admin/mapel/:id            → Update mapel
POST   /admin/mapel/:id/delete     → Delete mapel
```

#### Kelas (Classes)
```
GET    /admin/kelas                → List classes (filter by tapel)
GET    /admin/kelas/create         → Create class form
POST   /admin/kelas                → Save new class
GET    /admin/kelas/:id/edit       → Edit class form
POST   /admin/kelas/:id            → Update class
POST   /admin/kelas/:id/delete     → Delete class
```

#### Teacher-Subject-Class Assignment
```
POST   /admin/assignment           → Create guru-mapel-kelas assignment
GET    /admin/assignment/:id/edit  → Edit assignment
POST   /admin/assignment/:id       → Update assignment
POST   /admin/assignment/:id/delete → Delete assignment
```

---

## Guru Routes (`/guru/*`)

### Dashboard
```
GET    /guru/dashboard    → Teacher dashboard (my classes, quick actions)
```

### Nilai (Grades)

#### Step 1: Select Class
```
GET    /guru/nilai                              → Select class for input
```

#### Step 2: Select Subject (for selected class)
```
GET    /guru/nilai/:kelasId/mapel             → Select subject/mapel
```

#### Step 3: Input Grades
```
GET    /guru/nilai/:kelasId/:mapelId/input    → Grade input form (all students)
POST   /guru/nilai/:kelasId/:mapelId/save     → Save grades
POST   /guru/nilai/:kelasId/:mapelId/submit   → Submit grades (change status)
```

#### Grade View/Edit
```
GET    /guru/nilai/:nilaiId                   → View single grade
POST   /guru/nilai/:nilaiId/revise            → Request revisions
```

### Kehadiran (Attendance)
```
GET    /guru/absensi                          → Attendance list
GET    /guru/absensi/:kelasId/input           → Input attendance form
POST   /guru/absensi                          → Save attendance
```

### Ekstrakurikuler
```
GET    /guru/ekskul                           → Ekstrakurikuler list
GET    /guru/ekskul/:ekskulId/nilai           → Input nilai ekskul
POST   /guru/ekskul/:ekskulId/nilai           → Save nilai
```

### Rapor (as Wali Kelas)
```
GET    /guru/rapor                            → My classes rapor status
GET    /guru/rapor/:raprorId/view             → View rapor
POST   /guru/rapor/:raporId/submit            → Submit rapor to kepsek
```

---

## Siswa Routes (`/siswa/*`)

### Dashboard
```
GET    /siswa/dashboard    → Student dashboard (my grades, attendance, rapor)
```

### Nilai (View Own Grades)
```
GET    /siswa/nilai        → View my grades per subject
GET    /siswa/nilai/:mapel → View detailed grades for subject
```

### Kehadiran (View Own Attendance)
```
GET    /siswa/absensi      → View my attendance summary
```

### Rapor (Download/View)
```
GET    /siswa/rapor        → List my rapors by academic year
GET    /siswa/rapor/:id    → View rapor detail
POST   /siswa/rapor/:id/download → Download rapor PDF
```

### CV Builder
```
GET    /siswa/cv                      → CV dashboard
GET    /siswa/cv/edit                 → CV editor (live preview)
POST   /siswa/cv                      → Save CV
GET    /siswa/cv/templates            → Available templates
POST   /siswa/cv/template/:name       → Switch template
GET    /siswa/cv/preview              → Preview CV
POST   /siswa/cv/download             → Download CV as PDF
POST   /siswa/cv/export/word          → Export CV as DOCX
GET    /siswa/cv/public               → Make profile public
GET    /portofolio/:slug              → Public portfolio view
```

### Ekstrakurikuler
```
GET    /siswa/ekskul                  → My ekstrakurikuler registrations
POST   /siswa/ekskul/:id/register     → Register for ekskul
POST   /siswa/ekskul/:id/unregister   → Unregister from ekskul
```

---

## Orang Tua Routes (`/orangtua/*`)

### Dashboard
```
GET    /orangtua/dashboard    → Parent dashboard (child's info)
```

### Child's Grades
```
GET    /orangtua/nilai        → View child's grades
GET    /orangtua/nilai/:mapel → View details for subject
```

### Child's Attendance
```
GET    /orangtua/absensi      → View child's attendance
```

### Child's Rapor
```
GET    /orangtua/rapor        → View child's rapors
GET    /orangtua/rapor/:id    → View rapor detail
POST   /orangtua/rapor/:id/download → Download PDF
```

### Messages
```
GET    /orangtua/messages     → School announcements & messages
```

---

## Kepala Sekolah Routes (`/kepsek/*`)

### Dashboard
```
GET    /kepsek/dashboard      → Principal dashboard (school overview)
```

### Rapor Approval
```
GET    /kepsek/approval       → Pending rapors for approval
GET    /kepsek/rapor/:id      → View rapor for approval
POST   /kepsek/rapor/:id/approve   → Approve rapor
POST   /kepsek/rapor/:id/reject    → Reject & request revisions
POST   /kepsek/rapor/:id/publish   → Publish rapor (generate PDF)
```

### Analytics & Reports
```
GET    /kepsek/analytics      → School performance analytics
GET    /kepsek/rekap/nilai    → Grade recap by subject/class
GET    /kepsek/rekap/absensi  → Attendance summary
GET    /kepsek/laporan/excel  → Export reports as Excel
```

### School Configuration
```
GET    /kepsek/sekolah        → School info & settings
POST   /kepsek/sekolah        → Update school info
```

---

## API Routes (AJAX/JSON endpoints)

```
GET    /api/tapel/:id/kelas           → Get classes for tapel
GET    /api/kelas/:id/students        → Get students in class
GET    /api/guru/:id/mapel            → Get guru's subjects
GET    /api/guru/:id/mapel/:mapel     → Get students for grade input
POST   /api/nilai/calculate           → Calculate grade auto
GET    /api/rapor/:id/preview         → PDF preview
POST   /api/cv/preview                → Live CV preview
```

---

## Status Codes & Common Patterns

### Success Responses
- `200 OK` - Request succeeded
- `302 Found` - Redirect (after form submission)

### Error Responses
- `400 Bad Request` - Invalid input
- `403 Forbidden` - Not authorized for this action
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

### Authentication
- All routes except `/login`, `/logout`, and `/` require session
- Role checking: `hasRole('admin')`, `hasRole('guru')`, etc.
- Owner verification: User can only access their own data (except admin)

---

## Query Parameters

### Pagination
```
?page=1&limit=10   → Page number and items per page
```

### Filtering
```
?tapel_id=1        → Filter by academic year
?status=Approved   → Filter by status
?kelas_id=2        → Filter by class
```

### Sorting
```
?sort=nama&order=asc    → Sort by field, ascending/descending
```

---

## Form Data Submission

All POST requests use `application/x-www-form-urlencoded` or `multipart/form-data` (for file uploads).

### CSRF Protection
All POST requests include hidden `_csrf` token in forms.

### File Upload Fields
- Avatar uploads: `/admin/users/create`, `/guru/dashboard/avatar`
- Document uploads: `/siswa/cv/prestasi/:id` (achievement proof)
- Logo uploads: `/kepsek/sekolah` (school logo)

---

## Middleware Applied

### All Routes
- `helmet()` - Security headers
- `express.json()` - JSON parsing
- `express.urlencoded()` - Form parsing
- `session()` - Session management

### Protected Routes
- `isAuthenticated` - User must be logged in
- `hasRole(...)` - User must have specific role
- `isOwner(...)` - User must be resource owner

---

## Example Usage

### Login
```bash
curl -X POST http://localhost:4000/login \
  -d "username=admin&password=password123" \
  -c cookies.txt
```

### Create User
```bash
curl -X POST http://localhost:4000/admin/users \
  -d "username=newuser&email=user@test.com&password=securepass&role_id=2" \
  -b cookies.txt
```

### View Grades (as Student)
```bash
curl http://localhost:4000/siswa/nilai \
  -b cookies.txt
```

### Download Rapor (as Student)
```bash
curl http://localhost:4000/siswa/rapor/123/download \
  -b cookies.txt \
  -o rapor.pdf
```
