import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  try {
    let company = await prisma.company.findFirst();
    if (!company) {
      company = await prisma.company.create({ data: { name: "My Transport Company" } });
    }
    return NextResponse.json({ success: true, data: company });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const data = {
      jurisdiction: body.jurisdiction,
      name: body.name,
      tagline: body.tagline,
      addressLine: body.addressLine,
      email: body.email,
      mobile: body.mobile,
      pan: body.pan,
      gst: body.gst,
      bankName: body.bank?.bankName,
      branch: body.bank?.branch,
      accountNumber: body.bank?.accountNumber,
      ifsc: body.bank?.ifsc,
      terms: body.terms,
      proprietorLabel: body.proprietorLabel,
    };

    let company = await prisma.company.findFirst();
    if (!company) {
      company = await prisma.company.create({ data: { ...data, name: data.name || "My Transport Company" } });
    } else {
      company = await prisma.company.update({ where: { id: company.id }, data });
    }
    return NextResponse.json({ success: true, data: company });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
