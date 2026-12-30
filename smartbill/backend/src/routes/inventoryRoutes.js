const express = require('express');
const { body } = require('express-validator');
const inventoryController = require('../controllers/inventoryController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('Admin', 'Staff'));

const adjustValidation = [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product_id is required'),
  body('quantity')
    .isFloat()
    .custom((val) => Number(val) !== 0)
    .withMessage('quantity must be non-zero'),
  body('reason').trim().notEmpty().withMessage('reason is required for stock adjustments'),
];

router.get('/', inventoryController.listInventory);
router.get('/movements', inventoryController.listMovements);
router.post('/adjust', adjustValidation, validateMiddleware, inventoryController.adjustStock);

module.exports = router;
