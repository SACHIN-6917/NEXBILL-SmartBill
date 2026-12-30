const express = require('express');
const partyController = require('../controllers/partyController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  idParamValidation,
  createPartyValidation,
  updatePartyValidation,
} = require('../validators/masterValidator');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('Admin', 'Staff'));

router.post('/', createPartyValidation, validateMiddleware, partyController.createParty);
router.get('/', partyController.listParties);
router.get('/:id', idParamValidation, validateMiddleware, partyController.getPartyById);
router.patch('/:id', updatePartyValidation, validateMiddleware, partyController.updateParty);
router.patch('/:id/deactivate', idParamValidation, validateMiddleware, partyController.deactivateParty);

module.exports = router;
