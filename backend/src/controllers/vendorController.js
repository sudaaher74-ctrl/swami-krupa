const Vendor = require('../models/Vendor');
const Payment = require('../models/Payment');
const { paginate } = require('../utils/queryBuilder');

const getVendors = async (req, res, next) => {
  try {
    const result = await paginate(Vendor, {}, req.query);
    res.status(200).json({ success: true, ...result });
  } catch (err) { next(err); }
};

const getVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found.' });
    res.status(200).json({ success: true, data: vendor });
  } catch (err) { next(err); }
};

const createVendor = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const vendor = await Vendor.create(req.body);
    res.status(201).json({ success: true, data: vendor });
  } catch (err) { next(err); }
};

const updateVendor = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found.' });
    res.status(200).json({ success: true, data: vendor });
  } catch (err) { next(err); }
};

const deleteVendor = async (req, res, next) => {
  try {
    await Vendor.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Vendor deleted.' });
  } catch (err) { next(err); }
};

const getVendorLedger = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found.' });
    const payments = await Payment.find({ vendor: req.params.id }).sort({ paymentDate: 1 }).lean();
    let balance = vendor.openingBalance || 0;
    const entries = [];
    if (vendor.openingBalance) entries.push({ date: vendor.createdAt, type: 'Opening Balance', debit: 0, credit: vendor.openingBalance, balance });
    payments.forEach((p) => {
      balance -= p.amount;
      entries.push({ date: p.paymentDate, type: 'Payment', ref: p.paymentNumber, debit: 0, credit: p.amount, balance });
    });
    res.status(200).json({ success: true, data: { vendor, entries, closingBalance: balance } });
  } catch (err) { next(err); }
};

module.exports = { getVendors, getVendor, createVendor, updateVendor, deleteVendor, getVendorLedger };
