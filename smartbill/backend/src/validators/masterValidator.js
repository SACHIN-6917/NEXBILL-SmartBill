const { body, param } = require('express-validator');

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const STATE_CODE_REGEX = /^[0-9]{2}$/;
const HSN_SAC_REGEX = /^[0-9]{4,8}$/;

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid numeric id is required'),
];

const businessSettingsValidation = [
  body('business_name').trim().notEmpty().withMessage('business_name is required').isLength({ max: 200 }),
  body('gstin')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .toUpperCase()
    .matches(GSTIN_REGEX)
    .withMessage('Invalid GSTIN format'),
  body('state_code')
    .trim()
    .matches(STATE_CODE_REGEX)
    .withMessage('state_code must be a 2-digit code'),
  body('address').optional({ nullable: true }).isString(),
  body('phone').optional({ nullable: true }).trim().isLength({ max: 20 }),
  body('email').optional({ nullable: true, checkFalsy: true }).isEmail().normalizeEmail(),
  body('invoice_prefix').optional().trim().notEmpty().isLength({ max: 20 }),
  body('financial_year_start_month').optional().isInt({ min: 1, max: 12 }),
];

const createPartyValidation = [
  body('name').trim().notEmpty().withMessage('Party name is required').isLength({ max: 200 }),
  body('type').isIn(['customer', 'supplier', 'both']).withMessage('type must be customer, supplier, or both'),
  body('gstin')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .toUpperCase()
    .matches(GSTIN_REGEX)
    .withMessage('Invalid GSTIN format'),
  body('state_code')
    .trim()
    .matches(STATE_CODE_REGEX)
    .withMessage('state_code must be a 2-digit code'),
  body('phone').optional({ nullable: true }).trim().isLength({ max: 20 }),
  body('email').optional({ nullable: true, checkFalsy: true }).isEmail().normalizeEmail(),
  body('address').optional({ nullable: true }).isString(),
];

const updatePartyValidation = [
  ...idParamValidation,
  body('name').optional().trim().notEmpty().isLength({ max: 200 }),
  body('type').optional().isIn(['customer', 'supplier', 'both']),
  body('gstin')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .toUpperCase()
    .matches(GSTIN_REGEX)
    .withMessage('Invalid GSTIN format'),
  body('state_code')
    .optional()
    .trim()
    .matches(STATE_CODE_REGEX)
    .withMessage('state_code must be a 2-digit code'),
  body('phone').optional({ nullable: true }).trim().isLength({ max: 20 }),
  body('email').optional({ nullable: true, checkFalsy: true }).isEmail().normalizeEmail(),
  body('address').optional({ nullable: true }).isString(),
  body('is_active').optional().isBoolean(),
];

const createGstRateValidation = [
  body('hsn_sac_code')
    .trim()
    .matches(HSN_SAC_REGEX)
    .withMessage('HSN/SAC code must be 4 to 8 digits'),
  body('rate').isFloat({ min: 0, max: 100 }).withMessage('rate must be between 0 and 100'),
  body('effective_from').isISO8601().withMessage('effective_from must be a valid YYYY-MM-DD date'),
  body('effective_to')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('effective_to must be a valid YYYY-MM-DD date'),
  body('source_note').trim().notEmpty().withMessage('source_note is required'),
];

const updateGstRateValidation = [
  ...idParamValidation,
  body('hsn_sac_code').optional().trim().matches(HSN_SAC_REGEX),
  body('rate').optional().isFloat({ min: 0, max: 100 }),
  body('effective_from').optional().isISO8601(),
  body('effective_to').optional({ nullable: true }).isISO8601(),
  body('source_note').optional().trim().notEmpty(),
];

module.exports = {
  idParamValidation,
  businessSettingsValidation,
  createPartyValidation,
  updatePartyValidation,
  createGstRateValidation,
  updateGstRateValidation,
};
