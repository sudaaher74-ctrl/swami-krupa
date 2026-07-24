const Invoice = require('../models/Invoice');
const Expense = require('../models/Expense');
const Payment = require('../models/Payment');
const Trip = require('../models/Trip');
const Customer = require('../models/Customer');
const Vehicle = require('../models/Vehicle');
const ExcelJS = require('exceljs');

// Helper: date range filter
const dateRange = (start, end) => ({
  $gte: start ? new Date(start) : new Date('2000-01-01'),
  $lte: end ? new Date(end) : new Date(),
});

// @desc  Profit & Loss Report
// @route GET /api/reports/profit-loss
const getProfitLoss = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const dr = dateRange(startDate, endDate);

    const [revenues, expenses] = await Promise.all([
      Invoice.aggregate([
        { $match: { invoiceDate: dr, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Expense.aggregate([
        { $match: { date: dr } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
    ]);

    const totalRevenue = revenues[0]?.total || 0;
    const totalExpenses = expenses.reduce((sum, e) => sum + e.total, 0);

    res.status(200).json({
      success: true,
      data: {
        period: { startDate, endDate },
        revenue: { total: totalRevenue, invoiceCount: revenues[0]?.count || 0 },
        expenses: { total: totalExpenses, breakdown: expenses },
        grossProfit: totalRevenue - totalExpenses,
        profitMargin: totalRevenue > 0 ? (((totalRevenue - totalExpenses) / totalRevenue) * 100).toFixed(2) : 0,
      },
    });
  } catch (err) { next(err); }
};

// @desc  GST Report
// @route GET /api/reports/gst
const getGSTReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const invoices = await Invoice.find({
      invoiceDate: dateRange(startDate, endDate),
      status: { $ne: 'cancelled' },
    }).populate('customer', 'customerName gst').sort('invoiceDate').lean();

    const summary = invoices.reduce(
      (acc, inv) => {
        acc.totalTaxable += inv.subtotal || 0;
        acc.totalCGST += inv.cgst || 0;
        acc.totalSGST += inv.sgst || 0;
        acc.totalIGST += inv.igst || 0;
        acc.totalTax += inv.totalTax || 0;
        return acc;
      },
      { totalTaxable: 0, totalCGST: 0, totalSGST: 0, totalIGST: 0, totalTax: 0 }
    );

    res.status(200).json({ success: true, data: { period: { startDate, endDate }, summary, invoices } });
  } catch (err) { next(err); }
};

// @desc  Outstanding Report
// @route GET /api/reports/outstanding
const getOutstandingReport = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({
      status: { $in: ['sent', 'partial', 'overdue'] },
    }).populate('customer', 'customerName companyName phone').sort('dueDate').lean();

    const grouped = invoices.reduce((acc, inv) => {
      const customerId = inv.customer?._id?.toString();
      if (!acc[customerId]) {
        acc[customerId] = { customer: inv.customer, invoices: [], total: 0 };
      }
      acc[customerId].invoices.push(inv);
      acc[customerId].total += inv.balanceDue || 0;
      return acc;
    }, {});

    res.status(200).json({ success: true, data: Object.values(grouped) });
  } catch (err) { next(err); }
};

// @desc  Vehicle profitability report
// @route GET /api/reports/vehicle-profitability
const getVehicleProfitability = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const dr = dateRange(startDate, endDate);

    const [trips, expenses] = await Promise.all([
      Trip.aggregate([
        { $match: { bookingDate: dr, status: { $ne: 'cancelled' } } },
        { $group: { _id: '$vehicle', totalRevenue: { $sum: '$freightAmount' }, totalExpenses: { $sum: '$totalExpenses' }, tripCount: { $sum: 1 } } },
      ]),
      Expense.aggregate([
        { $match: { date: dr, vehicle: { $ne: null } } },
        { $group: { _id: '$vehicle', totalExpenses: { $sum: '$amount' } } },
      ]),
    ]);

    const Vehicle = require('../models/Vehicle');
    const vehicleIds = [...new Set([...trips.map((t) => t._id), ...expenses.map((e) => e._id)])].filter(Boolean);
    const vehicles = await Vehicle.find({ _id: { $in: vehicleIds } }).select('vehicleNumber vehicleType').lean();
    const vehicleMap = vehicles.reduce((acc, v) => { acc[v._id] = v; return acc; }, {});

    const result = vehicleIds.map((vid) => {
      const trip = trips.find((t) => t._id?.toString() === vid?.toString()) || {};
      const exp = expenses.find((e) => e._id?.toString() === vid?.toString()) || {};
      const revenue = trip.totalRevenue || 0;
      const totalExp = (trip.totalExpenses || 0) + (exp.totalExpenses || 0);
      return {
        vehicle: vehicleMap[vid],
        tripCount: trip.tripCount || 0,
        revenue,
        expenses: totalExp,
        profit: revenue - totalExp,
        profitMargin: revenue > 0 ? (((revenue - totalExp) / revenue) * 100).toFixed(2) : 0,
      };
    }).sort((a, b) => b.profit - a.profit);

    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
};

// @desc  Export to Excel
// @route GET /api/reports/export/excel
const exportExcel = async (req, res, next) => {
  try {
    const { type, startDate, endDate } = req.query;
    const dr = dateRange(startDate, endDate);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'TMS ERP';
    workbook.created = new Date();

    let data = [];
    let sheet;

    if (type === 'trips') {
      data = await Trip.find({ bookingDate: dr }).populate('customer vehicle driver').lean();
      sheet = workbook.addWorksheet('Trips');
      sheet.columns = [
        { header: 'Trip No', key: 'tripNumber', width: 15 },
        { header: 'Date', key: 'bookingDate', width: 15 },
        { header: 'Customer', key: 'customer', width: 25 },
        { header: 'Vehicle', key: 'vehicle', width: 15 },
        { header: 'Driver', key: 'driver', width: 20 },
        { header: 'Route', key: 'route', width: 30 },
        { header: 'Freight', key: 'freight', width: 15 },
        { header: 'Expenses', key: 'expenses', width: 15 },
        { header: 'Profit', key: 'profit', width: 15 },
        { header: 'Status', key: 'status', width: 12 },
      ];
      data.forEach((t) => {
        sheet.addRow({
          tripNumber: t.tripNumber,
          bookingDate: new Date(t.bookingDate).toLocaleDateString('en-IN'),
          customer: t.customer?.customerName || '',
          vehicle: t.vehicle?.vehicleNumber || '',
          driver: t.driver?.driverName || '',
          route: `${t.loadingPoint || ''} → ${t.destination || ''}`,
          freight: t.freightAmount,
          expenses: t.totalExpenses,
          profit: t.profit,
          status: t.status,
        });
      });
    } else if (type === 'invoices') {
      data = await Invoice.find({ invoiceDate: dr }).populate('customer').lean();
      sheet = workbook.addWorksheet('Invoices');
      sheet.columns = [
        { header: 'Invoice No', key: 'invoiceNumber', width: 15 },
        { header: 'Date', key: 'invoiceDate', width: 15 },
        { header: 'Customer', key: 'customer', width: 25 },
        { header: 'Amount', key: 'totalAmount', width: 15 },
        { header: 'Paid', key: 'totalPaid', width: 15 },
        { header: 'Balance', key: 'balanceDue', width: 15 },
        { header: 'Status', key: 'status', width: 12 },
      ];
      data.forEach((inv) => {
        sheet.addRow({
          invoiceNumber: inv.invoiceNumber,
          invoiceDate: new Date(inv.invoiceDate).toLocaleDateString('en-IN'),
          customer: inv.customer?.customerName || '',
          totalAmount: inv.totalAmount,
          totalPaid: inv.totalPaid,
          balanceDue: inv.balanceDue,
          status: inv.status,
        });
      });
    } else if (type === 'expenses') {
      data = await Expense.find({ date: dr }).populate('vehicle driver').lean();
      sheet = workbook.addWorksheet('Expenses');
      sheet.columns = [
        { header: 'Expense No', key: 'expenseNumber', width: 15 },
        { header: 'Date', key: 'date', width: 15 },
        { header: 'Category', key: 'category', width: 20 },
        { header: 'Amount', key: 'amount', width: 15 },
        { header: 'Vehicle', key: 'vehicle', width: 15 },
        { header: 'Description', key: 'description', width: 30 },
      ];
      data.forEach((e) => {
        sheet.addRow({
          expenseNumber: e.expenseNumber,
          date: new Date(e.date).toLocaleDateString('en-IN'),
          category: e.category,
          amount: e.amount,
          vehicle: e.vehicle?.vehicleNumber || '',
          description: e.description || '',
        });
      });
    }

    // Style header row
    if (sheet) {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
      sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-report.xlsx"`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) { next(err); }
};

module.exports = { getProfitLoss, getGSTReport, getOutstandingReport, getVehicleProfitability, exportExcel };
