require('dotenv').config();

const express = require('express');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

// Trust proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https:"],
    }
  }
}));

// Compression
app.use(compression());

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Session configuration
const sessionConfig = {
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
};

app.use(session(sessionConfig));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Middleware to expose user to views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.moment = require('moment');
  require('moment').locale('id');
  next();
});

// Auth middleware
const { isAuthenticated, hasRole } = require('./middleware/auth');

// Routes
app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect(`/${req.session.user.role_slug}/dashboard`);
  }
  res.render('index');
});

app.use('/auth', require('./routes/auth'));
app.get('/login', require('./controllers/authController').getLogin);
app.post('/login', require('./controllers/authController').postLogin);
app.get('/logout', require('./controllers/authController').getLogout);

// Admin routes
app.get('/admin/dashboard', isAuthenticated, hasRole('admin'), require('./controllers/adminController').getDashboard);
app.use('/admin/users', require('./routes/admin/users'));
app.use('/admin/guru', require('./routes/admin/guru'));
app.use('/admin/siswa', require('./routes/admin/siswa'));
app.use('/admin', require('./routes/admin/academic'));

// Guru routes
app.get('/guru/dashboard', isAuthenticated, hasRole('guru'), require('./controllers/guruController').getDashboard);
app.use('/guru/rapor', require('./routes/rapor'));
app.use('/guru/absensi', require('./routes/absensi'));

// Siswa routes
app.get('/siswa/dashboard', isAuthenticated, hasRole('siswa'), require('./controllers/siswaController').getDashboard);
app.use('/siswa/rapor', require('./routes/rapor'));
app.use('/siswa/absensi', require('./routes/absensi'));

// Orangtua routes
app.get('/orangtua/dashboard', isAuthenticated, hasRole('orangtua'), require('./controllers/orangtuaController').getDashboard);
app.use('/orangtua/rapor', require('./routes/rapor'));
app.use('/orangtua/absensi', require('./routes/absensi'));

// Kepala Sekolah routes
app.get('/kepsek/dashboard', isAuthenticated, hasRole('kepsek'), require('./controllers/kepsekController').getDashboard);
app.use('/kepsek/rapor', require('./routes/rapor'));
app.use('/kepsek/absensi', require('./routes/absensi'));

// Reports and management
app.use('/rapor', require('./routes/rapor'));
app.use('/absensi', require('./routes/absensi'));

// 404 handler
app.use((req, res) => {
  res.status(404).render('errors/404');
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('errors/500', { error: err });
});

// Start server
app.listen(PORT, () => {
  console.log(`E-Raport Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
