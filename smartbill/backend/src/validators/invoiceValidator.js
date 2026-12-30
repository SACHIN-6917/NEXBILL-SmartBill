const { body, param } = require('express-validator');

const createInvoiceValidation = [
  body('party_id').isInt({ min: 1 }).withMessage('Valid party_id is required'),
  body('invoice_date').isISO8601().withMessage('Valid invoice_date (YYYY-MM-DD) is required'),
  body('place_of_supply')
    .optional({ nullable: true })
    .trim()
    .matches(/^[0-9]{2}$/)
    .withMessage('place_of_supply must be a 2-digit state code'),
  body('invoice_number').optional({ nullable: true }).trim().isLength({ max: 50 }),
  body('notes').optional({ nullable: true }).isString(),
  body('items').isArray({ min: 1 }).withMessage('At least one invoice item is required'),
  body('items.*.product_id').isInt({ min: 1 }).withMessage('Valid product_id is required'),
  body('items.*.quantity').isFloat({ gt: 0 }).withMessage('quantity must be greater than 0'),
  body('items.*.unit_price').optional().isFloat({ min: 0 }).withMessage('unit_price must be non-negative'),
  body('items.*.discount').optional().isFloat({ min: 0 }).withMessage('discount must be non-negative'),
];

const invoiceIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid invoice id is required'),
];

module.exports = {
  createInvoiceValidation,
  invoiceIdValidation,
};
