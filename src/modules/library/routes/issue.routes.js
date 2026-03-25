const express = require('express');
const router = express.Router();
const IssueController = require('../controllers/issue.controller');
const ReturnController = require('../controllers/return.controller');
const FineController = require('../controllers/fine.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');
const allowRoles = require('../../../middlewares/role.middleware');

// Issue Routes
router.post('/', authMiddleware, allowRoles('super-admin', 'library'), IssueController.create);
router.get('/', authMiddleware, IssueController.getAll);
router.get('/:id', authMiddleware, IssueController.getById);

// Return Routes
router.post('/returns/:issueId', authMiddleware, allowRoles('super-admin', 'library'), ReturnController.processReturn);

// Fine Routes
router.get('/fines', authMiddleware, FineController.getFines);
router.post('/fines/pay/:id', authMiddleware, allowRoles('super-admin', 'library'), FineController.pay);

// Overdue tracking
router.get('/overdue', authMiddleware, async (req, res) => {
  try {
    const { Op } = require('sequelize');
    const BookIssue = require('../models/issue.model');
    const Book = require('../models/book.model');
    const User = require('../../users/user.model');
    
    const overdue = await BookIssue.findAll({
      where: {
        status: 'issued',
        due_date: { [Op.lt]: new Date().toISOString().split('T')[0] }
      },
      include: [
        { model: Book, as: 'book', attributes: ['title', 'isbn'] },
        { model: User, as: 'user', attributes: ['name', 'email'] }
      ]
    });
    
    res.json({
      success: true,
      message: 'Overdue books fetched successfully',
      data: overdue
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
