const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema(
  {
    vendorCode: { type: String, unique: true },
    vendorName: { type: String, required: true, trim: true },
    companyName: { type: String, trim: true },
    vendorType: {
      type: String,
      enum: ['transporter', 'supplier', 'fuel_station', 'workshop', 'other'],
      default: 'transporter',
    },
    gst: { type: String, trim: true },
    pan: { type: String, trim: true },
    mobile: { type: String, required: true, trim: true },
    alternateMobile: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
    },
    bankDetails: {
      accountName: String,
      accountNumber: String,
      bankName: String,
      branch: String,
      ifsc: String,
      upi: String,
    },
    openingBalance: { type: Number, default: 0 },
    outstanding: { type: Number, default: 0 },
    totalPaid: { type: Number, default: 0 },
    totalBilled: { type: Number, default: 0 },
    paymentTerms: { type: Number, default: 30 },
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

vendorSchema.pre('save', async function (next) {
  if (!this.vendorCode) {
    const count = await mongoose.model('Vendor').countDocuments();
    this.vendorCode = `VND-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

vendorSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

vendorSchema.index({ vendorName: 'text', companyName: 'text', mobile: 'text', gst: 'text' });

module.exports = mongoose.model('Vendor', vendorSchema);
