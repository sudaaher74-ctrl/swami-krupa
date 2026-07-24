const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice, duplicateInvoice, generatePDF } = require('../controllers/invoiceController');

router.use(protect);
router.route('/').get(getInvoices).post(createInvoice);
router.route('/:id').get(getInvoice).put(updateInvoice).delete(authorize('admin', 'manager', 'accountant'), deleteInvoice);
router.post('/:id/duplicate', duplicateInvoice);
router.get('/:id/pdf', generatePDF);

module.exports = router;
