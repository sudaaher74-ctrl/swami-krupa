const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const Trip = require('../models/Trip');
const Payment = require('../models/Payment');
const PDFDocument = require('pdfkit');
const { paginate } = require('../utils/queryBuilder');

const getInvoices = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.customer) filter.customer = req.query.customer;
    if (req.query.startDate && req.query.endDate) {
      filter.invoiceDate = { $gte: new Date(req.query.startDate), $lte: new Date(req.query.endDate) };
    }
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      Invoice.find(filter).populate('customer trip').sort('-invoiceDate').skip(skip).limit(limit).lean(),
      Invoice.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('customer trip');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    res.status(200).json({ success: true, data: invoice });
  } catch (err) { next(err); }
};

const createInvoice = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const invoice = await Invoice.create(req.body);
    if (req.body.trip) {
      await Trip.findByIdAndUpdate(req.body.trip, { invoice: invoice._id, isInvoiced: true });
    }
    // Update customer outstanding
    await Customer.findByIdAndUpdate(req.body.customer, {
      $inc: { outstandingBalance: invoice.totalAmount, totalInvoiced: invoice.totalAmount },
    });
    const populated = await Invoice.findById(invoice._id).populate('customer trip');
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

const updateInvoice = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    }).populate('customer trip');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    res.status(200).json({ success: true, data: invoice });
  } catch (err) { next(err); }
};

const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    if (invoice.status === 'paid') {
      return res.status(400).json({ success: false, message: 'Cannot delete a paid invoice.' });
    }
    await Invoice.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Invoice deleted.' });
  } catch (err) { next(err); }
};

const duplicateInvoice = async (req, res, next) => {
  try {
    const original = await Invoice.findById(req.params.id).lean();
    if (!original) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    const { _id, invoiceNumber, createdAt, updatedAt, pdfUrl, ...rest } = original;
    const duplicate = await Invoice.create({
      ...rest,
      isDuplicate: true,
      originalInvoice: original._id,
      status: 'draft',
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, data: duplicate });
  } catch (err) { next(err); }
};

// @desc  Generate PDF invoice
// @route GET /api/invoices/:id/pdf
const generatePDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('customer trip');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
    doc.pipe(res);

    // Header
    doc.fontSize(22).font('Helvetica-Bold').text('TAX INVOICE', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(10).font('Helvetica').text(`Invoice No: ${invoice.invoiceNumber}`, { align: 'right' });
    doc.text(`Date: ${new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}`, { align: 'right' });
    doc.moveDown();

    // Customer
    doc.fontSize(12).font('Helvetica-Bold').text('Bill To:');
    doc.fontSize(10).font('Helvetica').text(invoice.customer?.customerName || '');
    doc.text(invoice.customer?.companyName || '');
    doc.text(`GST: ${invoice.customer?.gst || 'N/A'}`);
    doc.moveDown();

    // Trip Details
    if (invoice.vehicleNumber) {
      doc.font('Helvetica-Bold').text('Trip Details:');
      doc.font('Helvetica');
      doc.text(`Vehicle: ${invoice.vehicleNumber || ''}`);
      doc.text(`Container: ${invoice.containerNumber || ''}`);
      doc.text(`LR No: ${invoice.lrNumber || ''}`);
      doc.text(`Route: ${invoice.loadingPoint || ''} → ${invoice.destination || ''}`);
      doc.moveDown();
    }

    // Charges table
    const charges = [
      ['Freight', invoice.freight],
      ['Loading Charges', invoice.loadingCharges],
      ['Unloading Charges', invoice.unloadingCharges],
      ['Union Charges', invoice.unionCharges],
      ['Detention Charges', invoice.detentionCharges],
      ['Extra Charges', invoice.extraCharges],
      ['Other Charges', invoice.otherCharges],
    ].filter(([, v]) => v > 0);

    doc.font('Helvetica-Bold');
    doc.text('Description', 50, doc.y, { continued: true });
    doc.text('Amount (₹)', { align: 'right' });
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.font('Helvetica');
    charges.forEach(([desc, amt]) => {
      doc.text(desc, 50, doc.y, { continued: true });
      doc.text(amt.toFixed(2), { align: 'right' });
    });
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);
    doc.text(`Subtotal: ₹${invoice.subtotal?.toFixed(2) || '0.00'}`, { align: 'right' });
    if (invoice.cgst > 0) doc.text(`CGST (${invoice.cgst}%): ₹${invoice.cgst?.toFixed(2)}`, { align: 'right' });
    if (invoice.sgst > 0) doc.text(`SGST: ₹${invoice.sgst?.toFixed(2)}`, { align: 'right' });
    if (invoice.igst > 0) doc.text(`IGST: ₹${invoice.igst?.toFixed(2)}`, { align: 'right' });
    doc.font('Helvetica-Bold').text(`Total Amount: ₹${invoice.totalAmount?.toFixed(2) || '0.00'}`, { align: 'right' });
    doc.font('Helvetica').text(`Advance Paid: ₹${invoice.advancePaid?.toFixed(2) || '0.00'}`, { align: 'right' });
    doc.font('Helvetica-Bold').text(`Balance Due: ₹${invoice.balanceDue?.toFixed(2) || '0.00'}`, { align: 'right' });

    doc.moveDown(2);
    doc.fontSize(9).font('Helvetica').text('This is a computer generated invoice.', { align: 'center' });

    doc.end();
  } catch (err) { next(err); }
};

module.exports = { getInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice, duplicateInvoice, generatePDF };
