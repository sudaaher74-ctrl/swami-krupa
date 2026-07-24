const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    customerCode: { type: String, unique: true },
    customerName: { type: String, required: true, trim: true },
    companyName: { type: String, trim: true },
    customerType: {
      type: String,
      enum: ['individual', 'corporate', 'government', 'msme'],
      default: 'corporate',
    },
    gst: { type: String, trim: true },
    pan: { type: String, trim: true },
    contactPerson: { type: String, trim: true },
    phone: { type: String, required: true, trim: true },
    alternatePhone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
    },
    paymentTerms: { type: Number, default: 30 }, // days
    creditLimit: { type: Number, default: 0 },
    openingBalance: { type: Number, default: 0 },
    outstandingBalance: { type: Number, default: 0 },
    totalPaid: { type: Number, default: 0 },
    totalInvoiced: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    notes: { type: String },
    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Auto-generate customer code
customerSchema.pre('save', async function (next) {
  if (!this.customerCode) {
    const count = await mongoose.model('Customer').countDocuments();
    this.customerCode = `CUST-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

customerSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

customerSchema.index({ customerName: 'text', companyName: 'text', phone: 'text', gst: 'text' });

module.exports = mongoose.model('Customer', customerSchema);
