const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema(
  {
    incomeNumber: { type: String, unique: true },
    date: { type: Date, default: Date.now, required: true },
    category: {
      type: String,
      enum: [
        'freight', 'extra_charges', 'loading_charges', 'unloading_charges',
        'detention_charges', 'handling_charges', 'other'
      ],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
    paymentMode: {
      type: String,
      enum: ['cash', 'upi', 'bank_transfer', 'cheque', 'other'],
      default: 'bank_transfer',
    },
    referenceNumber: { type: String, trim: true },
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

incomeSchema.pre('save', async function (next) {
  if (!this.incomeNumber) {
    const count = await mongoose.model('Income').countDocuments();
    this.incomeNumber = `INC-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

incomeSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

module.exports = mongoose.model('Income', incomeSchema);
