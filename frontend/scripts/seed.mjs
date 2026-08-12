import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { config } from "dotenv";

config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/tms_erp";

const companySchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const userSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const invoiceSchema = new mongoose.Schema({}, { strict: false, timestamps: true });

const Company = mongoose.model("Company", companySchema);
const User = mongoose.model("User", userSchema);
const Invoice = mongoose.model("Invoice", invoiceSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI, { dbName: "tms_erp" });
  console.log("✅ Connected to MongoDB");

  await Promise.all([User.deleteMany({}), Company.deleteMany({}), Invoice.deleteMany({})]);
  console.log("🗑️  Cleared existing data");

  await Company.create({
    jurisdiction: "Subject To Navi Mumbai Jurisdiction",
    name: "SWAMI KRUPA ROADLINES",
    tagline: "FLEET OWNERS & TRANSPORT CONTRACTORS",
    addressLine: "CENTRAL FACILITY BLDG FS-05,1ST FLOOR, APMC FRUIT MARKET,SEC-19,TURBHE, NAVI MUMBAI-400705.",
    email: "swapnilsgodase@gmail.com",
    mobile: "9987010013 / 8888522803",
    pan: "CAYPG4986P",
    bank: {
      bankName: "IDFC FIRST BANK",
      branch: "SANPADA-400705.",
      accountNumber: "10172961554",
      ifsc: "IDFB0040144",
    },
    terms: [
      "Interest will be charged @ 18% if the bill is not Paid 5 Days after presentation.",
      "We are not Responsible for Leakage Breakage Damage,Thief & Fire",
      "We do not own more than 10 vehicles.",
    ],
    proprietorLabel: "Proprietor",
  });
  console.log("🏢 Company created");

  const password = await bcrypt.hash("Admin@123", 12);
  await User.create({ name: "Admin User", email: "admin@tms.com", password, role: "admin", isActive: true });
  console.log("👤 Admin user created (admin@tms.com / Admin@123)");

  await Invoice.create({
    billNo: "SKR/ 115/ 2026-27",
    billDate: new Date("2026-08-11"),
    beNo: "2820555 dt.29/07/2026",
    billToName: "DIVINE IMPEX SERVICES PRIVATE LIMITED.",
    billToAddress: "1st Floor, Office No.128, Devi Annapurna co-op Society, Plot no.08, sec-18, Navi Mumbai 400705.",
    gstPayableBy: "DIVINE IMPEX SERVICES PVT LTD",
    tripDate: new Date("2026-08-07"),
    vehicleNumber: "MH46DL7778",
    containerNumber: "CSGU74292401X40",
    particulars: [
      { description: "ASHTE TO CHAKAN TO SURGE", weight: "FIXED", amount: 26000 },
      { description: "EMPTY OFFLOADING", amount: 6098 },
    ],
    advance: 0,
    billTotal: 32098,
    balance: 32098,
    isDeleted: false,
  });
  console.log("🧾 Sample PO created");

  console.log("\n✅ Seed complete. Login: admin@tms.com / Admin@123\n");
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed error:", err);
  process.exit(1);
});
