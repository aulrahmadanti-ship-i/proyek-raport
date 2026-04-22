const express = require('express');
const router = express.Router();
const guruManagementController = require('../../controllers/guruManagementController');
const { isAuthenticated, hasRole } = require('../../middleware/auth');

// All routes require admin authentication
router.use(isAuthenticated, hasRole('admin'));

// Guru list
router.get('/', guruManagementController.getList);

// Guru edit & delete
router.get('/:id/edit', guruManagementController.getEdit);
router.post('/:id/edit', guruManagementController.postEdit);
router.get('/:id/delete', guruManagementController.delete);

module.exports = router;
