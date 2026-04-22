const express = require('express');
const router = express.Router();
const raporController = require('../controllers/raporController');
const { isAuthenticated, hasRole } = require('../middleware/auth');

// Guru Wali Kelas routes
router.get('/guru', isAuthenticated, hasRole('guru'), raporController.getClassRaporStatus);
router.get('/guru/kelas/:kelasId', isAuthenticated, hasRole('guru'), raporController.getClassRaporList);
router.get('/guru/:raporId', isAuthenticated, hasRole('guru'), raporController.getRaporDetail);
router.post('/guru/:raporId/update', isAuthenticated, hasRole('guru'), raporController.postUpdateRapor);
router.post('/guru/:raporId/submit', isAuthenticated, hasRole('guru'), raporController.postSubmitRapor);

// Kepala Sekolah routes
router.get('/kepsek/approval', isAuthenticated, hasRole('kepsek'), raporController.getPendingApprovals);
router.post('/kepsek/:raporId/approve', isAuthenticated, hasRole('kepsek'), raporController.postApproveRapor);
router.post('/kepsek/:raporId/reject', isAuthenticated, hasRole('kepsek'), raporController.postRejectRapor);

// Siswa routes
router.get('/siswa', isAuthenticated, hasRole('siswa'), raporController.getSiswaRapor);

// Download route (accessible to siswa, orangtua, guru, kepsek)
router.get('/:raporId/download', isAuthenticated, raporController.downloadRapor);

module.exports = router;
