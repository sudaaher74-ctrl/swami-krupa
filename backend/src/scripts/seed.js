require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Company = require('../models/Company');
const Customer = require('../models/Customer');
const Vendor = require('../models/Vendor');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tms_erp';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI, { dbName: 'tms_erp' });
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Company.deleteMany({}),
      Customer.deleteMany({}),
      Vendor.deleteMany({}),
      Vehicle.deleteMany({}),
      Driver.deleteMany({}),
      Trip.deleteMany({}),
      Invoice.deleteMany({}),
      Payment.deleteMany({}),
      Expense.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Create company
    const company = await Company.create({
      name: 'Shree Ganesh Transport Co.',
      tagline: 'Your Trusted Logistics Partner',
      gst: '27AABCU9603R1ZX',
      pan: 'AABCU9603R',
      phone: '+91 98765 43210',
      email: 'info@sgtransport.com',
      address: { line1: '42 Industrial Estate', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      bank: { accountName: 'Shree Ganesh Transport Co.', accountNumber: '12345678901234', bankName: 'HDFC Bank', branch: 'Andheri West', ifsc: 'HDFC0001234' },
      invoicePrefix: 'SGT',
      tripPrefix: 'TRIP',
    });
    console.log('🏢 Company created');

    // Create admin user
    const adminPwd = await bcrypt.hash('Admin@123', 12);
    const admin = await User.create([
      { name: 'Admin User', email: 'admin@tms.com', password: adminPwd, role: 'admin', phone: '+91 98765 43210' },
      { name: 'Ravi Sharma', email: 'manager@tms.com', password: adminPwd, role: 'manager', phone: '+91 87654 32109' },
      { name: 'Priya Patel', email: 'accountant@tms.com', password: adminPwd, role: 'accountant', phone: '+91 76543 21098' },
      { name: 'Suresh Kumar', email: 'dispatcher@tms.com', password: adminPwd, role: 'dispatcher', phone: '+91 65432 10987' },
    ]);
    console.log('👥 Users created (admin@tms.com / Admin@123)');

    // Create customers
    const customerData = [
      { customerName: 'Reliance Industries Ltd', companyName: 'Reliance Industries', gst: '27AAACP9604K1ZR', pan: 'AAACP9604K', contactPerson: 'Amit Shah', phone: '9876543201', email: 'logistics@reliance.com', address: { city: 'Mumbai', state: 'Maharashtra', pincode: '400010' }, paymentTerms: 30, creditLimit: 5000000, openingBalance: 250000 },
      { customerName: 'Tata Motors Ltd', companyName: 'Tata Motors', gst: '27AAACT2727Q1ZP', pan: 'AAACT2727Q', contactPerson: 'Rajesh Tiwari', phone: '9876543202', email: 'transport@tata.com', address: { city: 'Pune', state: 'Maharashtra', pincode: '411001' }, paymentTerms: 45, creditLimit: 3000000, openingBalance: 150000 },
      { customerName: 'L&T Construction', companyName: 'Larsen & Toubro', gst: '27AAACL9604D1ZY', pan: 'AAACL9604D', contactPerson: 'Mohan Desai', phone: '9876543203', email: 'supply@lt.com', address: { city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' }, paymentTerms: 30, creditLimit: 2000000, openingBalance: 80000 },
      { customerName: 'Hindustan Unilever', companyName: 'HUL', gst: '27AAACH9604H1ZT', pan: 'AAACH9604H', contactPerson: 'Pradeep Singh', phone: '9876543204', email: 'logistics@hul.com', address: { city: 'Bangalore', state: 'Karnataka', pincode: '560001' }, paymentTerms: 60, creditLimit: 4000000, openingBalance: 320000 },
      { customerName: 'Flipkart Logistics', companyName: 'Flipkart Internet Pvt Ltd', gst: '29AABCF1032B1ZD', pan: 'AABCF1032B', contactPerson: 'Vikram Mehta', phone: '9876543205', email: 'b2b@flipkart.com', address: { city: 'Bangalore', state: 'Karnataka', pincode: '560069' }, paymentTerms: 15, creditLimit: 1000000, openingBalance: 45000 },
      { customerName: 'JSW Steel Ltd', companyName: 'JSW Steel', gst: '27AAACJ5197M1ZY', pan: 'AAACJ5197M', contactPerson: 'Arun Gupta', phone: '9876543206', email: 'transport@jsw.com', address: { city: 'Mumbai', state: 'Maharashtra', pincode: '400030' }, paymentTerms: 30, creditLimit: 6000000, openingBalance: 500000 },
    ];
    const customers = [];
    for (const data of customerData) { customers.push(await Customer.create(data)); }
    console.log('👤 Customers created');

    // Create vendors
    const vendorData = [
      { vendorName: 'National Highway Authority', companyName: 'NHAI', gst: '07AAAGN0244R1ZR', pan: 'AAAGN0244R', mobile: '9876543301', email: 'billing@nhai.gov.in', address: { city: 'New Delhi', state: 'Delhi', pincode: '110001' }, openingBalance: 0 },
      { vendorName: 'Indian Oil Corporation', companyName: 'IOCL', gst: '07AAACI5018L1ZG', pan: 'AAACI5018L', mobile: '9876543302', email: 'diesel@iocl.com', address: { city: 'Mumbai', state: 'Maharashtra', pincode: '400021' }, openingBalance: 50000 },
      { vendorName: 'Sai Truck Workshop', companyName: 'Sai Auto Works', gst: '27ABCDS1234A1Z5', pan: 'ABCDS1234A', mobile: '9876543303', email: 'repairs@saiworks.com', address: { city: 'Pune', state: 'Maharashtra', pincode: '411005' }, openingBalance: 15000 },
    ];
    const vendors = [];
    for (const data of vendorData) { vendors.push(await Vendor.create(data)); }
    console.log('🏭 Vendors created');

    // Create drivers
    const driverData = [
      { driverName: 'Ramesh Yadav', mobile: '9876541001', address: { city: 'Nashik', state: 'Maharashtra' }, licenseNumber: 'MH13220190012345', licenseExpiry: new Date('2027-05-15'), aadhaarNumber: '1234 5678 9012', salary: 22000, status: 'available' },
      { driverName: 'Sunil Patil', mobile: '9876541002', address: { city: 'Pune', state: 'Maharashtra' }, licenseNumber: 'MH12220200023456', licenseExpiry: new Date('2028-08-20'), aadhaarNumber: '2345 6789 0123', salary: 20000, status: 'available' },
      { driverName: 'Kiran Kumar', mobile: '9876541003', address: { city: 'Mumbai', state: 'Maharashtra' }, licenseNumber: 'MH01220180034567', licenseExpiry: new Date('2026-12-10'), aadhaarNumber: '3456 7890 1234', salary: 25000, status: 'on_trip' },
      { driverName: 'Mahesh Singh', mobile: '9876541004', address: { city: 'Thane', state: 'Maharashtra' }, licenseNumber: 'MH02220210045678', licenseExpiry: new Date('2029-03-25'), aadhaarNumber: '4567 8901 2345', salary: 21000, status: 'on_trip' },
      { driverName: 'Prakash Joshi', mobile: '9876541005', address: { city: 'Kolhapur', state: 'Maharashtra' }, licenseNumber: 'MH09220170056789', licenseExpiry: new Date('2025-11-30'), aadhaarNumber: '5678 9012 3456', salary: 19000, status: 'available' },
      { driverName: 'Ajay Verma', mobile: '9876541006', address: { city: 'Nagpur', state: 'Maharashtra' }, licenseNumber: 'MH31220190067890', licenseExpiry: new Date('2027-07-12'), aadhaarNumber: '6789 0123 4567', salary: 23000, status: 'available' },
    ];
    const drivers = [];
    for (const data of driverData) { drivers.push(await Driver.create(data)); }
    console.log('🧑‍✈️ Drivers created');

    // Create vehicles
    const vehicleData = [
      { vehicleNumber: 'MH12AB1234', ownerName: 'Shree Ganesh Transport', vehicleType: 'truck', capacity: '20 MT', make: 'Tata', model: 'LPS2518', year: 2021, driverAssigned: drivers[2]._id, status: 'on_trip', insuranceNumber: 'INS001', insuranceExpiry: new Date('2025-08-15'), permitNumber: 'PMT001', permitExpiry: new Date('2025-10-20'), fitnessNumber: 'FIT001', fitnessExpiry: new Date('2026-03-10'), pucExpiry: new Date('2025-09-05') },
      { vehicleNumber: 'MH14CD5678', ownerName: 'Shree Ganesh Transport', vehicleType: 'container', capacity: '25 MT', make: 'Ashok Leyland', model: 'U-Truck', year: 2022, driverAssigned: drivers[3]._id, status: 'on_trip', insuranceNumber: 'INS002', insuranceExpiry: new Date('2026-02-28'), permitNumber: 'PMT002', permitExpiry: new Date('2026-04-15'), fitnessNumber: 'FIT002', fitnessExpiry: new Date('2027-01-20'), pucExpiry: new Date('2025-12-01') },
      { vehicleNumber: 'MH01EF9012', ownerName: 'Shree Ganesh Transport', vehicleType: 'trailer', capacity: '40 MT', make: 'Eicher', model: 'Pro 6049', year: 2020, status: 'available', insuranceNumber: 'INS003', insuranceExpiry: new Date('2025-11-30'), permitNumber: 'PMT003', permitExpiry: new Date('2026-06-10'), fitnessNumber: 'FIT003', fitnessExpiry: new Date('2025-08-25'), pucExpiry: new Date('2025-10-15') },
      { vehicleNumber: 'MH31GH3456', ownerName: 'Ramesh Yadav', vehicleType: 'truck', capacity: '15 MT', make: 'Mahindra', model: 'Blazo X', year: 2023, status: 'available', insuranceNumber: 'INS004', insuranceExpiry: new Date('2026-05-20'), permitNumber: 'PMT004', permitExpiry: new Date('2027-02-28'), fitnessNumber: 'FIT004', fitnessExpiry: new Date('2028-01-15'), pucExpiry: new Date('2026-03-20') },
      { vehicleNumber: 'MH02IJ7890', ownerName: 'Shree Ganesh Transport', vehicleType: 'truck', capacity: '18 MT', make: 'Tata', model: 'Prima', year: 2022, status: 'maintenance', insuranceNumber: 'INS005', insuranceExpiry: new Date('2026-09-10'), permitNumber: 'PMT005', permitExpiry: new Date('2026-11-30'), fitnessNumber: 'FIT005', fitnessExpiry: new Date('2027-06-05'), pucExpiry: new Date('2026-07-22') },
      { vehicleNumber: 'MH09KL2345', ownerName: 'Shree Ganesh Transport', vehicleType: 'container', capacity: '30 MT', make: 'Volvo', model: 'FH13', year: 2021, status: 'available', insuranceNumber: 'INS006', insuranceExpiry: new Date('2026-01-15'), permitNumber: 'PMT006', permitExpiry: new Date('2026-03-30'), fitnessNumber: 'FIT006', fitnessExpiry: new Date('2026-12-25'), pucExpiry: new Date('2025-11-10') },
      { vehicleNumber: 'GJ01MN6789', ownerName: 'Sunil Transports', vehicleType: 'tanker', capacity: '20 KL', make: 'Tata', model: 'LPT2818', year: 2020, status: 'available', insuranceNumber: 'INS007', insuranceExpiry: new Date('2025-07-30'), permitNumber: 'PMT007', permitExpiry: new Date('2025-09-15'), fitnessNumber: 'FIT007', fitnessExpiry: new Date('2026-04-20'), pucExpiry: new Date('2025-08-25') },
    ];
    const vehicles = [];
    for (const data of vehicleData) { vehicles.push(await Vehicle.create(data)); }
    console.log('🚛 Vehicles created');

    // Create trips
    const now = new Date();
    const tripData = [
      {
        bookingDate: new Date(now - 5 * 24 * 60 * 60 * 1000),
        customer: customers[0]._id, vehicle: vehicles[0]._id, driver: drivers[2]._id,
        containerNumber: 'TCKU1234567', containerSize: '40ft', beNumber: 'BE2024001', lrNumber: 'LR-MH-001',
        loadingPoint: 'JNPT, Mumbai', destination: 'Hyderabad',
        pickupDate: new Date(now - 5 * 24 * 60 * 60 * 1000),
        deliveryDate: new Date(now + 2 * 24 * 60 * 60 * 1000),
        weight: 20, material: 'Electronics', freightAmount: 85000,
        dieselAdvance: 15000, driverAdvance: 5000,
        expenses: { tollCharges: 2500, fastagCharges: 1200, parkingCharges: 500, loadingCharges: 3000, unloadingCharges: 3000 },
        status: 'running',
      },
      {
        bookingDate: new Date(now - 10 * 24 * 60 * 60 * 1000),
        customer: customers[1]._id, vehicle: vehicles[1]._id, driver: drivers[3]._id,
        containerNumber: 'MSKU9876543', containerSize: '20ft', lrNumber: 'LR-MH-002',
        loadingPoint: 'Pune', destination: 'Delhi',
        pickupDate: new Date(now - 10 * 24 * 60 * 60 * 1000),
        deliveryDate: new Date(now - 3 * 24 * 60 * 60 * 1000),
        actualDeliveryDate: new Date(now - 3 * 24 * 60 * 60 * 1000),
        weight: 15, material: 'Auto Parts', freightAmount: 120000,
        dieselAdvance: 25000, driverAdvance: 8000,
        expenses: { tollCharges: 5500, fastagCharges: 2100, loadingCharges: 4000, unloadingCharges: 4000, unionCharges: 2000 },
        status: 'delivered',
      },
      {
        bookingDate: new Date(now - 15 * 24 * 60 * 60 * 1000),
        customer: customers[2]._id, vehicle: vehicles[2]._id, driver: drivers[0]._id,
        lrNumber: 'LR-MH-003',
        loadingPoint: 'Chennai', destination: 'Bangalore',
        pickupDate: new Date(now - 15 * 24 * 60 * 60 * 1000),
        deliveryDate: new Date(now - 12 * 24 * 60 * 60 * 1000),
        weight: 22, material: 'Construction Material', freightAmount: 45000,
        dieselAdvance: 8000, driverAdvance: 3000,
        expenses: { tollCharges: 1200, fastagCharges: 800, loadingCharges: 2000, unloadingCharges: 2000 },
        status: 'completed',
      },
      {
        bookingDate: new Date(now - 2 * 24 * 60 * 60 * 1000),
        customer: customers[3]._id, vehicle: vehicles[3]._id, driver: drivers[1]._id,
        lrNumber: 'LR-MH-004',
        loadingPoint: 'Bangalore', destination: 'Mumbai',
        pickupDate: new Date(now - 2 * 24 * 60 * 60 * 1000),
        deliveryDate: new Date(now + 1 * 24 * 60 * 60 * 1000),
        weight: 18, material: 'FMCG Products', freightAmount: 95000,
        dieselAdvance: 18000, driverAdvance: 6000,
        expenses: { tollCharges: 3800, fastagCharges: 1500, loadingCharges: 3500, unloadingCharges: 3500 },
        status: 'running',
      },
      {
        bookingDate: new Date(now - 20 * 24 * 60 * 60 * 1000),
        customer: customers[4]._id, vehicle: vehicles[4]._id, driver: drivers[4]._id,
        lrNumber: 'LR-MH-005',
        loadingPoint: 'Mumbai', destination: 'Kolkata',
        pickupDate: new Date(now - 20 * 24 * 60 * 60 * 1000),
        freightAmount: 135000, status: 'cancelled',
        cancelReason: 'Customer cancelled due to changed requirements',
      },
      {
        bookingDate: new Date(now - 8 * 24 * 60 * 60 * 1000),
        customer: customers[5]._id, vehicle: vehicles[5]._id, driver: drivers[5]._id,
        containerNumber: 'HLXU5554321', containerSize: '40ft', beNumber: 'BE2024006', lrNumber: 'LR-MH-006',
        loadingPoint: 'Nhava Sheva', destination: 'Vizag',
        pickupDate: new Date(now - 8 * 24 * 60 * 60 * 1000),
        deliveryDate: new Date(now + 4 * 24 * 60 * 60 * 1000),
        weight: 28, material: 'Steel Coils', freightAmount: 175000,
        dieselAdvance: 30000, driverAdvance: 10000,
        expenses: { tollCharges: 7500, fastagCharges: 3000, parkingCharges: 1500, loadingCharges: 6000, unloadingCharges: 6000, unionCharges: 4000 },
        status: 'running',
      },
    ];
    const trips = [];
    for (const data of tripData) { trips.push(await Trip.create(data)); }
    console.log('🗺️  Trips created');

    // Create invoices for completed/delivered trips
    const invoiceData = [
      {
        customer: customers[2]._id, trip: trips[2]._id,
        vehicleNumber: 'MH01EF9012', lrNumber: 'LR-MH-003',
        loadingPoint: 'Chennai', destination: 'Bangalore',
        freight: 45000, loadingCharges: 2000, unloadingCharges: 2000,
        subtotal: 49000, igst: 8820, totalTax: 8820, totalAmount: 57820,
        advancePaid: 0, totalPaid: 57820, balanceDue: 0,
        status: 'paid',
        invoiceDate: new Date(now - 12 * 24 * 60 * 60 * 1000),
      },
      {
        customer: customers[1]._id, trip: trips[1]._id,
        vehicleNumber: 'MH14CD5678', containerNumber: 'MSKU9876543', lrNumber: 'LR-MH-002',
        loadingPoint: 'Pune', destination: 'Delhi',
        freight: 120000, loadingCharges: 4000, unloadingCharges: 4000, unionCharges: 2000,
        subtotal: 130000, igst: 23400, totalTax: 23400, totalAmount: 153400,
        advancePaid: 25000, totalPaid: 50000, balanceDue: 78400,
        status: 'partial',
        invoiceDate: new Date(now - 3 * 24 * 60 * 60 * 1000),
      },
    ];
    const invoices = [];
    for (const data of invoiceData) { invoices.push(await Invoice.create(data)); }
    console.log('🧾 Invoices created');

    // Create some payments
    const paymentData = [
      { customer: customers[2]._id, trip: trips[2]._id, invoice: invoices[0]._id, amount: 57820, paymentType: 'received', partyType: 'customer', paymentMode: 'bank_transfer', referenceNumber: 'UTR2024001', paymentDate: new Date(now - 10 * 24 * 60 * 60 * 1000), category: 'full' },
      { customer: customers[1]._id, trip: trips[1]._id, invoice: invoices[1]._id, amount: 25000, paymentType: 'received', partyType: 'customer', paymentMode: 'upi', referenceNumber: 'UPI2024001', paymentDate: new Date(now - 5 * 24 * 60 * 60 * 1000), category: 'advance' },
      { customer: customers[1]._id, trip: trips[1]._id, invoice: invoices[1]._id, amount: 25000, paymentType: 'received', partyType: 'customer', paymentMode: 'bank_transfer', referenceNumber: 'UTR2024002', paymentDate: new Date(now - 1 * 24 * 60 * 60 * 1000), category: 'partial' },
      { vendor: vendors[1]._id, amount: 45000, paymentType: 'paid', partyType: 'vendor', paymentMode: 'bank_transfer', referenceNumber: 'UTR2024003', paymentDate: new Date(now - 7 * 24 * 60 * 60 * 1000), category: 'partial', notes: 'Diesel payment - IOCL Mumbai' },
    ];
    for (const data of paymentData) { await Payment.create(data); }
    console.log('💰 Payments created');

    // Create expenses
    const expenseData = [
      { date: new Date(now - 5 * 24 * 60 * 60 * 1000), category: 'diesel', amount: 45000, vehicle: vehicles[0]._id, trip: trips[0]._id, description: 'Diesel for JNPT-Hyderabad trip', paymentMode: 'upi' },
      { date: new Date(now - 10 * 24 * 60 * 60 * 1000), category: 'diesel', amount: 62000, vehicle: vehicles[1]._id, trip: trips[1]._id, description: 'Diesel for Pune-Delhi trip', paymentMode: 'cash' },
      { date: new Date(now - 3 * 24 * 60 * 60 * 1000), category: 'repair', amount: 18500, vehicle: vehicles[4]._id, vendor: vendors[2]._id, description: 'Engine overhaul - MH02IJ7890', paymentMode: 'bank_transfer' },
      { date: new Date(now - 1 * 24 * 60 * 60 * 1000), category: 'toll', amount: 3500, vehicle: vehicles[0]._id, trip: trips[0]._id, description: 'Toll charges JNPT to Pune', paymentMode: 'cash' },
      { date: new Date(now - 12 * 24 * 60 * 60 * 1000), category: 'tyre', amount: 28000, vehicle: vehicles[2]._id, description: '4 tyres replacement', paymentMode: 'bank_transfer' },
      { date: now, category: 'office_expenses', amount: 5500, description: 'Office stationery and supplies', paymentMode: 'cash' },
      { date: new Date(now - 2 * 24 * 60 * 60 * 1000), category: 'driver_salary', amount: 66000, description: 'March salary - 3 drivers', paymentMode: 'bank_transfer' },
      { date: new Date(now - 8 * 24 * 60 * 60 * 1000), category: 'insurance', amount: 125000, vehicle: vehicles[0]._id, description: 'Annual insurance renewal - MH12AB1234', paymentMode: 'bank_transfer' },
      { date: new Date(now - 6 * 24 * 60 * 60 * 1000), category: 'fastag', amount: 8500, description: 'FASTag recharge - 4 vehicles', paymentMode: 'upi' },
      { date: new Date(now - 4 * 24 * 60 * 60 * 1000), category: 'parking', amount: 2200, vehicle: vehicles[3]._id, trip: trips[3]._id, description: 'Overnight parking charges', paymentMode: 'cash' },
    ];
    for (const data of expenseData) { await Expense.create(data); }
    console.log('💸 Expenses created');

    console.log('\n✅ ========== SEED COMPLETE ==========');
    console.log('🔑 Login Credentials:');
    console.log('   Admin:      admin@tms.com      / Admin@123');
    console.log('   Manager:    manager@tms.com    / Admin@123');
    console.log('   Accountant: accountant@tms.com / Admin@123');
    console.log('   Dispatcher: dispatcher@tms.com / Admin@123');
    console.log('=====================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
