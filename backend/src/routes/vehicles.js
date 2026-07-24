const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getVehicles, getVehicle, createVehicle, updateVehicle, deleteVehicle, getExpiryAlerts } = require('../controllers/vehicleController');

router.use(protect);
router.get('/alerts/expiry', getExpiryAlerts);
router.route('/').get(getVehicles).post(createVehicle);
router.route('/:id').get(getVehicle).put(updateVehicle).delete(authorize('admin', 'manager'), deleteVehicle);

module.exports = router;
