const express = require('express');
const router = express.Router();
const absensiController = require('../controllers/absensiController');
const { isAuthenticated, hasRole } = require('../middleware/auth');

// Guru routes
router.get('/guru', isAuthenticated, hasRole('guru'), absensiController.getAttendanceInput);
router.get('/guru/form/:kelasId', isAuthenticated, hasRole('guru'), absensiController.getAttendanceForm);
router.post('/guru/save', isAuthenticated, hasRole('guru'), absensiController.postSaveAttendance);

// Siswa routes
router.get('/siswa', isAuthenticated, hasRole('siswa'), absensiController.getSiswaAttendance);

// Orangtua routes
router.get('/orangtua', isAuthenticated, hasRole('orangtua'), absensiController.getOrangtuaAttendance);

// Admin/Kepsek routes
router.get('/report', isAuthenticated, (req, res, next) => {
  if (req.session.user.role_slug === 'admin' || req.session.user.role_slug === 'kepsek') {
    return next();
  }
  res.status(403).render('errors/403');
}, absensiController.getAttendanceReport);

module.exports = router;
