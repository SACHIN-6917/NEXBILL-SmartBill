const express = require('express');
const { query } = require('express-validator');
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('Admin', 'Staff'));

router.get(
  '/gst-summary',
  [
    query('year').isInt({ min: 2000, max: 2100 }).withMessage('Valid year is required'),
    query('month').isInt({ min: 1, max: 12 }).withMessage('Valid month (1-12) is required'),
  ],
  validateMiddleware,
  reportController.gstSummary
);

router.get('/sales', reportController.salesReport);
router.get('/purchases', reportController.purchaseReport);
router.get('/expenses', reportController.expenseReport);
router.get('/low-stock', reportController.lowStockReport);
router.get('/profit-loss', reportController.profitLossReport);

module.exports = router;
