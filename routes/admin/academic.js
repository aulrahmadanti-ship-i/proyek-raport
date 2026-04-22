const express = require('express');
const router = express.Router();
const academicController = require('../../controllers/academicController');
const { isAuthenticated, hasRole } = require('../../middleware/auth');

// All routes require admin authentication
router.use(isAuthenticated, hasRole('admin'));

// ========== TAPEL Routes ==========
router.get('/tapel', academicController.getTapelList);
router.get('/tapel/create', academicController.getTapelCreate);
router.post('/tapel/create', academicController.postTapelCreate);
router.get('/tapel/:id/edit', academicController.getTapelEdit);
router.post('/tapel/:id/edit', academicController.postTapelEdit);
router.get('/tapel/:id/delete', academicController.deleteTapel);

// ========== MAPEL Routes ==========
router.get('/mapel', academicController.getMapelList);
router.get('/mapel/create', academicController.getMapelCreate);
router.post('/mapel/create', academicController.postMapelCreate);
router.get('/mapel/:id/edit', academicController.getMapelEdit);
router.post('/mapel/:id/edit', academicController.postMapelEdit);
router.get('/mapel/:id/delete', academicController.deleteMapel);

// ========== KELAS Routes ==========
router.get('/kelas', academicController.getKelasList);
router.get('/kelas/create', academicController.getKelasCreate);
router.post('/kelas/create', academicController.postKelasCreate);
router.get('/kelas/:id/edit', academicController.getKelasEdit);
router.post('/kelas/:id/edit', academicController.postKelasEdit);
router.get('/kelas/:id/delete', academicController.deleteKelas);

module.exports = router;
