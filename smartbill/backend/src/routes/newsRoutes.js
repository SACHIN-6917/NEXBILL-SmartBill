const express = require('express');
const { body, param } = require('express-validator');
const newsController = require('../controllers/newsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', roleMiddleware('Admin', 'Staff'), newsController.listNews);

router.post(
  '/',
  roleMiddleware('Admin'),
  [
    body('title').trim().notEmpty().isLength({ max: 200 }),
    body('content').trim().notEmpty(),
    body('official_link').trim().isURL().withMessage('official_link must be a valid URL'),
    body('last_verified_date').isISO8601().withMessage('last_verified_date must be a valid YYYY-MM-DD date'),
  ],
  validateMiddleware,
  newsController.createNews
);

router.patch(
  '/:id',
  roleMiddleware('Admin'),
  [
    param('id').isInt({ min: 1 }),
    body('title').optional().trim().notEmpty().isLength({ max: 200 }),
    body('content').optional().trim().notEmpty(),
    body('official_link').optional().trim().isURL(),
    body('last_verified_date').optional().isISO8601(),
    body('is_active').optional().isBoolean(),
  ],
  validateMiddleware,
  newsController.updateNews
);

module.exports = router;
