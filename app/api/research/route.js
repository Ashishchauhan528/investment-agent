import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongoose";
import Report from "@/lib/db/models/Report";

/**
 * POST /api/research
 *
 * Day 1 version: just verifies the DB connection is working.
 * Day 2 will replace the body of this function with the full LangGraph agent call.
 *
 * Test it with:
 *   curl -X POST http://localhost:3000/api/research \
 *     -H "Content-Type: application/json" \
 *     -d '{"companyName": "Reliance Industries"}'
 */
export async function POST(request) {
  try {
    // 1. Parse the incoming request body
    const body = await request.json();
    const { companyName } = body;

    // 2. Basic validation
    if (!companyName || typeof companyName !== "string" || companyName.trim() === "") {
      return NextResponse.json(
        { success: false, error: "companyName is required and must be a non-empty string." },
        { status: 400 }
      );
    }

    // 3. Connect to MongoDB (uses cached connection if already open)
    await connectDB();

    // 4. Check if we already have a recent report for this company
    //    "Recent" = created within the last 24 hours — no need to re-research
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existingReport = await Report.findOne({
      companyName: { $regex: new RegExp(`^${companyName.trim()}$`, "i") }, // case-insensitive match
      createdAt: { $gte: oneDayAgo },
    }).sort({ createdAt: -1 });

    if (existingReport) {
      // Cache hit — return the stored report instantly
      return NextResponse.json({
        success: true,
        source: "cache",
        message: `Found existing report for "${companyName}" from the last 24 hours.`,
        report: existingReport,
      });
    }

    // 5. No cached report found — this is where the LangGraph agent will run (Day 2).
    //    For now, we insert a placeholder to confirm the DB write is working.
    const placeholderReport = await Report.create({
      companyName: companyName.trim(),
      ticker: "TEST",
      verdict: "NEUTRAL",
      confidenceScore: 0,
      reasoning:
        "This is a Day 1 placeholder. The AI agent will replace this on Day 2.",
      bullishPoints: ["DB connection is working ✅"],
      risks: ["Agent not built yet"],
      sector: "Testing",
    });

    // 6. Return success response
    return NextResponse.json(
      {
        success: true,
        source: "agent", // Will be "agent" when real agent runs
        message: `DB connection verified. Placeholder report created for "${companyName}".`,
        report: placeholderReport,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ /api/research error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error. Check your MONGODB_URI in .env.local.",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/research
 * Not used for research — return a helpful message.
 */
export async function GET() {
  return NextResponse.json(
    { message: "Send a POST request with { companyName } to research a company." },
    { status: 200 }
  );
}