const express = require('express');
const { body, param } = require('express-validator');
const expenseController = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/categories', roleMiddleware('Admin', 'Staff'), expenseController.listCategories);
router.post(
  '/categories',
  roleMiddleware('Admin'),
  [body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 100 })],
  validateMiddleware,
  expenseController.createCategory
);

router.post(
  '/',
  roleMiddleware('Admin', 'Staff'),
  [
    body('category_id').isInt({ min: 1 }).withMessage('Valid category_id is required'),
    body('expense_date').isISO8601().withMessage('Valid expense_date is required'),
    body('amount').isFloat({ gt: 0 }).withMessage('amount must be greater than 0'),
    body('payment_mode').optional({ nullable: true }).trim().isLength({ max: 50 }),
    body('description').optional({ nullable: true }).isString(),
  ],
  validateMiddleware,
  expenseController.createExpense
);

router.get('/', roleMiddleware('Admin', 'Staff'), expenseController.listExpenses);
router.get(
  '/:id',
  roleMiddleware('Admin', 'Staff'),
  param('id').isInt({ min: 1 }),
  validateMiddleware,
  expenseController.getExpenseById
);

module.exports = router;
