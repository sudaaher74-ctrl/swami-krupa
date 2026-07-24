const mongoose = require('mongoose');

const auditSchema = new mongoose.Schema({
  action: { type: String, required: true }, // CREATE, UPDATE, DELETE, LOGIN, etc.
  entity: { type: String, required: true }, // Customer, Trip, Invoice, etc.
  entityId: { type: mongoose.Schema.Types.ObjectId },
  entityRef: { type: String }, // Human-readable: "TRIP-001", "INV-001"
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: { type: String },
  changes: { type: mongoose.Schema.Types.Mixed }, // { before: {}, after: {} }
  ipAddress: { type: String },
  userAgent: { type: String },
  timestamp: { type: Date, default: Date.now },
});

auditSchema.index({ entity: 1, entityId: 1 });
auditSchema.index({ userId: 1 });
auditSchema.index({ timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditSchema);
