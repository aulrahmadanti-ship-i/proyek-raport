const express = require('express');
const router = express.Router();
const siswaManagementController = require('../../controllers/siswaManagementController');
const { isAuthenticated, hasRole } = require('../../middleware/auth');

// All routes require admin authentication
router.use(isAuthenticated, hasRole('admin'));

// Siswa list
router.get('/', siswaManagementController.getList);

// Siswa edit & delete
router.get('/:id/edit', siswaManagementController.getEdit);
router.post('/:id/edit', siswaManagementController.postEdit);
router.get('/:id/delete', siswaManagementController.delete);

module.exports = router;
