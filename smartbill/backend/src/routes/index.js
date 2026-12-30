const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const businessSettingsRoutes = require('./businessSettingsRoutes');
const partyRoutes = require('./partyRoutes');
const productRoutes = require('./productRoutes');
const gstRoutes = require('./gstRoutes');
const invoiceRoutes = require('./invoiceRoutes');
const purchaseRoutes = require('./purchaseRoutes');
const inventoryRoutes = require('./inventoryRoutes');
const expenseRoutes = require('./expenseRoutes');
const reportRoutes = require('./reportRoutes');
const newsRoutes = require('./newsRoutes');
const schemeRoutes = require('./schemeRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/business-settings', businessSettingsRoutes);
router.use('/parties', partyRoutes);
router.use('/products', productRoutes);
router.use('/gst-rates', gstRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/purchases', purchaseRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/expenses', expenseRoutes);
router.use('/reports', reportRoutes);
router.use('/news', newsRoutes);
router.use('/schemes', schemeRoutes);

module.exports = router;
