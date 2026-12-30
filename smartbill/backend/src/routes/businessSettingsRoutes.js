const express = require('express');
const businessSettingsController = require('../controllers/businessSettingsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { businessSettingsValidation } = require('../validators/masterValidator');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('Admin'));

router.get('/', businessSettingsController.getBusinessSettings);
router.put('/', businessSettingsValidation, validateMiddleware, businessSettingsController.upsertBusinessSettings);

module.exports = router;
