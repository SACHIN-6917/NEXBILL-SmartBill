const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  createUserValidation,
  updateUserValidation,
  userIdParamValidation,
} = require('../validators/authValidator');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('Admin'));

router.post('/', createUserValidation, validateMiddleware, userController.createUser);
router.get('/', userController.listUsers);
router.patch('/:id', updateUserValidation, validateMiddleware, userController.updateUser);
router.patch('/:id/deactivate', userIdParamValidation, validateMiddleware, userController.deactivateUser);
router.post(
  '/:id/reset-password',
  [
    ...userIdParamValidation,
    body('temporary_password').isString().isLength({ min: 8 }).withMessage('temporary_password must be at least 8 characters'),
  ],
  validateMiddleware,
  userController.resetPassword
);

module.exports = router;
