const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getVendors, getVendor, createVendor, updateVendor, deleteVendor, getVendorLedger } = require('../controllers/vendorController');

router.use(protect);
router.route('/').get(getVendors).post(createVendor);
router.route('/:id').get(getVendor).put(updateVendor).delete(authorize('admin', 'manager'), deleteVendor);
router.get('/:id/ledger', getVendorLedger);

module.exports = router;
