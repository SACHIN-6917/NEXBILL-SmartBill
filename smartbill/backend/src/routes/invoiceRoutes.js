const express = require('express');
const invoiceController = require('../controllers/invoiceController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  createInvoiceValidation,
  invoiceIdValidation,
} = require('../validators/invoiceValidator');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('Admin', 'Staff'));

router.post('/', createInvoiceValidation, validateMiddleware, invoiceController.createInvoice);
router.get('/', invoiceController.listInvoices);
router.get('/:id', invoiceIdValidation, validateMiddleware, invoiceController.getInvoiceById);
router.patch('/:id/cancel', invoiceIdValidation, validateMiddleware, invoiceController.cancelInvoice);

module.exports = router;
