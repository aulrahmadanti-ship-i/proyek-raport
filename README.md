# E-Raport Digital - Complete Student Report System

A comprehensive web application for managing student reports, grades, attendance, and academic data for Indonesian schools.

## Features

- **Multi-Role System**: Admin, Guru (Teacher), Siswa (Student), Orang Tua (Parent), Kepala Sekolah (Principal)
- **Complete Grade Management**: KI-3 (Knowledge), KI-4 (Skills), Sikap (Attitude) with auto-calculation
- **Digital Rapor**: Multi-stage approval workflow with PDF generation
- **Attendance Tracking**: Daily attendance entry and semester summary
- **CV Builder**: 12+ professional templates with download options
- **Academic Data**: Manage tahun ajaran, kelas, mapel, and student enrollment
- **Responsive Design**: Modern UI with Tailwind CSS
- **Secure**: Password hashing, session management, audit logging

## Tech Stack

- **Backend**: Node.js + Express.js
- **Template Engine**: EJS
- **Database**: MySQL 8.x
- **Styling**: Tailwind CSS
- **Authentication**: bcryptjs + express-session
- **PDF Generation**: Puppeteer
- **Excel Export**: exceljs

## Installation

### Prerequisites

- Node.js 14+
- MySQL 8.0+
- npm or pnpm

### Setup Steps

1. **Install Dependencies**
```bash
npm install
# or
pnpm install
```

2. **Configure Environment**
```bash
cp .env.example .env
```

Edit `.env` file with your database credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=e_raport
DB_PORT=3306

SESSION_SECRET=your-secret-key
NODE_ENV=development
PORT=3000
```

3. **Setup Database**
```bash
node scripts/setup-db.js
```

This will:
- Create database and tables
- Load seed data with test accounts
- Initialize default roles

4. **Start Development Server**
```bash
npm run dev
```

Server will run on `http://localhost:3000`

## Test Accounts

After running setup script, use these credentials:

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | password123 |
| Guru | guru1 | password123 |
| Siswa | siswa1 | password123 |
| Orang Tua | orangtua1 | password123 |
| Kepala Sekolah | kepsek | password123 |

## Project Structure

```
e-raport/
├── app.js                 # Express entry point
├── config/               # Configuration files
│   ├── database.js
│   ├── session.js
│   └── multer.js
├── middleware/           # Authentication & validation
│   ├── auth.js
│   └── ...
├── routes/              # Route definitions
├── controllers/         # Business logic
├── models/             # Database queries
├── views/              # EJS templates
├── helpers/            # Utility functions
├── services/           # Reusable services
├── public/             # Static assets
├── database/           # Schema & migrations
└── scripts/            # Setup & utility scripts
```

## API Routes

### Authentication
- `GET /login` - Login page
- `POST /login` - Login submission
- `GET /logout` - Logout

### Admin Routes
- `GET /admin/dashboard` - Admin dashboard
- `GET /admin/users` - User list
- `GET /admin/guru` - Teacher management
- `GET /admin/siswa` - Student management
- `GET /admin/kelas` - Class management

### Guru Routes
- `GET /guru/dashboard` - Teacher dashboard
- `GET /guru/nilai` - Grade input
- `GET /guru/absensi` - Attendance input
- `GET /guru/kelas` - My classes

### Siswa Routes
- `GET /siswa/dashboard` - Student dashboard
- `GET /siswa/nilai` - View grades
- `GET /siswa/rapor` - View report card
- `GET /siswa/cv` - CV builder

### Orang Tua Routes
- `GET /orangtua/dashboard` - Parent dashboard
- `GET /orangtua/nilai` - Child's grades
- `GET /orangtua/rapor` - Child's report card

### Kepala Sekolah Routes
- `GET /kepsek/dashboard` - Principal dashboard
- `GET /kepsek/approval` - Rapor approval
- `GET /kepsek/rekap` - Reports & analytics

## Database Schema

Main tables include:
- `users` - User accounts with roles
- `gurus` - Teacher profiles
- `siswas` - Student profiles
- `kelas` - Classes
- `nilais` - Grades with auto-calculated values
- `absensi` - Attendance records
- `rapors` - Report cards
- `cv_profiles`, `cv_pendidikan`, `cv_organisasi`, etc. - Student CV data
- `audit_logs` - System activity logging

## Grade Calculation

Grades are automatically calculated based on these formulas:

**KI-3 (Pengetahuan):**
```
nilai_pengetahuan = (rata_harian × 2 + uts + uas × 2) ÷ 5
```

**KI-4 (Keterampilan):**
```
nilai_keterampilan = avg(praktik, proyek, portofolio)
```

**Nilai Akhir:**
```
nilai_akhir = (nilai_pengetahuan + nilai_keterampilan) ÷ 2
```

**Predikat:**
- A: ≥ 90
- B: 75-89
- C: 60-74
- D: < 60

## Rapor Approval Workflow

1. **Guru** inputs grades (Draft status)
2. **Guru** submits grades (Submitted status)
3. **Wali Kelas** reviews (Processed status)
4. **Kepala Sekolah** approves (Waiting for signature)
5. **PDF generated** and published (Published status)

## Development

### Build CSS (if using CSS files)
```bash
npm run build:css
```

### Watch CSS
```bash
npm run watch:css
```

### Run with nodemon
```bash
npm run dev
```

## Security Features

- CSRF protection on all forms
- Input validation & sanitization
- Parameterized SQL queries (prevents injection)
- Password hashing with bcryptjs (10 rounds)
- Session-based authentication
- Account lockout after 5 failed login attempts
- Comprehensive audit logging
- Rate limiting on login endpoint

## Future Enhancements

- Email notifications for approvals
- Real-time notifications
- SMS alerts for parents
- Advanced analytics & reporting
- Mobile app
- API documentation

## License

MIT

## Support

For issues or questions, please contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: April 2026
