const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    paymentNumber: { type: String, unique: true },
    paymentDate: { type: Date, default: Date.now },
    paymentType: {
      type: String,
      enum: ['received', 'paid'],
      required: true,
    },
    partyType: {
      type: String,
      enum: ['customer', 'vendor'],
      required: true,
    },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
    amount: { type: Number, required: true, min: 0 },
    paymentMode: {
      type: String,
      enum: ['cash', 'upi', 'bank_transfer', 'cheque', 'neft', 'rtgs', 'imps', 'other'],
      required: true,
    },
    referenceNumber: { type: String, trim: true }, // UTR / Cheque no.
    chequeDate: { type: Date }, // For cheque payments
    bankName: { type: String, trim: true },
    category: {
      type: String,
      enum: ['advance', 'partial', 'full', 'refund', 'adjustment'],
      default: 'partial',
    },
    notes: { type: String },
    receiptUrl: { type: String },
    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

paymentSchema.pre('save', async function (next) {
  if (!this.paymentNumber) {
    const count = await mongoose.model('Payment').countDocuments();
    const prefix = this.paymentType === 'received' ? 'RCP' : 'PAY';
    this.paymentNumber = `${prefix}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

paymentSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

paymentSchema.index({ customer: 1, paymentDate: -1 });
paymentSchema.index({ vendor: 1, paymentDate: -1 });
paymentSchema.index({ invoice: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
