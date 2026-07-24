const Customer = require('../models/Customer');
const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const { paginate } = require('../utils/queryBuilder');

// @desc  Get all customers
// @route GET /api/customers
const getCustomers = async (req, res, next) => {
  try {
    const result = await paginate(Customer, {}, req.query);
    res.status(200).json({ success: true, ...result });
  } catch (err) { next(err); }
};

// @desc  Get single customer
// @route GET /api/customers/:id
const getCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });
    res.status(200).json({ success: true, data: customer });
  } catch (err) { next(err); }
};

// @desc  Create customer
// @route POST /api/customers
const createCustomer = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const customer = await Customer.create(req.body);
    res.status(201).json({ success: true, data: customer });
  } catch (err) { next(err); }
};

// @desc  Update customer
// @route PUT /api/customers/:id
const updateCustomer = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });
    res.status(200).json({ success: true, data: customer });
  } catch (err) { next(err); }
};

// @desc  Delete customer (soft)
// @route DELETE /api/customers/:id
const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, {
      isDeleted: true, deletedAt: new Date(),
    }, { new: true });
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });
    res.status(200).json({ success: true, message: 'Customer deleted successfully.' });
  } catch (err) { next(err); }
};

// @desc  Get customer ledger
// @route GET /api/customers/:id/ledger
const getCustomerLedger = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found.' });

    const invoices = await Invoice.find({ customer: req.params.id }).sort({ invoiceDate: 1 }).lean();
    const payments = await Payment.find({ customer: req.params.id, paymentType: 'received' }).sort({ paymentDate: 1 }).lean();

    // Build ledger entries
    let balance = customer.openingBalance || 0;
    const entries = [];

    if (customer.openingBalance) {
      entries.push({ date: customer.createdAt, type: 'Opening Balance', debit: customer.openingBalance, credit: 0, balance });
    }

    const combined = [
      ...invoices.map((inv) => ({ date: inv.invoiceDate, type: 'Invoice', ref: inv.invoiceNumber, amount: inv.totalAmount, isDebit: true, raw: inv })),
      ...payments.map((pay) => ({ date: pay.paymentDate, type: 'Payment', ref: pay.paymentNumber, amount: pay.amount, isDebit: false, raw: pay })),
    ].sort((a, b) => new Date(a.date) - new Date(b.date));

    combined.forEach((entry) => {
      if (entry.isDebit) {
        balance += entry.amount;
        entries.push({ date: entry.date, type: entry.type, ref: entry.ref, debit: entry.amount, credit: 0, balance });
      } else {
        balance -= entry.amount;
        entries.push({ date: entry.date, type: entry.type, ref: entry.ref, debit: 0, credit: entry.amount, balance });
      }
    });

    res.status(200).json({
      success: true,
      data: { customer, entries, closingBalance: balance },
    });
  } catch (err) { next(err); }
};

module.exports = { getCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer, getCustomerLedger };
