import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    jurisdiction: { type: String, trim: true, default: "Subject To Navi Mumbai Jurisdiction" },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, trim: true, default: "FLEET OWNERS & TRANSPORT CONTRACTORS" },
    addressLine: { type: String, trim: true },
    email: { type: String, trim: true },
    mobile: { type: String, trim: true },
    pan: { type: String, trim: true },
    gst: { type: String, trim: true },
    bank: {
      bankName: String,
      branch: String,
      accountNumber: String,
      ifsc: String,
    },
    terms: {
      type: [String],
      default: [
        "Interest will be charged @ 18% if the bill is not Paid 5 Days after presentation.",
        "We are not Responsible for Leakage Breakage Damage,Thief & Fire",
        "We do not own more than 10 vehicles.",
      ],
    },
    proprietorLabel: { type: String, trim: true, default: "Proprietor" },
  },
  { timestamps: true }
);

export default mongoose.models.Company || mongoose.model("Company", companySchema);
