import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeInvoiceTotals } from "@/lib/invoiceTotals";

export const runtime = "nodejs";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const invoice = await prisma.invoice.findFirst({ where: { id, isDeleted: false } });
    if (!invoice) return NextResponse.json({ success: false, message: "PO not found." }, { status: 404 });
    return NextResponse.json({ success: true, data: invoice });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await prisma.invoice.findFirst({ where: { id, isDeleted: false } });
    if (!existing) return NextResponse.json({ success: false, message: "PO not found." }, { status: 404 });

    const body = await request.json();
    const particulars = body.particulars ?? (existing.particulars as any[]);
    const advance = body.advance ?? existing.advance;
    const { billTotal, balance } = computeInvoiceTotals(particulars, advance);

    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        billNo: body.billNo ?? existing.billNo,
        billDate: body.billDate ? new Date(body.billDate) : existing.billDate,
        beNo: body.beNo ?? existing.beNo,
        billToName: body.billToName ?? existing.billToName,
        billToAddress: body.billToAddress ?? existing.billToAddress,
        gstPayableBy: body.gstPayableBy ?? existing.gstPayableBy,
        tripDate: body.tripDate ? new Date(body.tripDate) : existing.tripDate,
        vehicleNumber: body.vehicleNumber ?? existing.vehicleNumber,
        containerNumber: body.containerNumber ?? existing.containerNumber,
        particulars,
        advance,
        billTotal,
        balance,
      },
    });
    return NextResponse.json({ success: true, data: invoice });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await prisma.invoice.findFirst({ where: { id, isDeleted: false } });
    if (!existing) return NextResponse.json({ success: false, message: "PO not found." }, { status: 404 });
    await prisma.invoice.update({ where: { id }, data: { isDeleted: true, deletedAt: new Date() } });
    return NextResponse.json({ success: true, message: "PO deleted." });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
