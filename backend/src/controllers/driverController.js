const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const { paginate } = require('../utils/queryBuilder');

const getDrivers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      Driver.find(filter).populate('vehicleAssigned', 'vehicleNumber').sort('-createdAt').skip(skip).limit(limit).lean(),
      Driver.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const getDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.params.id).populate('vehicleAssigned');
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found.' });
    res.status(200).json({ success: true, data: driver });
  } catch (err) { next(err); }
};

const createDriver = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const driver = await Driver.create(req.body);
    res.status(201).json({ success: true, data: driver });
  } catch (err) { next(err); }
};

const updateDriver = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found.' });
    res.status(200).json({ success: true, data: driver });
  } catch (err) { next(err); }
};

const deleteDriver = async (req, res, next) => {
  try {
    await Driver.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Driver deleted.' });
  } catch (err) { next(err); }
};

const getDriverTrips = async (req, res, next) => {
  try {
    const trips = await Trip.find({ driver: req.params.id })
      .populate('customer vehicle')
      .sort('-bookingDate')
      .limit(50)
      .lean();
    res.status(200).json({ success: true, data: trips });
  } catch (err) { next(err); }
};

module.exports = { getDrivers, getDriver, createDriver, updateDriver, deleteDriver, getDriverTrips };
