const express = require('express');
const router = express.Router();
const BookController = require('../controllers/book.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');
const allowRoles = require('../../../middlewares/role.middleware');

// Public/Authenticated GET routes
router.get('/', authMiddleware, BookController.getAll);
router.get('/:id', authMiddleware, BookController.getById);

// Protected Write routes (only super-admin & library)
router.post('/', authMiddleware, allowRoles('super-admin', 'library'), BookController.create);
router.patch('/:id', authMiddleware, allowRoles('super-admin', 'library'), BookController.update);
router.delete('/:id', authMiddleware, allowRoles('super-admin', 'library'), BookController.delete);

module.exports = router;
