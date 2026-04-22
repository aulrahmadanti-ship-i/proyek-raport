const express = require('express');
const router = express.Router();
const userController = require('../../controllers/userController');
const { isAuthenticated, hasRole } = require('../../middleware/auth');

// All routes require admin authentication
router.use(isAuthenticated, hasRole('admin'));

// User list & create
router.get('/', userController.getList);
router.get('/create', userController.getCreate);
router.post('/create', userController.postCreate);

// User edit & delete
router.get('/:id/edit', userController.getEdit);
router.post('/:id/edit', userController.postEdit);
router.get('/:id/delete', userController.delete);

module.exports = router;
