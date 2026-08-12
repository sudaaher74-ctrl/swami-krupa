const mongoose = require('mongoose');

const particularSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    weight: { type: String, trim: true },
    advance: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    billNo: { type: String, required: true, trim: true },
    billDate: { type: Date, default: Date.now },
    beNo: { type: String, trim: true },

    // Bill to
    billToName: { type: String, required: true, trim: true },
    billToAddress: { type: String, trim: true },
    gstPayableBy: { type: String, trim: true },

    // Shipment (single row, like the source PO)
    tripDate: { type: Date },
    vehicleNumber: { type: String, trim: true },
    containerNumber: { type: String, trim: true },

    // Particulars lines (route/freight/offloading/etc, each with own weight & amount)
    particulars: [particularSchema],

    advance: { type: Number, default: 0 },
    billTotal: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },

    // Soft delete
    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
  },
  { timestamps: true }
);

invoiceSchema.pre('save', function (next) {
  this.billTotal = (this.particulars || []).reduce((sum, p) => sum + (p.amount || 0), 0);
  this.balance = this.billTotal - (this.advance || 0);
  next();
});

invoiceSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

invoiceSchema.index({ billNo: 'text', billToName: 'text' });
invoiceSchema.index({ billDate: -1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
