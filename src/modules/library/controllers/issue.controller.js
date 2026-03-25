const IssueService = require('../services/issue.service');
const { validateIssue } = require('../validators/issue.validator');

const IssueController = {
  create: async (req, res) => {
    try {
      const { error } = validateIssue(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details.map(d => d.message).join(', ')
        });
      }

      const issue = await IssueService.issueBook(req.body);
      res.status(201).json({
        success: true,
        message: 'Book issued successfully',
        data: issue
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAll: async (req, res) => {
    try {
      const issues = await IssueService.getAllIssues(req.query);
      res.json({
        success: true,
        message: 'Issues fetched successfully',
        data: issues
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getById: async (req, res) => {
    try {
      const issue = await IssueService.getIssueById(req.params.id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }
      res.json({
        success: true,
        message: 'Issue details fetched successfully',
        data: issue
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = IssueController;
