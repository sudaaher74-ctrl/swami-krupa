const Income = require('../models/Income');

const getIncomes = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.customer) filter.customer = req.query.customer;
    if (req.query.startDate && req.query.endDate) {
      filter.date = { $gte: new Date(req.query.startDate), $lte: new Date(req.query.endDate) };
    }
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      Income.find(filter).populate('customer trip invoice').sort('-date').skip(skip).limit(limit).lean(),
      Income.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const getIncome = async (req, res, next) => {
  try {
    const income = await Income.findById(req.params.id).populate('customer trip invoice');
    if (!income) return res.status(404).json({ success: false, message: 'Income record not found.' });
    res.status(200).json({ success: true, data: income });
  } catch (err) { next(err); }
};

const createIncome = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const income = await Income.create(req.body);
    res.status(201).json({ success: true, data: income });
  } catch (err) { next(err); }
};

const updateIncome = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const income = await Income.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!income) return res.status(404).json({ success: false, message: 'Income record not found.' });
    res.status(200).json({ success: true, data: income });
  } catch (err) { next(err); }
};

const deleteIncome = async (req, res, next) => {
  try {
    await Income.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Income record deleted.' });
  } catch (err) { next(err); }
};

module.exports = { getIncomes, getIncome, createIncome, updateIncome, deleteIncome };
