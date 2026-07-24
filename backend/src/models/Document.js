const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    docType: {
      type: String,
      enum: [
        'rc', 'insurance', 'permit', 'fitness', 'puc', 'driver_license',
        'aadhaar', 'pan', 'invoice', 'vendor_bill', 'delivery_pod',
        'lr_copy', 'container_image', 'other'
      ],
      required: true,
    },
    entityType: {
      type: String,
      enum: ['vehicle', 'driver', 'trip', 'invoice', 'expense', 'other'],
      required: true,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    fileUrl: { type: String, required: true },
    filePublicId: { type: String }, // Cloudinary
    fileName: { type: String },
    fileSize: { type: Number }, // bytes
    mimeType: { type: String },
    expiryDate: { type: Date },
    issueDate: { type: Date },
    documentNumber: { type: String, trim: true },
    remarks: { type: String },
    tags: [String],
    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

documentSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

documentSchema.index({ entityType: 1, entityId: 1 });
documentSchema.index({ docType: 1 });
documentSchema.index({ expiryDate: 1 });

module.exports = mongoose.model('Document', documentSchema);
