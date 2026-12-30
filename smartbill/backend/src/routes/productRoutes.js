const express = require('express');
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { idParamValidation } = require('../validators/masterValidator');
const {
  createProductValidation,
  updateProductValidation,
} = require('../validators/productValidator');

const router = express.Router();

router.use(authMiddleware);

router.get('/', roleMiddleware('Admin', 'Staff'), productController.listProducts);
router.get('/:id', roleMiddleware('Admin', 'Staff'), idParamValidation, validateMiddleware, productController.getProductById);

router.post('/', roleMiddleware('Admin'), createProductValidation, validateMiddleware, productController.createProduct);
router.patch('/:id', roleMiddleware('Admin'), updateProductValidation, validateMiddleware, productController.updateProduct);
router.patch('/:id/deactivate', roleMiddleware('Admin'), idParamValidation, validateMiddleware, productController.deactivateProduct);

module.exports = router;
