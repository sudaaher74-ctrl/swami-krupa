import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Invoice from "@/lib/models/Invoice";

export const runtime = "nodejs";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const original = await Invoice.findById(id).lean<any>();
    if (!original) return NextResponse.json({ success: false, message: "PO not found." }, { status: 404 });
    const { _id, createdAt, updatedAt, ...rest } = original;
    const duplicate = await Invoice.create({ ...rest, billNo: `${rest.billNo}-COPY` });
    return NextResponse.json({ success: true, data: duplicate }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
