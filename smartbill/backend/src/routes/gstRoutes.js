const express = require('express');
const gstController = require('../controllers/gstController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  idParamValidation,
  createGstRateValidation,
  updateGstRateValidation,
} = require('../validators/masterValidator');

const router = express.Router();

router.use(authMiddleware);

router.get('/', roleMiddleware('Admin', 'Staff'), gstController.listGstRates);
router.get('/:id', roleMiddleware('Admin', 'Staff'), idParamValidation, validateMiddleware, gstController.getGstRateById);

router.post('/', roleMiddleware('Admin'), createGstRateValidation, validateMiddleware, gstController.createGstRate);
router.patch('/:id', roleMiddleware('Admin'), updateGstRateValidation, validateMiddleware, gstController.updateGstRate);

module.exports = router;
