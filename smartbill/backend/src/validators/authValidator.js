const { body, param } = require('express-validator');

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

const createUserValidation = [
  body('full_name').trim().notEmpty().withMessage('Full name is required').isLength({ max: 120 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('role')
    .isIn(['Admin', 'Staff'])
    .withMessage('Role must be Admin or Staff'),
];

const updateUserValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid user id is required'),
  body('full_name').optional().trim().notEmpty().isLength({ max: 120 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('password').optional().isString().isLength({ min: 8 }),
  body('role').optional().isIn(['Admin', 'Staff']),
  body('is_active').optional().isBoolean(),
];

const userIdParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid user id is required'),
];

module.exports = {
  loginValidation,
  createUserValidation,
  updateUserValidation,
  userIdParamValidation,
};
