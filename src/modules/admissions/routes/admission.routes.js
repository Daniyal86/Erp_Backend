const express = require('express');
const router = express.Router();
const AdmissionController = require('../controllers/admission.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');
const allowRoles = require('../../../middlewares/role.middleware');

// Public/Authenticated GET routes
router.get('/applications', authMiddleware, AdmissionController.getAllApplications);
router.get('/applications/:id', authMiddleware, AdmissionController.getApplicationById);
router.get('/courses', authMiddleware, AdmissionController.getCourses);

// Admin only routes
router.patch('/applications/:id/approve', authMiddleware, allowRoles('super-admin'), AdmissionController.approveApplication);
router.patch('/applications/:id/reject', authMiddleware, allowRoles('super-admin'), AdmissionController.rejectApplication);

module.exports = router;
