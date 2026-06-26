import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongoose";
import Report from "@/lib/db/models/Report";

export async function GET() {
  try {
    await connectDB();
    const reports = await Report.find({})
      .sort({ createdAt: -1 })
      .limit(12)
      .select("companyName ticker verdict confidenceScore sector createdAt");

    return NextResponse.json({ success: true, reports });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}