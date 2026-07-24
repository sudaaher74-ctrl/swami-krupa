const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getDrivers, getDriver, createDriver, updateDriver, deleteDriver, getDriverTrips } = require('../controllers/driverController');

router.use(protect);
router.route('/').get(getDrivers).post(createDriver);
router.route('/:id').get(getDriver).put(updateDriver).delete(authorize('admin', 'manager'), deleteDriver);
router.get('/:id/trips', getDriverTrips);

module.exports = router;
