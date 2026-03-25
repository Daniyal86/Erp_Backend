const FineService = require('../services/fine.service');

const FineController = {
  getFines: async (req, res) => {
    try {
      const fines = await FineService.getFines(req.query);
      res.json({
        success: true,
        message: 'Fines fetched successfully',
        data: fines
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  pay: async (req, res) => {
    try {
      const fine = await FineService.payFine(req.params.id);
      res.json({
        success: true,
        message: 'Fine paid successfully',
        data: fine
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = FineController;
