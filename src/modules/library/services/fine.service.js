const Fine = require('../models/fine.model');
const BookIssue = require('../models/issue.model');

const FineService = {
  calculateFine: (dueDate, returnDate) => {
    const due = new Date(dueDate);
    const returned = new Date(returnDate);
    
    // Clear time portions for accurate day calculation
    due.setHours(0, 0, 0, 0);
    returned.setHours(0, 0, 0, 0);

    if (returned <= due) return 0;

    const diffTime = Math.abs(returned - due);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays * 5; // ₹5 per day
  },

  createFine: async ({ issue_id, amount, days_late }) => {
    return await Fine.create({
      issue_id,
      amount,
      days_late,
      status: 'unpaid'
    });
  },

  getFines: async (filters = {}) => {
    const where = {};
    if (filters.status) where.status = filters.status;
    
    return await Fine.findAll({
      where,
      include: [
        { 
          model: BookIssue, 
          as: 'issue',
          include: ['book', 'user']
        }
      ],
      order: [['created_at', 'DESC']]
    });
  },

  payFine: async (id) => {
    const fine = await Fine.findByPk(id);
    if (!fine) throw new Error('Fine not found');
    
    return await fine.update({
      status: 'paid',
      payment_date: new Date()
    });
  }
};

module.exports = FineService;
