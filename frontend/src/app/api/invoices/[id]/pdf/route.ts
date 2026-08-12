import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { connectDB } from "@/lib/mongodb";
import Invoice from "@/lib/models/Invoice";
import Company from "@/lib/models/Company";

export const runtime = "nodejs";

function numberToWords(num: number): string {
  if (num === 0) return "ZERO ONLY";
  const a = ["", "ONE ", "TWO ", "THREE ", "FOUR ", "FIVE ", "SIX ", "SEVEN ", "EIGHT ", "NINE ", "TEN ", "ELEVEN ", "TWELVE ", "THIRTEEN ", "FOURTEEN ", "FIFTEEN ", "SIXTEEN ", "SEVENTEEN ", "EIGHTEEN ", "NINETEEN "];
  const b = ["", "", "TWENTY", "THIRTY", "FORTY", "FIFTY", "SIXTY", "SEVENTY", "EIGHTY", "NINETY"];
  const n = ("000000000" + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return "";
  let str = "";
  str += (Number(n[1]) != 0) ? (a[Number(n[1])] || b[Number(n[1][0])] + " " + a[Number(n[1][1])]) + "CRORE " : "";
  str += (Number(n[2]) != 0) ? (a[Number(n[2])] || b[Number(n[2][0])] + " " + a[Number(n[2][1])]) + "LAKH " : "";
  str += (Number(n[3]) != 0) ? (a[Number(n[3])] || b[Number(n[3][0])] + " " + a[Number(n[3][1])]) + "THOUSAND " : "";
  str += (Number(n[4]) != 0) ? (a[Number(n[4])] || b[Number(n[4][0])] + " " + a[Number(n[4][1])]) + "HUNDRED " : "";
  str += (Number(n[5]) != 0) ? ((str != "") ? "AND " : "") + (a[Number(n[5])] || b[Number(n[5][0])] + " " + a[Number(n[5][1])]) + "ONLY" : "ONLY";
  return str.trim();
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const invoice = await Invoice.findById(id).lean<any>();
  if (!invoice) return NextResponse.json({ success: false, message: "PO not found." }, { status: 404 });
  const company = ((await Company.findOne().lean<any>()) || {}) as any;

  const chunks: Buffer[] = [];
  const doc = new PDFDocument({ margin: 25, size: "A4" });
  doc.on("data", (chunk) => chunks.push(chunk));

  const startX = 25;
  const startY = 25;
  const width = 545;
  const endX = startX + width;
  let y = startY;

  doc.rect(startX, startY, width, 792).stroke();

  y += 5;
  doc.fontSize(8).font("Helvetica-Bold").text(company.jurisdiction || "", startX, y, { width, align: "center" });
  y += 12;
  doc.fontSize(22).font("Helvetica-Bold").fillColor("red").text(company.name || "", startX, y, { width, align: "center" });
  doc.fillColor("black");
  y += 24;
  doc.fontSize(10).font("Helvetica-Bold").text(company.tagline || "", startX, y, { width, align: "center" });
  y += 14;
  if (company.addressLine) {
    doc.fontSize(8).font("Helvetica-Bold").text(company.addressLine, startX, y, { width, align: "center" });
    y += 12;
  }
  doc.font("Helvetica-Bold").text(`Email- ${company.email || ""}  MOB :-${company.mobile || ""}`, startX, y, { width, align: "center" });
  y += 12;
  const ids: string[] = [];
  if (company.gst) ids.push(`GSTIN-${company.gst}`);
  if (company.pan) ids.push(`PAN NO-${company.pan}`);
  if (ids.length) {
    doc.font("Helvetica-Bold").text(ids.join("   "), startX, y, { width, align: "center" });
    y += 12;
  }
  y += 3;

  doc.moveTo(startX, y).lineTo(endX, y).stroke();
  y += 4;

  doc.fontSize(11).font("Helvetica-Bold").text("TAX INVOICE", startX, y, { width, align: "center" });
  y += 15;

  doc.moveTo(startX, y).lineTo(endX, y).stroke();
  y += 4;

  doc.fontSize(9).font("Helvetica-Bold");
  doc.text(`M/S.  ${invoice.billToName || ""}`, startX + 5, y, { width: 300 });
  if (invoice.billToAddress) {
    doc.font("Helvetica").fontSize(8).text(invoice.billToAddress, startX + 25, y + 12, { width: 300 });
  }

  doc.fontSize(9).font("Helvetica-Bold").text(`BILL NO :- ${invoice.billNo || ""}`, startX + 350, y);
  y += 20;
  doc.text(`DATE :-     ${invoice.billDate ? new Date(invoice.billDate).toLocaleDateString("en-IN") : ""}`, startX + 350, y);
  y += 30;

  doc.text(`BE NO :-  ${invoice.beNo || ""}`, startX + 5, y);
  y += 15;

  doc.moveTo(startX, y).lineTo(endX, y).stroke();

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
  doc.fontSize(8).font("Helvetica-Bold");
  doc.text("S.N.", cols.sn.x, y, { width: cols.sn.w, align: "center" });
  doc.text("Date", cols.date.x, y, { width: cols.date.w, align: "center" });
  doc.text("Vehicle No.", cols.vehicle.x, y, { width: cols.vehicle.w, align: "center" });
  doc.text("Container No", cols.container.x, y, { width: cols.container.w, align: "center" });
  doc.text("P A R T I C U L A R S", cols.particulars.x, y, { width: cols.particulars.w, align: "center" });
  doc.text("Weight", cols.weight.x, y, { width: cols.weight.w, align: "center" });
  doc.text("Advance", cols.advance.x, y, { width: cols.advance.w, align: "center" });
  doc.text("Amount", cols.amount.x, y, { width: cols.amount.w, align: "center" });
  y += 12;

  doc.moveTo(startX, y).lineTo(endX, y).stroke();
  const tableHeaderY = y;

  y += 5;
  doc.font("Helvetica");

  doc.text("1", cols.sn.x, y, { width: cols.sn.w, align: "center" });
  doc.text(invoice.tripDate ? new Date(invoice.tripDate).toLocaleDateString("en-IN") : "", cols.date.x, y, { width: cols.date.w, align: "center" });
  doc.text(invoice.vehicleNumber || "", cols.vehicle.x, y, { width: cols.vehicle.w, align: "center" });
  doc.text(invoice.containerNumber || "Lcl", cols.container.x, y, { width: cols.container.w, align: "center" });

  let py = y;
  (invoice.particulars || []).forEach((p: any) => {
    doc.font("Helvetica-Bold").text((p.description || "").toUpperCase(), cols.particulars.x + 5, py, { width: cols.particulars.w - 10, align: "center" });
    if (p.weight) doc.text(p.weight, cols.weight.x, py, { width: cols.weight.w, align: "center" });
    if (p.advance) {
      doc.text((p.advance || 0).toFixed(2), cols.advance.x, py, { width: cols.advance.w - 2, align: "right" });
    }
    doc.text((p.amount || 0).toFixed(2), cols.amount.x, py, { width: cols.amount.w - 2, align: "right" });
    py += 15;
  });

  y = 660;

  doc.moveTo(cols.date.x, tableHeaderY - 17).lineTo(cols.date.x, y).stroke();
  doc.moveTo(cols.vehicle.x, tableHeaderY - 17).lineTo(cols.vehicle.x, y).stroke();
  doc.moveTo(cols.container.x, tableHeaderY - 17).lineTo(cols.container.x, y).stroke();
  doc.moveTo(cols.particulars.x, tableHeaderY - 17).lineTo(cols.particulars.x, y).stroke();
  doc.moveTo(cols.weight.x, tableHeaderY - 17).lineTo(cols.weight.x, y).stroke();
  doc.moveTo(cols.advance.x, tableHeaderY - 17).lineTo(cols.advance.x, y).stroke();
  doc.moveTo(cols.amount.x, tableHeaderY - 17).lineTo(cols.amount.x, y).stroke();

  doc.moveTo(startX, y).lineTo(endX, y).stroke();

  let sumY = y + 4;
  doc.fontSize(8).font("Helvetica-Bold");
  doc.text(`COMPANY NAME : ${company.name || ""}`, startX + 5, sumY);

  doc.moveTo(cols.advance.x, y).lineTo(cols.advance.x, y + 42).stroke();
  doc.text("Bill Total :-", cols.advance.x + 2, sumY);
  doc.text((invoice.billTotal || 0).toFixed(2), cols.amount.x, sumY, { width: cols.amount.w - 2, align: "right" });
  sumY += 14;

  doc.moveTo(startX, sumY - 4).lineTo(endX, sumY - 4).stroke();
  const bank = company.bank || {};
  doc.text(`BANK NAME : ${bank.bankName || ""}     BRANCH : ${bank.branch || ""}`, startX + 5, sumY);

  doc.text("Advance :-", cols.advance.x + 2, sumY);
  doc.text((invoice.advance || 0).toFixed(2), cols.amount.x, sumY, { width: cols.amount.w - 2, align: "right" });
  sumY += 14;

  doc.moveTo(startX, sumY - 4).lineTo(endX, sumY - 4).stroke();
  doc.text(`ACCOUNT NO : ${bank.accountNumber || ""}  IFSC CODE : ${bank.ifsc || ""}`, startX + 5, sumY);

  doc.text("Balance :-", cols.advance.x + 2, sumY);
  doc.text((invoice.balance || 0).toFixed(2), cols.amount.x, sumY, { width: cols.amount.w - 2, align: "right" });
  sumY += 10;

  doc.moveTo(startX, sumY).lineTo(endX, sumY).stroke();
  sumY += 4;

  const amountInWords = numberToWords(Math.round(invoice.billTotal || 0));
  doc.text(`Rupess : ${amountInWords}`, startX + 5, sumY);
  sumY += 14;

  doc.text(`GST TAX PAYABLE BY ${invoice.gstPayableBy || invoice.billToName || ""}`, startX + 5, sumY);
  sumY += 14;

  doc.moveTo(startX, sumY - 4).lineTo(endX, sumY - 4).stroke();

  doc.fontSize(7).font("Helvetica");
  doc.text("E.&.O.E", startX + 5, sumY);
  (company.terms || []).forEach((term: string, i: number) => {
    doc.text(`${i + 1}. ${term}`, startX + 5, sumY + 8 + i * 8);
  });

  doc.fontSize(10).font("Helvetica-Bold").fillColor("red");
  doc.text(`For ${company.name || ""}`, cols.particulars.x, sumY, { width: cols.amount.x - cols.particulars.x + cols.amount.w, align: "center" });

  doc.fillColor("black");
  doc.text(company.proprietorLabel || "Proprietor", cols.particulars.x, sumY + 30, { width: cols.amount.x - cols.particulars.x + cols.amount.w, align: "center" });

  const pdfBuffer: Buffer = await new Promise((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.end();
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.billNo}.pdf"`,
    },
  });
}
