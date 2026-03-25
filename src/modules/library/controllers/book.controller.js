const BookService = require('../services/book.service');
const { validateBook } = require('../validators/book.validator');

const BookController = {
  create: async (req, res) => {
    try {
      const { error } = validateBook(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details.map(d => d.message).join(', ')
        });
      }

      const book = await BookService.createBook(req.body);
      res.status(201).json({
        success: true,
        message: 'Book created successfully',
        data: book
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAll: async (req, res) => {
    try {
      const books = await BookService.getAllBooks(req.query);
      res.json({
        success: true,
        message: 'Books fetched successfully',
        data: books
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getById: async (req, res) => {
    try {
      const book = await BookService.getBookById(req.params.id);
      if (!book) {
        return res.status(404).json({ success: false, message: 'Book not found' });
      }
      res.json({
        success: true,
        message: 'Book fetched successfully',
        data: book
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  update: async (req, res) => {
    try {
      const book = await BookService.updateBook(req.params.id, req.body);
      res.json({
        success: true,
        message: 'Book updated successfully',
        data: book
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  delete: async (req, res) => {
    try {
      await BookService.deleteBook(req.params.id);
      res.json({
        success: true,
        message: 'Book deleted successfully'
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = BookController;
