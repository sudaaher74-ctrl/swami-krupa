import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Company from "@/lib/models/Company";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDB();
    let company = await Company.findOne();
    if (!company) {
      company = await Company.create({ name: "My Transport Company" });
    }
    return NextResponse.json({ success: true, data: company });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    let company = await Company.findOne();
    if (!company) {
      company = await Company.create(body);
    } else {
      company = await Company.findByIdAndUpdate(company._id, body, { new: true, runValidators: true });
    }
    return NextResponse.json({ success: true, data: company });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
