const Book = require('../models/book.model');
const { Op } = require('sequelize');

const BookService = {
  createBook: async (data) => {
    // Initial available_copies = total_copies
    const bookData = {
      ...data,
      available_copies: data.total_copies
    };
    return await Book.create(bookData);
  },

  getAllBooks: async (filters = {}) => {
    const where = {};
    if (filters.title) where.title = { [Op.like]: `%${filters.title}%` };
    if (filters.author) where.author = { [Op.like]: `%${filters.author}%` };
    if (filters.category) where.category = filters.category;
    
    return await Book.findAll({ where, order: [['created_at', 'DESC']] });
  },

  getBookById: async (id) => {
    return await Book.findByPk(id);
  },

  updateBook: async (id, data) => {
    const book = await Book.findByPk(id);
    if (!book) throw new Error('Book not found');

    // If total_copies is updated, we need to adjust available_copies carefully
    if (data.total_copies !== undefined) {
      const difference = data.total_copies - book.total_copies;
      data.available_copies = book.available_copies + difference;
      
      if (data.available_copies < 0) {
        throw new Error('Total copies cannot be less than currently issued copies');
      }
    }

    return await book.update(data);
  },

  deleteBook: async (id) => {
    const book = await Book.findByPk(id);
    if (!book) throw new Error('Book not found');
    
    // Check if any copies are issued
    if (book.available_copies < book.total_copies) {
      throw new Error('Cannot delete book with active issues');
    }
    
    return await book.destroy();
  }
};

module.exports = BookService;
