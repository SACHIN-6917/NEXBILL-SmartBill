const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { loginValidation } = require('../validators/authValidator');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Too many login attempts. Please try again later.',
    });
  },
});

router.post('/login', loginLimiter, loginValidation, validateMiddleware, authController.login);
router.post(
  '/register',
  loginLimiter,
  [
    body('full_name').trim().notEmpty().withMessage('Full name is required').isLength({ max: 120 }),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isString().isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  validateMiddleware,
  authController.register
);
router.get('/oauth/:provider', authController.oauthStart);
router.get('/me', authMiddleware, authController.me);
router.post(
  '/change-password',
  authMiddleware,
  [
    body('current_password').isString().notEmpty().withMessage('current_password is required'),
    body('new_password').isString().isLength({ min: 8 }).withMessage('new_password must be at least 8 characters'),
  ],
  validateMiddleware,
  authController.changePassword
);

module.exports = router;
