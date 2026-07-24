const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const Trip = require('../models/Trip');
const Payment = require('../models/Payment');
const PDFDocument = require('pdfkit');

function numberToWords(num) {
  if (num === 0) return 'ZERO ONLY';
  const a = ['','ONE ','TWO ','THREE ','FOUR ', 'FIVE ','SIX ','SEVEN ','EIGHT ','NINE ','TEN ','ELEVEN ','TWELVE ','THIRTEEN ','FOURTEEN ','FIFTEEN ','SIXTEEN ','SEVENTEEN ','EIGHTEEN ','NINETEEN '];
  const b = ['', '', 'TWENTY','THIRTY','FORTY','FIFTY', 'SIXTY','SEVENTY','EIGHTY','NINETY'];
  let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return ''; 
  let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'CRORE ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'LAKH ' : '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'THOUSAND ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'HUNDRED ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'AND ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'ONLY' : 'ONLY';
  return str.trim();
}

const getInvoices = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.customer) filter.customer = req.query.customer;
    if (req.query.startDate && req.query.endDate) {
      filter.invoiceDate = { $gte: new Date(req.query.startDate), $lte: new Date(req.query.endDate) };
    }
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      Invoice.find(filter).populate('customer trip').sort('-invoiceDate').skip(skip).limit(limit).lean(),
      Invoice.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('customer trip');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    res.status(200).json({ success: true, data: invoice });
  } catch (err) { next(err); }
};

const createInvoice = async (req, res, next) => {
  try {
    req.body.createdBy = req.user._id;
    const invoice = await Invoice.create(req.body);
    if (req.body.trip) {
      await Trip.findByIdAndUpdate(req.body.trip, { invoice: invoice._id, isInvoiced: true });
    }
    await Customer.findByIdAndUpdate(req.body.customer, {
      $inc: { outstandingBalance: invoice.totalAmount, totalInvoiced: invoice.totalAmount },
    });
    const populated = await Invoice.findById(invoice._id).populate('customer trip');
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

const updateInvoice = async (req, res, next) => {
  try {
    req.body.updatedBy = req.user._id;
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    }).populate('customer trip');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    res.status(200).json({ success: true, data: invoice });
  } catch (err) { next(err); }
};

const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    if (invoice.status === 'paid') {
      return res.status(400).json({ success: false, message: 'Cannot delete a paid invoice.' });
    }
    await Invoice.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    res.status(200).json({ success: true, message: 'Invoice deleted.' });
  } catch (err) { next(err); }
};

const duplicateInvoice = async (req, res, next) => {
  try {
    const original = await Invoice.findById(req.params.id).lean();
    if (!original) return res.status(404).json({ success: false, message: 'Invoice not found.' });
    const { _id, invoiceNumber, createdAt, updatedAt, pdfUrl, ...rest } = original;
    const duplicate = await Invoice.create({
      ...rest,
      isDuplicate: true,
      originalInvoice: original._id,
      status: 'draft',
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, data: duplicate });
  } catch (err) { next(err); }
};

const generatePDF = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('customer trip');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found.' });

    const doc = new PDFDocument({ margin: 25, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
    doc.pipe(res);

    const startX = 25;
    const startY = 25;
    const width = 545; // 595 - 50
    const endX = startX + width;
    let y = startY;

    // Outer Box
    doc.rect(startX, startY, width, 792).stroke(); // 842 - 50 = 792 height

    // Header Texts
    y += 5;
    doc.fontSize(8).font('Helvetica-Bold').text('Subject To Navi Mumbai Jurisdiction', startX, y, { width, align: 'center' });
    y += 12;
    doc.fontSize(22).font('Helvetica-Bold').fillColor('red').text('SWAMI KRUPA', startX, y, { width, align: 'center' });
    doc.fillColor('black');
    y += 24;
    doc.fontSize(10).font('Helvetica-Bold').text('FLEET OWNERS & TRANSPORT CONTRACTORS', startX, y, { width, align: 'center' });
    y += 14;
    doc.fontSize(8).font('Helvetica-Bold').text('LAXMI ASHIRWAD, SHOP NO 20, PLOT NO 23, SECTOR 25, KAMOTHE, NAVI MUMBAI.410209', startX, y, { width, align: 'center' });
    y += 12;
    doc.font('Helvetica-Bold').text('Email- swamikrupa@gmail.com  MOB :- 9920447041 / 9372613393', startX, y, { width, align: 'center' });
    y += 12;
    doc.font('Helvetica-Bold').text('TRANSID-27AHEPG1220H1ZX   PAN NO-AHEPG1220H', startX, y, { width, align: 'center' });
    y += 12;
    doc.font('Helvetica-Bold').text('UDYAM REG.NO : UDYAM-MH-33-0449000', startX, y, { width, align: 'center' });
    y += 15;

    // Header Divider 1
    doc.moveTo(startX, y).lineTo(endX, y).stroke();
    y += 4;
    
    // TAX INVOICE Title
    doc.fontSize(11).font('Helvetica-Bold').text('TAX INVOICE', startX, y, { width, align: 'center' });
    y += 15;

    // Header Divider 2
    doc.moveTo(startX, y).lineTo(endX, y).stroke();
    y += 4;

    // Customer & Invoice Details
    doc.fontSize(9).font('Helvetica-Bold');
    doc.text(`M/S.  ${invoice.customer?.customerName || ''}`, startX + 5, y, { width: 300 });
    
    // Check if there is a company name
    if(invoice.customer?.companyName) {
        doc.font('Helvetica').text(`${invoice.customer?.companyName}`, startX + 25, y + 12, { width: 300 });
    }

    doc.font('Helvetica-Bold').text(`BILL NO :- ${invoice.invoiceNumber}`, startX + 350, y);
    y += 20;
    doc.text(`DATE :-     ${new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}`, startX + 350, y);
    y += 30;

    let routeText = "";
    if (invoice.loadingPoint && invoice.destination) {
       routeText = `${invoice.loadingPoint} TO ${invoice.destination}`;
    }
    
    doc.text(`BE NO :-  ${invoice.lrNumber || ''}    DT.${invoice.trip?.bookingDate ? new Date(invoice.trip.bookingDate).toLocaleDateString('en-IN') : ''}`, startX + 5, y);
    y += 15;

    // Table Header Divider
    doc.moveTo(startX, y).lineTo(endX, y).stroke();
    
    // Table Columns
    const cols = {
      sn: { x: startX, w: 25 },
      date: { x: startX + 25, w: 60 },
      vehicle: { x: startX + 85, w: 75 },
      container: { x: startX + 160, w: 65 },
      particulars: { x: startX + 225, w: 180 },
      weight: { x: startX + 405, w: 45 },
      advance: { x: startX + 450, w: 45 },
      amount: { x: startX + 495, w: 50 },
    };

    y += 5;
    doc.fontSize(8).font('Helvetica-Bold');
    doc.text('S.N.', cols.sn.x, y, { width: cols.sn.w, align: 'center' });
    doc.text('Date', cols.date.x, y, { width: cols.date.w, align: 'center' });
    doc.text('Vehicle No.', cols.vehicle.x, y, { width: cols.vehicle.w, align: 'center' });
    doc.text('Container No', cols.container.x, y, { width: cols.container.w, align: 'center' });
    doc.text('P A R T I C U L A R S', cols.particulars.x, y, { width: cols.particulars.w, align: 'center' });
    doc.text('Weight', cols.weight.x, y, { width: cols.weight.w, align: 'center' });
    doc.text('Advance', cols.advance.x, y, { width: cols.advance.w, align: 'center' });
    doc.text('Amount', cols.amount.x, y, { width: cols.amount.w, align: 'center' });
    y += 12;

    // Header Bottom Divider
    doc.moveTo(startX, y).lineTo(endX, y).stroke();
    const tableHeaderY = y; 

    // Table Content
    y += 5;
    doc.font('Helvetica');
    
    // Main Row
    doc.text('1', cols.sn.x, y, { width: cols.sn.w, align: 'center' });
    doc.text(new Date(invoice.invoiceDate).toLocaleDateString('en-IN'), cols.date.x, y, { width: cols.date.w, align: 'center' });
    doc.text(invoice.vehicleNumber || '', cols.vehicle.x, y, { width: cols.vehicle.w, align: 'center' });
    
    const containerStr = invoice.containerNumber ? invoice.containerNumber : 'Lcl';
    doc.text(containerStr, cols.container.x, y, { width: cols.container.w, align: 'center' });
    
    // Particulars and Amounts
    let py = y;
    if (routeText) {
        doc.font('Helvetica-Bold').text(routeText.toUpperCase(), cols.particulars.x + 5, py, { width: cols.particulars.w - 10, align: 'center' });
        py += 15;
    }
    
    doc.font('Helvetica-Bold');
    doc.text('FREIGHT', cols.particulars.x + 5, py, { width: cols.particulars.w - 10, align: 'center' });
    doc.text('2.00', cols.weight.x, py, { width: cols.weight.w, align: 'center' }); // Weight is hardcoded 2.00 in example
    doc.text((invoice.freight || 0).toFixed(2), cols.amount.x, py, { width: cols.amount.w - 2, align: 'right' });
    py += 15;

    const extraCharges = [
        ['LOADING CHARGES', invoice.loadingCharges],
        ['UNLOADING CHARGES', invoice.unloadingCharges],
        ['UNION CHARGES', invoice.unionCharges],
        ['DETENTION CHARGES', invoice.detentionCharges],
        ['EXTRA CHARGES', invoice.extraCharges],
        ['OTHER CHARGES', invoice.otherCharges],
    ].filter(([, v]) => v > 0);

    extraCharges.forEach(([desc, amt]) => {
        doc.text(desc, cols.particulars.x + 5, py, { width: cols.particulars.w - 10, align: 'center' });
        doc.text(amt.toFixed(2), cols.amount.x, py, { width: cols.amount.w - 2, align: 'right' });
        py += 15;
    });

    if (invoice.cgst > 0) {
        doc.text(`CGST (${invoice.cgst}%)`, cols.particulars.x + 5, py, { width: cols.particulars.w - 10, align: 'center' });
        const cgstAmt = (invoice.subtotal * (invoice.cgst / 100)).toFixed(2);
        doc.text(cgstAmt, cols.amount.x, py, { width: cols.amount.w - 2, align: 'right' });
        py += 15;
    }
    if (invoice.sgst > 0) {
        doc.text(`SGST (${invoice.sgst}%)`, cols.particulars.x + 5, py, { width: cols.particulars.w - 10, align: 'center' });
        const sgstAmt = (invoice.subtotal * (invoice.sgst / 100)).toFixed(2);
        doc.text(sgstAmt, cols.amount.x, py, { width: cols.amount.w - 2, align: 'right' });
        py += 15;
    }
    if (invoice.igst > 0) {
        doc.text(`IGST (${invoice.igst}%)`, cols.particulars.x + 5, py, { width: cols.particulars.w - 10, align: 'center' });
        const igstAmt = (invoice.subtotal * (invoice.igst / 100)).toFixed(2);
        doc.text(igstAmt, cols.amount.x, py, { width: cols.amount.w - 2, align: 'right' });
        py += 15;
    }

    // Set Y to the bottom area (fixed height for table)
    y = 660; 

    // Draw Vertical Lines
    doc.moveTo(cols.date.x, tableHeaderY - 17).lineTo(cols.date.x, y).stroke();
    doc.moveTo(cols.vehicle.x, tableHeaderY - 17).lineTo(cols.vehicle.x, y).stroke();
    doc.moveTo(cols.container.x, tableHeaderY - 17).lineTo(cols.container.x, y).stroke();
    doc.moveTo(cols.particulars.x, tableHeaderY - 17).lineTo(cols.particulars.x, y).stroke();
    doc.moveTo(cols.weight.x, tableHeaderY - 17).lineTo(cols.weight.x, y).stroke();
    doc.moveTo(cols.advance.x, tableHeaderY - 17).lineTo(cols.advance.x, y).stroke();
    doc.moveTo(cols.amount.x, tableHeaderY - 17).lineTo(cols.amount.x, y).stroke();

    // Table Footer Divider 1
    doc.moveTo(startX, y).lineTo(endX, y).stroke();

    // Bottom Summary
    let sumY = y + 4;
    doc.fontSize(8).font('Helvetica-Bold');
    doc.text('COMPANY NAME : SWAMI KRUPA', startX + 5, sumY);
    
    // Right side Bill Total
    doc.moveTo(cols.advance.x, y).lineTo(cols.advance.x, y + 42).stroke();
    doc.text('Bill Total :-', cols.advance.x + 2, sumY);
    doc.text((invoice.totalAmount || 0).toFixed(2), cols.amount.x, sumY, { width: cols.amount.w - 2, align: 'right' });
    sumY += 14;

    doc.moveTo(startX, sumY - 4).lineTo(endX, sumY - 4).stroke();
    doc.text('BANK NAME : GS MAHANAGAR CO-OPERATIVE BANK LTD     BRANCH : Turbhe 400705', startX + 5, sumY);
    
    doc.text('Advance :-', cols.advance.x + 2, sumY);
    doc.text((invoice.advancePaid || 0).toFixed(2), cols.amount.x, sumY, { width: cols.amount.w - 2, align: 'right' });
    sumY += 14;

    doc.moveTo(startX, sumY - 4).lineTo(endX, sumY - 4).stroke();
    doc.text('ACCOUNT NO : 010011200005485  IFSC: MCBL0960010', startX + 5, sumY);

    doc.text('Balance :-', cols.advance.x + 2, sumY);
    doc.text((invoice.balanceDue || 0).toFixed(2), cols.amount.x, sumY, { width: cols.amount.w - 2, align: 'right' });
    sumY += 10;

    doc.moveTo(startX, sumY).lineTo(endX, sumY).stroke();
    sumY += 4;
    
    const amountInWords = numberToWords(Math.round(invoice.totalAmount || 0));
    doc.text(`Rupees : ${amountInWords}`, startX + 5, sumY);
    sumY += 14;
    
    doc.text(`GST TAX PAYABLE BY ${invoice.customer?.companyName || invoice.customer?.customerName || ''}`, startX + 5, sumY);
    sumY += 14;

    doc.moveTo(startX, sumY - 4).lineTo(endX, sumY - 4).stroke();
    
    // Bottom most area
    doc.fontSize(7).font('Helvetica');
    doc.text('E.&.O.E', startX + 5, sumY);
    doc.text('1. Interest will be charged @ 18% in the bill is not Paid 5 Days after presentation', startX + 5, sumY + 8);
    doc.text('2.We are not Responsible for Leakage Breakage Damage, Thief & Fire', startX + 5, sumY + 16);
    doc.text('3. We do not own more than 10 vehicles.', startX + 5, sumY + 24);

    doc.fontSize(10).font('Helvetica-Bold').fillColor('red');
    doc.text('For SWAMI KRUPA', cols.particulars.x, sumY, { width: cols.amount.x - cols.particulars.x + cols.amount.w, align: 'center' });
    
    doc.fillColor('black');
    doc.text('Proprietor', cols.particulars.x, sumY + 30, { width: cols.amount.x - cols.particulars.x + cols.amount.w, align: 'center' });

    doc.end();
  } catch (err) { next(err); }
};

module.exports = { getInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice, duplicateInvoice, generatePDF };
