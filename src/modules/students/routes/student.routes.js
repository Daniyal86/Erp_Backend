const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');
const allowRoles = require('../../../middlewares/role.middleware');

// Protect all student routes
router.use(authMiddleware);

router.get('/', allowRoles('super-admin', 'admin'), studentController.getStudents);
router.post('/enroll', allowRoles('super-admin', 'admin'), studentController.enrollStudent);
router.post('/bulk-enroll', allowRoles('super-admin', 'admin'), studentController.bulkEnrollStudents);
router.get('/:id', allowRoles('super-admin', 'admin'), studentController.getStudentById);
router.delete('/:id', allowRoles('super-admin'), studentController.deleteStudent);

module.exports = router;
