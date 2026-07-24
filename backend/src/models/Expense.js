const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    expenseNumber: { type: String, unique: true },
    date: { type: Date, default: Date.now, required: true },
    category: {
      type: String,
      enum: [
        'diesel', 'fastag', 'toll', 'union', 'parking', 'loading', 'unloading',
        'repair', 'maintenance', 'tyre', 'battery', 'engine_oil', 'insurance',
        'driver_salary', 'driver_advance', 'office_rent', 'electricity', 'internet',
        'office_expenses', 'miscellaneous', 'rto', 'other'
      ],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true },
    // References (optional)
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    // Payment
    paymentMode: {
      type: String,
      enum: ['cash', 'upi', 'bank_transfer', 'cheque', 'other'],
      default: 'cash',
    },
    paidTo: { type: String, trim: true },
    referenceNumber: { type: String, trim: true },
    // Receipt
    receiptUrl: { type: String },
    receiptPublicId: { type: String },
    notes: { type: String },
    isReimbursable: { type: Boolean, default: false },
    isReimbursed: { type: Boolean, default: false },
    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

expenseSchema.pre('save', async function (next) {
  if (!this.expenseNumber) {
    const count = await mongoose.model('Expense').countDocuments();
    this.expenseNumber = `EXP-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

expenseSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

expenseSchema.index({ category: 1, date: -1 });
expenseSchema.index({ vehicle: 1 });
expenseSchema.index({ trip: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
