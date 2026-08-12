import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeInvoiceTotals } from "@/lib/invoiceTotals";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const where: any = { isDeleted: false };
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    if (startDate && endDate) {
      where.billDate = { gte: new Date(startDate), lte: new Date(endDate) };
    }
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.invoice.findMany({ where, orderBy: { billDate: "desc" }, skip, take: limit }),
      prisma.invoice.count({ where }),
    ]);

    return NextResponse.json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { billTotal, balance } = computeInvoiceTotals(body.particulars, body.advance);
    const invoice = await prisma.invoice.create({
      data: {
        billNo: body.billNo,
        billDate: body.billDate ? new Date(body.billDate) : undefined,
        beNo: body.beNo,
        billToName: body.billToName,
        billToAddress: body.billToAddress,
        gstPayableBy: body.gstPayableBy,
        tripDate: body.tripDate ? new Date(body.tripDate) : undefined,
        vehicleNumber: body.vehicleNumber,
        containerNumber: body.containerNumber,
        particulars: body.particulars || [],
        advance: body.advance || 0,
        billTotal,
        balance,
      },
    });
    return NextResponse.json({ success: true, data: invoice }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
