const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  hsn: { type: String },
  quantity: { type: Number, default: 1 },
  rate: { type: Number, required: true },
  amount: { type: Number, required: true },
  taxRate: { type: Number, default: 0 },
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true },
    invoiceDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    // Parties
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    // Vehicle & container (for invoice display)
    vehicleNumber: { type: String, trim: true },
    containerNumber: { type: String, trim: true },
    beNumber: { type: String, trim: true },
    lrNumber: { type: String, trim: true },
    loadingPoint: { type: String, trim: true },
    destination: { type: String, trim: true },
    // Line items
    lineItems: [lineItemSchema],
    // Freight and charges
    freight: { type: Number, default: 0 },
    loadingCharges: { type: Number, default: 0 },
    unloadingCharges: { type: Number, default: 0 },
    unionCharges: { type: Number, default: 0 },
    detentionCharges: { type: Number, default: 0 },
    extraCharges: { type: Number, default: 0 },
    otherCharges: { type: Number, default: 0 },
    // Tax
    subtotal: { type: Number, default: 0 },
    cgst: { type: Number, default: 0 },
    sgst: { type: Number, default: 0 },
    igst: { type: Number, default: 0 },
    tds: { type: Number, default: 0 },
    totalTax: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    // Payment
    advancePaid: { type: Number, default: 0 },
    balanceDue: { type: Number, default: 0 },
    totalPaid: { type: Number, default: 0 },
    // Status
    status: {
      type: String,
      enum: ['draft', 'sent', 'partial', 'paid', 'overdue', 'cancelled'],
      default: 'draft',
    },
    notes: { type: String },
    termsAndConditions: { type: String },
    // PDF
    pdfUrl: { type: String },
    pdfPublicId: { type: String },
    // Metadata
    isDuplicate: { type: Boolean, default: false },
    originalInvoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

invoiceSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Invoice').countDocuments();
    const year = new Date().getFullYear().toString().slice(-2);
    this.invoiceNumber = `INV-${year}-${String(count + 1).padStart(5, '0')}`;
  }
  // Recalculate totals
  this.subtotal = (this.freight || 0) + (this.loadingCharges || 0) + (this.unloadingCharges || 0) +
    (this.unionCharges || 0) + (this.detentionCharges || 0) + (this.extraCharges || 0) + (this.otherCharges || 0);
  this.totalTax = (this.cgst || 0) + (this.sgst || 0) + (this.igst || 0);
  this.totalAmount = this.subtotal + this.totalTax - (this.tds || 0);
  this.balanceDue = this.totalAmount - (this.advancePaid || 0) - (this.totalPaid || 0);
  next();
});

invoiceSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

invoiceSchema.index({ invoiceNumber: 'text' });
invoiceSchema.index({ customer: 1, status: 1 });
invoiceSchema.index({ invoiceDate: -1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
