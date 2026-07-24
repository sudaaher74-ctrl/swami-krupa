const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const { paginate } = require('../utils/queryBuilder');

// @desc  Get all trips
// @route GET /api/trips
const getTrips = async (req, res, next) => {
  try {
    const populate = [
      { path: 'customer', select: 'customerName companyName phone' },
      { path: 'vendor', select: 'vendorName companyName mobile' },
      { path: 'vehicle', select: 'vehicleNumber vehicleType capacity' },
      { path: 'driver', select: 'driverName mobile' },
    ];

    // Build base query
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.customer) filter.customer = req.query.customer;
    if (req.query.vehicle) filter.vehicle = req.query.vehicle;
    if (req.query.driver) filter.driver = req.query.driver;
    if (req.query.startDate && req.query.endDate) {
      filter.bookingDate = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate),
      };
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    let query = Trip.find(filter).populate(populate).sort('-bookingDate').skip(skip).limit(limit);
    if (req.query.search) {
      query = Trip.find({ ...filter, $text: { $search: req.query.search } }).populate(populate).skip(skip).limit(limit);
    }

    const [data, total] = await Promise.all([query.lean(), Trip.countDocuments(filter)]);

    res.status(200).json({
      success: true,
      data,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) { next(err); }
};

// @desc  Get single trip
// @route GET /api/trips/:id
const getTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('customer vendor vehicle driver invoice');
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found.' });
    res.status(200).json({ success: true, data: trip });
  } catch (err) { next(err); }
};

// @desc  Create trip
// @route POST /api/trips
const createTrip = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const trip = await Trip.create(req.body);

    // Update vehicle and driver status
    await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'on_trip' });
    await Driver.findByIdAndUpdate(trip.driver, { status: 'on_trip' });

    const populated = await Trip.findById(trip._id).populate('customer vendor vehicle driver');
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

// @desc  Update trip
// @route PUT /api/trips/:id
const updateTrip = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const oldTrip = await Trip.findById(req.params.id);
    const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    }).populate('customer vendor vehicle driver');
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found.' });

    // If status changed to completed/cancelled, free up vehicle and driver
    if (req.body.status && ['completed', 'cancelled'].includes(req.body.status)) {
      await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'available' });
      await Driver.findByIdAndUpdate(trip.driver, { status: 'available' });
    }

    res.status(200).json({ success: true, data: trip });
  } catch (err) { next(err); }
};

// @desc  Delete trip (soft)
// @route DELETE /api/trips/:id
const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found.' });

    if (trip.status === 'running') {
      return res.status(400).json({ success: false, message: 'Cannot delete a running trip.' });
    }

    await Trip.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Trip deleted successfully.' });
  } catch (err) { next(err); }
};

// @desc  Update trip status
// @route PATCH /api/trips/:id/status
const updateTripStatus = async (req, res, next) => {
  try {
    const { status, cancelReason, actualDeliveryDate } = req.body;
    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      { status, cancelReason, actualDeliveryDate, updatedBy: req.user._id },
      { new: true }
    ).populate('customer vehicle driver');

    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found.' });

    if (['completed', 'cancelled'].includes(status)) {
      await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'available' });
      await Driver.findByIdAndUpdate(trip.driver, { status: 'available' });
    }
    if (status === 'running') {
      await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'on_trip' });
      await Driver.findByIdAndUpdate(trip.driver, { status: 'on_trip' });
    }

    res.status(200).json({ success: true, data: trip });
  } catch (err) { next(err); }
};

module.exports = { getTrips, getTrip, createTrip, updateTrip, deleteTrip, updateTripStatus };
