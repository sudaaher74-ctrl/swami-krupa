const mongoose = require('mongoose');

const expenseItemSchema = new mongoose.Schema({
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
});

const tripSchema = new mongoose.Schema(
  {
    tripNumber: { type: String, unique: true },
    bookingDate: { type: Date, default: Date.now },
    // Parties
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver', required: true },
    // Container / Shipping details
    containerNumber: { type: String, trim: true },
    containerSize: { type: String, enum: ['20ft', '40ft', '45ft', 'other'] },
    beNumber: { type: String, trim: true }, // Bill of Entry
    lrNumber: { type: String, trim: true }, // Lorry Receipt
    // Route
    loadingPoint: { type: String, trim: true },
    destination: { type: String, trim: true },
    pickupDate: { type: Date },
    deliveryDate: { type: Date },
    actualDeliveryDate: { type: Date },
    // Cargo details
    weight: { type: Number }, // in MT
    material: { type: String, trim: true },
    // Financials
    freightAmount: { type: Number, default: 0 },
    dieselAdvance: { type: Number, default: 0 },
    driverAdvance: { type: Number, default: 0 },
    // Trip expenses breakdown
    expenses: {
      loadingCharges: { type: Number, default: 0 },
      unloadingCharges: { type: Number, default: 0 },
      unionCharges: { type: Number, default: 0 },
      tollCharges: { type: Number, default: 0 },
      fastagCharges: { type: Number, default: 0 },
      parkingCharges: { type: Number, default: 0 },
      rtoCharges: { type: Number, default: 0 },
      dieselCharges: { type: Number, default: 0 },
      otherExpenses: { type: Number, default: 0 },
    },
    // Additional expense items
    expenseItems: [expenseItemSchema],
    totalExpenses: { type: Number, default: 0 },
    profit: { type: Number, default: 0 },
    // Status
    status: {
      type: String,
      enum: ['pending', 'running', 'delivered', 'completed', 'cancelled'],
      default: 'pending',
    },
    cancelReason: { type: String },
    remarks: { type: String },
    // Invoice reference
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
    isInvoiced: { type: Boolean, default: false },
    // Documents
    documents: [
      {
        docType: String,
        fileUrl: String,
        filePublicId: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Auto-generate trip number
tripSchema.pre('save', async function (next) {
  if (!this.tripNumber) {
    const count = await mongoose.model('Trip').countDocuments();
    const year = new Date().getFullYear().toString().slice(-2);
    this.tripNumber = `TRIP-${year}-${String(count + 1).padStart(5, '0')}`;
  }
  // Calculate totals
  const e = this.expenses || {};
  this.totalExpenses =
    (e.loadingCharges || 0) + (e.unloadingCharges || 0) + (e.unionCharges || 0) +
    (e.tollCharges || 0) + (e.fastagCharges || 0) + (e.parkingCharges || 0) +
    (e.rtoCharges || 0) + (e.dieselCharges || 0) + (e.otherExpenses || 0) +
    (this.expenseItems || []).reduce((sum, item) => sum + item.amount, 0) +
    (this.dieselAdvance || 0) + (this.driverAdvance || 0);
  this.profit = (this.freightAmount || 0) - this.totalExpenses;
  next();
});

tripSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

tripSchema.index({ tripNumber: 'text', containerNumber: 'text', beNumber: 'text', lrNumber: 'text' });
tripSchema.index({ customer: 1, status: 1 });
tripSchema.index({ vehicle: 1, status: 1 });
tripSchema.index({ driver: 1, status: 1 });
tripSchema.index({ bookingDate: -1 });

module.exports = mongoose.model('Trip', tripSchema);
