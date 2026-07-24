const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getTrips, getTrip, createTrip, updateTrip, deleteTrip, updateTripStatus } = require('../controllers/tripController');

router.use(protect);
router.route('/').get(getTrips).post(createTrip);
router.route('/:id').get(getTrip).put(updateTrip).delete(authorize('admin', 'manager'), deleteTrip);
router.patch('/:id/status', updateTripStatus);

module.exports = router;
