const express = require('express');
const { body, param } = require('express-validator');
const purchaseController = require('../controllers/purchaseController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('Admin', 'Staff'));

const createPurchaseValidation = [
  body('bill_number').trim().notEmpty().withMessage('bill_number is required').isLength({ max: 60 }),
  body('party_id').isInt({ min: 1 }).withMessage('Valid party_id is required'),
  body('purchase_date').isISO8601().withMessage('Valid purchase_date is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one purchase item is required'),
  body('items.*.product_id').isInt({ min: 1 }).withMessage('Valid product_id is required'),
  body('items.*.quantity').isFloat({ gt: 0 }).withMessage('quantity must be greater than 0'),
  body('items.*.unit_price').optional().isFloat({ min: 0 }),
  body('items.*.discount').optional().isFloat({ min: 0 }),
  body('items.*.itc_status').optional().isIn(['eligible', 'ineligible', 'under_review']),
];

router.post('/', createPurchaseValidation, validateMiddleware, purchaseController.createPurchase);
router.get('/', purchaseController.listPurchases);
router.get('/:id', param('id').isInt({ min: 1 }), validateMiddleware, purchaseController.getPurchaseById);

module.exports = router;
