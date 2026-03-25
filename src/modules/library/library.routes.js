const express = require('express');
const router = express.Router();
const bookRoutes = require('./routes/book.routes');
const issueRoutes = require('./routes/issue.routes');

// Mount sub-routes
router.use('/books', bookRoutes);
router.use('/', issueRoutes); // This handles issues, returns, fines, and overdue

module.exports = router;
