const express = require('express');
const router = express.Router();
const userController = require('./user.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const allowRoles = require('../../middlewares/role.middleware');

// Protected Routes
router.use(authMiddleware);

// Admin only routes for user management
router.get('/', allowRoles('super-admin'), userController.getAllUsers);
router.post('/bulk-import-faculty', allowRoles('super-admin'), userController.bulkImportFaculty);
router.post('/', allowRoles('super-admin'), userController.createUser);
router.get('/:id', allowRoles('super-admin'), userController.getUserById);
router.patch('/:id', allowRoles('super-admin'), userController.updateUser);
router.delete('/:id', allowRoles('super-admin'), userController.deleteUser);

module.exports = router;
