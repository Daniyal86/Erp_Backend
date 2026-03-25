const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const allowRoles = require('../../middlewares/role.middleware');

// All dashboard routes are protected and admin-only
router.use(authMiddleware);
router.use(allowRoles('super-admin', 'admin'));

router.get('/stats', dashboardController.getDashboardStats);

module.exports = router;
