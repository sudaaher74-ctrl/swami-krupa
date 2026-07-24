const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tagline: { type: String, trim: true },
    gst: { type: String, trim: true },
    pan: { type: String, trim: true },
    cin: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true },
    website: { type: String, trim: true },
    address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
      country: { type: String, default: 'India' },
    },
    bank: {
      accountName: String,
      accountNumber: String,
      bankName: String,
      branch: String,
      ifsc: String,
      upi: String,
    },
    logo: { type: String },
    invoicePrefix: { type: String, default: 'INV' },
    invoiceCounter: { type: Number, default: 1 },
    tripPrefix: { type: String, default: 'TRIP' },
    tripCounter: { type: Number, default: 1 },
    financialYear: { type: String, default: '2024-25' },
    gstRate: { type: Number, default: 18 },
    currency: { type: String, default: 'INR' },
    emailSettings: {
      smtpHost: String,
      smtpPort: Number,
      smtpUser: String,
      smtpPass: String,
      fromName: String,
      fromEmail: String,
    },
    whatsappSettings: {
      apiKey: String,
      instanceId: String,
      fromNumber: String,
    },
    theme: { type: String, default: 'light' },
    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);
