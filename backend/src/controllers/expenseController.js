const Expense = require('../models/Expense');

const getExpenses = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.vehicle) filter.vehicle = req.query.vehicle;
    if (req.query.trip) filter.trip = req.query.trip;
    if (req.query.startDate && req.query.endDate) {
      filter.date = { $gte: new Date(req.query.startDate), $lte: new Date(req.query.endDate) };
    }
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      Expense.find(filter).populate('vehicle driver vendor trip').sort('-date').skip(skip).limit(limit).lean(),
      Expense.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const getExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id).populate('vehicle driver vendor trip');
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found.' });
    res.status(200).json({ success: true, data: expense });
  } catch (err) { next(err); }
};

const createExpense = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const expense = await Expense.create(req.body);
    res.status(201).json({ success: true, data: expense });
  } catch (err) { next(err); }
};

const updateExpense = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found.' });
    res.status(200).json({ success: true, data: expense });
  } catch (err) { next(err); }
};

const deleteExpense = async (req, res, next) => {
  try {
    await Expense.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Expense deleted.' });
  } catch (err) { next(err); }
};

const getExpenseSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = {};
    if (startDate && endDate) match.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    const summary = await Expense.aggregate([
      { $match: match },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);
    res.status(200).json({ success: true, data: summary });
  } catch (err) { next(err); }
};

module.exports = { getExpenses, getExpense, createExpense, updateExpense, deleteExpense, getExpenseSummary };
