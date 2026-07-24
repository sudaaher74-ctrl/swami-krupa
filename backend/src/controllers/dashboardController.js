const Trip = require('../models/Trip');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const Customer = require('../models/Customer');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Vendor = require('../models/Vendor');

// @desc  Dashboard KPIs and chart data
// @route GET /api/dashboard
const getDashboard = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

    // Run all aggregations in parallel
    const [
      todayRevenue, monthRevenue, totalRevenue,
      todayExpenses, monthExpenses, totalExpenses,
      pendingPayments, receivedPayments,
      totalCustomers, totalVendors,
      vehicleStats, driverStats,
      tripStats, monthlyChart,
    ] = await Promise.all([
      // Today's revenue (invoices created today)
      Invoice.aggregate([{ $match: { invoiceDate: { $gte: today, $lte: todayEnd }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      // Monthly revenue
      Invoice.aggregate([{ $match: { invoiceDate: { $gte: monthStart, $lte: monthEnd }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      // Total revenue
      Invoice.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      // Today's expenses
      Expense.aggregate([{ $match: { date: { $gte: today, $lte: todayEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      // Monthly expenses
      Expense.aggregate([{ $match: { date: { $gte: monthStart, $lte: monthEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      // Total expenses
      Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      // Pending payments (outstanding invoices)
      Invoice.aggregate([{ $match: { status: { $in: ['sent', 'partial', 'overdue'] } } }, { $group: { _id: null, total: { $sum: '$balanceDue' } } }]),
      // Total received payments
      Payment.aggregate([{ $match: { paymentType: 'received' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      // Counts
      Customer.countDocuments(),
      Vendor.countDocuments(),
      // Vehicle stats
      Vehicle.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      // Driver stats
      Driver.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      // Trip stats
      Trip.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      // Monthly chart data (last 12 months)
      Invoice.aggregate([
        { $match: { invoiceDate: { $gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)) } } },
        { $group: { _id: { year: { $year: '$invoiceDate' }, month: { $month: '$invoiceDate' } }, revenue: { $sum: '$totalAmount' } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    // Monthly expense chart
    const expenseChart = await Expense.aggregate([
      { $match: { date: { $gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)) } } },
      { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' } }, expenses: { $sum: '$amount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Expense by category
    const expenseByCategory = await Expense.aggregate([
      { $match: { date: { $gte: monthStart } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    const vehicleMap = vehicleStats.reduce((acc, v) => { acc[v._id] = v.count; return acc; }, {});
    const driverMap = driverStats.reduce((acc, d) => { acc[d._id] = d.count; return acc; }, {});
    const tripMap = tripStats.reduce((acc, t) => { acc[t._id] = t.count; return acc; }, {});

    const totalRevenueAmt = totalRevenue[0]?.total || 0;
    const totalExpensesAmt = totalExpenses[0]?.total || 0;

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          todayRevenue: todayRevenue[0]?.total || 0,
          monthRevenue: monthRevenue[0]?.total || 0,
          totalRevenue: totalRevenueAmt,
          todayExpenses: todayExpenses[0]?.total || 0,
          monthExpenses: monthExpenses[0]?.total || 0,
          totalExpenses: totalExpensesAmt,
          totalProfit: totalRevenueAmt - totalExpensesAmt,
          pendingPayments: pendingPayments[0]?.total || 0,
          receivedPayments: receivedPayments[0]?.total || 0,
          outstandingAmount: pendingPayments[0]?.total || 0,
          totalCustomers,
          totalVendors,
          totalVehicles: Object.values(vehicleMap).reduce((a, b) => a + b, 0),
          availableVehicles: vehicleMap['available'] || 0,
          vehiclesOnTrip: vehicleMap['on_trip'] || 0,
          driversAvailable: driverMap['available'] || 0,
          driversOnTrip: driverMap['on_trip'] || 0,
          todayTrips: tripMap['pending'] || 0,
          runningTrips: tripMap['running'] || 0,
          completedTrips: tripMap['completed'] || 0,
          cancelledTrips: tripMap['cancelled'] || 0,
        },
        charts: {
          monthly: monthlyChart.map((m) => ({
            label: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
            revenue: m.revenue,
            expenses: expenseChart.find((e) => e._id.year === m._id.year && e._id.month === m._id.month)?.expenses || 0,
          })),
          expenseByCategory,
        },
      },
    });
  } catch (err) { next(err); }
};

// @desc  Global Search
// @route GET /api/search
const globalSearch = async (req, res, next) => {
  try {
    const { q, limit = 5 } = req.query;
    if (!q || q.length < 2) {
      return res.status(200).json({ success: true, data: {} });
    }

    const regex = new RegExp(q, 'i');
    const [customers, vendors, vehicles, drivers, trips, invoices] = await Promise.all([
      Customer.find({ $or: [{ customerName: regex }, { companyName: regex }, { phone: regex }, { gst: regex }] }).limit(+limit).select('customerName companyName phone customerCode').lean(),
      Vendor.find({ $or: [{ vendorName: regex }, { companyName: regex }, { mobile: regex }] }).limit(+limit).select('vendorName companyName mobile vendorCode').lean(),
      Vehicle.find({ $or: [{ vehicleNumber: regex }, { ownerName: regex }] }).limit(+limit).select('vehicleNumber vehicleType status').lean(),
      Driver.find({ $or: [{ driverName: regex }, { mobile: regex }, { licenseNumber: regex }] }).limit(+limit).select('driverName mobile driverCode status').lean(),
      Trip.find({ $or: [{ tripNumber: regex }, { containerNumber: regex }, { beNumber: regex }, { lrNumber: regex }] }).limit(+limit).select('tripNumber status loadingPoint destination').lean(),
      Invoice.find({ invoiceNumber: regex }).limit(+limit).select('invoiceNumber status totalAmount invoiceDate').lean(),
    ]);

    res.status(200).json({ success: true, data: { customers, vendors, vehicles, drivers, trips, invoices } });
  } catch (err) { next(err); }
};

module.exports = { getDashboard, globalSearch };
