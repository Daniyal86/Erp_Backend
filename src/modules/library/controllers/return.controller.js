const sequelize = require('../../../config/database');
const BookIssue = require('../models/issue.model');
const Book = require('../models/book.model');
const FineService = require('../services/fine.service');

const ReturnController = {
  processReturn: async (req, res) => {
    const { issueId } = req.params;
    const transaction = await sequelize.transaction();

    try {
      // 1. Find the active issue
      const issue = await BookIssue.findByPk(issueId, { transaction });
      if (!issue) throw new Error('Issue record not found');
      if (issue.status === 'returned') throw new Error('Book already returned');

      const today = new Date();
      const returnDate = today.toISOString().split('T')[0];

      // 2. Update issue record
      await issue.update({
        return_date: returnDate,
        status: 'returned'
      }, { transaction });

      // 3. Increment available copies
      const book = await Book.findByPk(issue.book_id, { transaction });
      await book.increment('available_copies', { by: 1, transaction });

      // 4. Check for fine
      let fine = null;
      if (today > new Date(issue.due_date)) {
        const daysLate = Math.ceil((today - new Date(issue.due_date)) / (1000 * 60 * 60 * 24));
        const amount = daysLate * 5;
        
        fine = await FineService.createFine({
          issue_id: issue.id,
          amount,
          days_late: daysLate
        }, { transaction });
      }

      await transaction.commit();

      res.json({
        success: true,
        message: 'Book returned successfully',
        data: {
          issue,
          fine_generated: !!fine,
          fine_amount: fine ? fine.amount : 0
        }
      });
    } catch (error) {
      await transaction.rollback();
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = ReturnController;
