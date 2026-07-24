const Vehicle = require('../models/Vehicle');
const { paginate } = require('../utils/queryBuilder');

const getVehicles = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.vehicleType) filter.vehicleType = req.query.vehicleType;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      Vehicle.find(filter).populate('driverAssigned', 'driverName mobile').sort('-createdAt').skip(skip).limit(limit).lean(),
      Vehicle.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('driverAssigned');
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    res.status(200).json({ success: true, data: vehicle });
  } catch (err) { next(err); }
};

const createVehicle = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({ success: true, data: vehicle });
  } catch (err) { next(err); }
};

const updateVehicle = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('driverAssigned');
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    res.status(200).json({ success: true, data: vehicle });
  } catch (err) { next(err); }
};

const deleteVehicle = async (req, res, next) => {
  try {
    await Vehicle.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Vehicle deleted.' });
  } catch (err) { next(err); }
};

// Get vehicles with expiring documents (next 30 days)
const getExpiryAlerts = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const alertDate = new Date();
    alertDate.setDate(alertDate.getDate() + days);

    const vehicles = await Vehicle.find({
      $or: [
        { insuranceExpiry: { $lte: alertDate, $gte: new Date() } },
        { permitExpiry: { $lte: alertDate, $gte: new Date() } },
        { fitnessExpiry: { $lte: alertDate, $gte: new Date() } },
        { pucExpiry: { $lte: alertDate, $gte: new Date() } },
      ],
    }).select('vehicleNumber insuranceExpiry permitExpiry fitnessExpiry pucExpiry status').lean();

    res.status(200).json({ success: true, data: vehicles });
  } catch (err) { next(err); }
};

module.exports = { getVehicles, getVehicle, createVehicle, updateVehicle, deleteVehicle, getExpiryAlerts };
