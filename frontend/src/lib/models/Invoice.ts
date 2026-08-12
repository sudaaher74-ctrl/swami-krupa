import mongoose from "mongoose";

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

    billToName: { type: String, required: true, trim: true },
    billToAddress: { type: String, trim: true },
    gstPayableBy: { type: String, trim: true },

    tripDate: { type: Date },
    vehicleNumber: { type: String, trim: true },
    containerNumber: { type: String, trim: true },

    particulars: [particularSchema],

    advance: { type: Number, default: 0 },
    billTotal: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },

    isDeleted: { type: Boolean, default: false, select: false },
    deletedAt: { type: Date, select: false },
  },
  { timestamps: true }
);

invoiceSchema.pre("save", function (next) {
  this.billTotal = (this.particulars || []).reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
  this.balance = this.billTotal - (this.advance || 0);
  next();
});

invoiceSchema.pre(/^find/, function (this: mongoose.Query<any, any>, next) {
  this.where({ isDeleted: { $ne: true } });
  next();
});

invoiceSchema.index({ billNo: "text", billToName: "text" });
invoiceSchema.index({ billDate: -1 });

export default mongoose.models.Invoice || mongoose.model("Invoice", invoiceSchema);
