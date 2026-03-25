const sequelize = require('../../../config/database');
const BookIssue = require('../models/issue.model');
const Book = require('../models/book.model');
const User = require('../../users/user.model');

const IssueService = {
  issueBook: async ({ book_id, user_id, issue_date, due_date }) => {
    const transaction = await sequelize.transaction();
    try {
      // 1. Check if book exists and has available copies
      const book = await Book.findByPk(book_id, { transaction });
      if (!book) throw new Error('Book not found');
      if (book.available_copies <= 0) throw new Error('Book not available for issue');

      // 2. Check if user exists
      const user = await User.findByPk(user_id, { transaction });
      if (!user) throw new Error('User not found');

      // 3. Optional: Check if user already has max books (e.g., 3)
      const activeIssuesCount = await BookIssue.count({
        where: { user_id, status: 'issued' },
        transaction
      });
      if (activeIssuesCount >= 3) {
        throw new Error('User has already issued the maximum number of books (3)');
      }

      // 4. Create the issue record
      const issue = await BookIssue.create({
        book_id,
        user_id,
        issue_date,
        due_date,
        status: 'issued'
      }, { transaction });

      // 5. Decrement available copies
      await book.decrement('available_copies', { by: 1, transaction });

      await transaction.commit();
      return issue;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  getAllIssues: async (filters = {}) => {
    const where = {};
    if (filters.status) where.status = filters.status;
    if (filters.user_id) where.user_id = filters.user_id;

    return await BookIssue.findAll({
      where,
      include: [
        { model: Book, as: 'book', attributes: ['title', 'author', 'isbn'] },
        { model: User, as: 'user', attributes: ['name', 'email'] }
      ],
      order: [['created_at', 'DESC']]
    });
  },

  getIssueById: async (id) => {
    return await BookIssue.findByPk(id, {
      include: [
        { model: Book, as: 'book' },
        { model: User, as: 'user', attributes: ['name', 'email'] }
      ]
    });
  }
};

module.exports = IssueService;
