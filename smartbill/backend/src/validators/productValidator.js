const { body, param } = require('express-validator');

const HSN_SAC_REGEX = /^[0-9]{4,8}$/;

const createProductValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ max: 200 }),
  body('sku').optional({ nullable: true }).trim().isLength({ max: 80 }),
  body('hsn_sac_code')
    .trim()
    .matches(HSN_SAC_REGEX)
    .withMessage('HSN/SAC code must be 4 to 8 digits'),
  body('unit').optional().trim().notEmpty().isLength({ max: 30 }),
  body('sale_price')
    .isFloat({ min: 0 })
    .withMessage('sale_price must be a non-negative number'),
  body('purchase_price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('purchase_price must be a non-negative number'),
  body('current_stock')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('current_stock must be a non-negative number'),
  body('reorder_level')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('reorder_level must be a non-negative number'),
];

const updateProductValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid product id is required'),
  body('name').optional().trim().notEmpty().isLength({ max: 200 }),
  body('sku').optional({ nullable: true }).trim().isLength({ max: 80 }),
  body('hsn_sac_code')
    .optional()
    .trim()
    .matches(HSN_SAC_REGEX)
    .withMessage('HSN/SAC code must be 4 to 8 digits'),
  body('unit').optional().trim().notEmpty().isLength({ max: 30 }),
  body('sale_price').optional().isFloat({ min: 0 }).withMessage('sale_price must be non-negative'),
  body('purchase_price').optional().isFloat({ min: 0 }).withMessage('purchase_price must be non-negative'),
  body('reorder_level').optional().isFloat({ min: 0 }).withMessage('reorder_level must be non-negative'),
  body('is_active').optional().isBoolean(),
];

module.exports = {
  createProductValidation,
  updateProductValidation,
};
