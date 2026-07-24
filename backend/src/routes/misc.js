const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getPayments, getPayment, createPayment, updatePayment, deletePayment } = require('../controllers/paymentController');
const { getExpenses, getExpense, createExpense, updateExpense, deleteExpense, getExpenseSummary } = require('../controllers/expenseController');
const { getIncomes, getIncome, createIncome, updateIncome, deleteIncome } = require('../controllers/incomeController');
const { getDashboard, globalSearch } = require('../controllers/dashboardController');
const { getProfitLoss, getGSTReport, getOutstandingReport, getVehicleProfitability, exportExcel } = require('../controllers/reportController');

// Dashboard
router.get('/dashboard', protect, getDashboard);
router.get('/search', protect, globalSearch);

// Payments
router.use('/payments', protect);
router.route('/payments').get(getPayments).post(createPayment);
router.route('/payments/:id').get(getPayment).put(updatePayment).delete(deletePayment);

// Expenses
router.use('/expenses', protect);
router.get('/expenses/summary', getExpenseSummary);
router.route('/expenses').get(getExpenses).post(createExpense);
router.route('/expenses/:id').get(getExpense).put(updateExpense).delete(deleteExpense);

// Income
router.use('/income', protect);
router.route('/income').get(getIncomes).post(createIncome);
router.route('/income/:id').get(getIncome).put(updateIncome).delete(deleteIncome);

// Reports
router.use('/reports', protect);
router.get('/reports/profit-loss', getProfitLoss);
router.get('/reports/gst', getGSTReport);
router.get('/reports/outstanding', getOutstandingReport);
router.get('/reports/vehicle-profitability', getVehicleProfitability);
router.get('/reports/export/excel', exportExcel);

module.exports = router;
