const mongoose = require('mongoose');

const documentSubSchema = new mongoose.Schema(
  {
    docType: String, // RC, Insurance, Permit, Fitness, PUC, etc.
    fileUrl: String,
    filePublicId: String, // Cloudinary public_id
    expiryDate: Date,
    issueDate: Date,
    documentNumber: String,
    issuedBy: String,
    remarks: String,
  },
  { _id: true, timestamps: true }
);

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    ownerName: { type: String, trim: true },
    ownerType: { type: String, enum: ['own', 'attached', 'market'], default: 'own' },
    vehicleType: {
      type: String,
      enum: ['truck', 'trailer', 'container', 'tanker', 'tipper', 'tempo', 'lcv', 'other'],
      default: 'truck',
    },
    make: { type: String, trim: true },
    model: { type: String, trim: true },
    year: { type: Number },
    capacity: { type: String, trim: true }, // e.g. "20 MT"
    axle: { type: String, trim: true },
    color: { type: String, trim: true },
    // Document numbers and expiry dates
    rcNumber: { type: String, trim: true },
    fasTagnumber: { type: String, trim: true },
    insuranceNumber: { type: String, trim: true },
    insuranceExpiry: { type: Date },
    permitNumber: { type: String, trim: true },
    permitExpiry: { type: Date },
    fitnessNumber: { type: String, trim: true },
    fitnessExpiry: { type: Date },
    pucNumber: { type: String, trim: true },
    pucExpiry: { type: Date },
    // Assigned driver
    driverAssigned: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    // Status
    status: {
      type: String,
      enum: ['available', 'on_trip', 'maintenance', 'breakdown', 'inactive'],
      default: 'available',
    },
    // Images
    vehicleImage: { type: String },
    // Documents (uploaded files)
    documents: [documentSubSchema],
    // Financial
    totalTrips: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    totalExpenses: { type: Number, default: 0 },
    // Alert thresholds (days before expiry to alert)
    alertDaysBefore: { type: Number, default: 30 },
    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

vehicleSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

vehicleSchema.index({ vehicleNumber: 'text', ownerName: 'text' });

module.exports = mongoose.model('Vehicle', vehicleSchema);
