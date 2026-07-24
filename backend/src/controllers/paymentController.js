const Payment = require('../models/Payment');
const Customer = require('../models/Customer');
const Vendor = require('../models/Vendor');
const Invoice = require('../models/Invoice');
const { paginate } = require('../utils/queryBuilder');

const getPayments = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.paymentType) filter.paymentType = req.query.paymentType;
    if (req.query.partyType) filter.partyType = req.query.partyType;
    if (req.query.customer) filter.customer = req.query.customer;
    if (req.query.vendor) filter.vendor = req.query.vendor;
    if (req.query.startDate && req.query.endDate) {
      filter.paymentDate = { $gte: new Date(req.query.startDate), $lte: new Date(req.query.endDate) };
    }
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      Payment.find(filter).populate('customer vendor invoice trip').sort('-paymentDate').skip(skip).limit(limit).lean(),
      Payment.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const getPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('customer vendor invoice trip');
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });
    res.status(200).json({ success: true, data: payment });
  } catch (err) { next(err); }
};

const createPayment = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const payment = await Payment.create(req.body);

    // Update balances
    if (payment.paymentType === 'received' && payment.customer) {
      await Customer.findByIdAndUpdate(payment.customer, {
        $inc: { outstandingBalance: -payment.amount, totalPaid: payment.amount },
      });
      if (payment.invoice) {
        const invoice = await Invoice.findById(payment.invoice);
        if (invoice) {
          invoice.totalPaid = (invoice.totalPaid || 0) + payment.amount;
          invoice.balanceDue = invoice.totalAmount - invoice.advancePaid - invoice.totalPaid;
          invoice.status = invoice.balanceDue <= 0 ? 'paid' : 'partial';
          await invoice.save({ validateBeforeSave: false });
        }
      }
    }
    if (payment.paymentType === 'paid' && payment.vendor) {
      await Vendor.findByIdAndUpdate(payment.vendor, {
        $inc: { outstanding: -payment.amount, totalPaid: payment.amount },
      });
    }

    const populated = await Payment.findById(payment._id).populate('customer vendor invoice trip');
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

const updatePayment = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });
    res.status(200).json({ success: true, data: payment });
  } catch (err) { next(err); }
};

const deletePayment = async (req, res, next) => {
  try {
    await Payment.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Payment deleted.' });
  } catch (err) { next(err); }
};

module.exports = { getPayments, getPayment, createPayment, updatePayment, deletePayment };
