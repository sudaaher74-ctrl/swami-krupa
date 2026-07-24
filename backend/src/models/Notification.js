const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        'insurance_expiry', 'permit_expiry', 'fitness_expiry', 'puc_expiry',
        'license_expiry', 'pending_payment', 'vehicle_service', 'driver_salary',
        'upcoming_trip', 'trip_delivered', 'invoice_overdue', 'general'
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    severity: { type: String, enum: ['info', 'warning', 'danger', 'success'], default: 'info' },
    entityType: { type: String }, // Vehicle, Driver, Invoice, etc.
    entityId: { type: mongoose.Schema.Types.ObjectId },
    entityRef: { type: String }, // Human-readable: "MH12AB1234"
    dueDate: { type: Date },
    // Per-user read status
    readBy: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        readAt: { type: Date, default: Date.now },
      },
    ],
    isGlobal: { type: Boolean, default: false }, // Visible to all users
    targetUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
  },
  { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ entityType: 1, entityId: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
