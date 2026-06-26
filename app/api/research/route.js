import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongoose";
import Report from "@/lib/db/models/Report";
import { runResearchAgent } from "@/lib/agent/researchAgent";

export async function POST(request) {
  console.log("🚀 ROUTE HIT - Day 2 version"); // You must see this in terminal

  try {
    const body = await request.json();
    const { companyName } = body;

    if (!companyName || typeof companyName !== "string" || !companyName.trim()) {
      return NextResponse.json(
        { success: false, error: "companyName is required." },
        { status: 400 }
      );
    }

    const name = companyName.trim();
    await connectDB();

    // Cache check — skip if researched in last 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const cached = await Report.findOne({
      companyName: { $regex: new RegExp(`^${name}$`, "i") },
      createdAt: { $gte: oneDayAgo },
    }).sort({ createdAt: -1 });

    if (cached) {
      console.log(`📦 Cache hit for "${name}"`);
      return NextResponse.json({ success: true, source: "cache", report: cached });
    }

    // Run the real agent
    console.log(`🔍 Running research agent for: "${name}"`);
    const agentOutput = await runResearchAgent(name);
    console.log(`✅ Agent finished — Verdict: ${agentOutput.verdict}`);

    const report = await Report.create({
      companyName: agentOutput.companyName || name,
      ticker: agentOutput.ticker || "N/A",
      verdict: ["INVEST", "PASS", "NEUTRAL"].includes(agentOutput.verdict)
        ? agentOutput.verdict
        : "NEUTRAL",
      confidenceScore: Number(agentOutput.confidenceScore) || 0,
      reasoning: agentOutput.reasoning || "",
      bullishPoints: agentOutput.bullishPoints || [],
      risks: agentOutput.risks || [],
      financialData: agentOutput.financialData || {},
      newsSummary: agentOutput.newsSummary || [],
      sector: agentOutput.sector || "Unknown",
    });

    return NextResponse.json({ success: true, source: "agent", report }, { status: 201 });

  } catch (error) {
    console.error("❌ /api/research error:", error.message);
    console.error("❌ FULL STACK:", error.stack);
    return NextResponse.json(
      { success: false, error: "Research failed.", details: error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { message: "POST { companyName } to research a company." },
    { status: 200 }
  );
}