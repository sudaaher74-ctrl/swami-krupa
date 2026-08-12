import { PrismaClient } from "../src/generated/prisma/index.js";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { config } from "dotenv";

config({ path: ".env.local" });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function seed() {
  await prisma.invoice.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();
  console.log("🗑️  Cleared existing data");

  await prisma.company.create({
    data: {
      jurisdiction: "Subject To Navi Mumbai Jurisdiction",
      name: "SWAMI KRUPA ROADLINES",
      tagline: "FLEET OWNERS & TRANSPORT CONTRACTORS",
      addressLine: "CENTRAL FACILITY BLDG FS-05,1ST FLOOR, APMC FRUIT MARKET,SEC-19,TURBHE, NAVI MUMBAI-400705.",
      email: "swapnilsgodase@gmail.com",
      mobile: "9987010013 / 8888522803",
      pan: "CAYPG4986P",
      bankName: "IDFC FIRST BANK",
      branch: "SANPADA-400705.",
      accountNumber: "10172961554",
      ifsc: "IDFB0040144",
      terms: [
        "Interest will be charged @ 18% if the bill is not Paid 5 Days after presentation.",
        "We are not Responsible for Leakage Breakage Damage,Thief & Fire",
        "We do not own more than 10 vehicles.",
      ],
      proprietorLabel: "Proprietor",
    },
  });
  console.log("🏢 Company created");

  const password = await bcrypt.hash("Admin@123", 12);
  await prisma.user.create({
    data: { name: "Admin User", email: "admin@tms.com", password, role: "admin", isActive: true },
  });
  console.log("👤 Admin user created (admin@tms.com / Admin@123)");

  await prisma.invoice.create({
    data: {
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
    },
  });
  console.log("🧾 Sample PO created");

  console.log("\n✅ Seed complete. Login: admin@tms.com / Admin@123\n");
}

seed()
  .catch((err) => {
    console.error("❌ Seed error:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
