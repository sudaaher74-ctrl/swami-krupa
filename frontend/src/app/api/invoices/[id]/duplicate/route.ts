import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const original = await prisma.invoice.findFirst({ where: { id, isDeleted: false } });
    if (!original) return NextResponse.json({ success: false, message: "PO not found." }, { status: 404 });

    const { id: _id, createdAt, updatedAt, particulars, ...rest } = original;
    const duplicate = await prisma.invoice.create({
      data: { ...rest, particulars: particulars ?? [], billNo: `${rest.billNo}-COPY` },
    });
    return NextResponse.json({ success: true, data: duplicate }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
