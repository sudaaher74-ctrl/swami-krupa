const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema(
  {
    driverCode: { type: String, unique: true },
    driverName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    alternateMobile: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: {
      line1: String,
      city: String,
      state: String,
      pincode: String,
    },
    dateOfBirth: { type: Date },
    joiningDate: { type: Date },
    // Documents
    licenseNumber: { type: String, trim: true },
    licenseExpiry: { type: Date },
    licenseType: { type: String, trim: true }, // HMV, LMV
    aadhaarNumber: { type: String, trim: true },
    panNumber: { type: String, trim: true },
    // Emergency contact
    emergencyContactName: { type: String, trim: true },
    emergencyContactPhone: { type: String, trim: true },
    emergencyContactRelation: { type: String, trim: true },
    // Financial
    salary: { type: Number, default: 0 },
    advance: { type: Number, default: 0 },
    bankDetails: {
      accountName: String,
      accountNumber: String,
      bankName: String,
      branch: String,
      ifsc: String,
      upi: String,
    },
    // Status
    status: {
      type: String,
      enum: ['available', 'on_trip', 'on_leave', 'inactive'],
      default: 'available',
    },
    // Vehicle currently assigned to
    vehicleAssigned: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    // Profile photo
    photo: { type: String },
    // Documents (files)
    documents: [
      {
        docType: String,
        fileUrl: String,
        filePublicId: String,
        expiryDate: Date,
        remarks: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    // Stats
    totalTrips: { type: Number, default: 0 },
    totalDistance: { type: Number, default: 0 },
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

driverSchema.pre('save', async function (next) {
  if (!this.driverCode) {
    const count = await mongoose.model('Driver').countDocuments();
    this.driverCode = `DRV-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

driverSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

driverSchema.index({ driverName: 'text', mobile: 'text', licenseNumber: 'text', aadhaarNumber: 'text' });

module.exports = mongoose.model('Driver', driverSchema);
