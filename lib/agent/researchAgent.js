import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { ChatGroq } from "@langchain/groq";
import { HumanMessage } from "@langchain/core/messages";
import { searchTool, financialDataTool } from "@/lib/services/tools";

// ─── LLM ─────────────────────────────────────────────────────────────────────
const llm = new ChatGroq({
  model: "llama-3.3-70b-versatile",
  apiKey: process.env.GROQ_API_KEY,
  temperature: 0.2,
});

// ─── SYSTEM PROMPT ────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are an expert investment research analyst with 20 years of experience at top-tier hedge funds. Your job is to research companies and produce structured investment reports.

RESEARCH PROCESS (follow this order every time):
1. Use the "tavily_search" tool to search for: "[company name] stock analysis 2024 2025 business outlook revenue growth risks"
2. Use the "tavily_search" tool again to search for: "[company name] recent news competitors market position"
3. Use the "get_financial_data" tool to fetch quantitative financial metrics using the company's stock ticker.
4. Synthesize all findings into a final investment report.

RULES:
- You MUST call both tavily_search and get_financial_data before writing the final report.
- Base your verdict strictly on evidence gathered — never on assumptions.
- If financial data is unavailable (rate limit or unknown ticker), base verdict on qualitative research only and note this.
- Be specific — cite actual numbers, percentages, and facts in your reasoning.
- CRITICAL: If both web_search and get_financial_data yield absolutely no matching data, invalid ticker responses, or indicate that the company does not exist, your verdict MUST be "PASS", your reasoning must clearly state that the entity was not found or is not a real/valid company, and your confidenceScore MUST be strictly set to 0 (never 50).

FINAL OUTPUT FORMAT:
After completing all research, return ONLY a valid JSON object with NO markdown fences, no backticks, no explanation — just the raw JSON:

{
  "ticker": "STOCK_TICKER or N/A",
  "verdict": "INVEST or PASS or NEUTRAL",
  "confidenceScore": <integer 0-100>,
  "reasoning": "<2-3 sentence paragraph explaining the overall verdict with specific evidence>",
  "bullishPoints": ["<point 1>", "<point 2>", "<point 3>"],
  "risks": ["<risk 1>", "<risk 2>", "<risk 3>"],
  "financialData": {
    "peRatio": "<value or N/A>",
    "marketCap": "<value or N/A>",
    "revenueGrowth": "<value or N/A>",
    "profitMargin": "<value or N/A>",
    "debtToEquity": "<value or N/A>",
    "eps": "<value or N/A>"
  },
  "newsSummary": ["<key finding 1>", "<key finding 2>", "<key finding 3>"],
  "sector": "<sector name>"
}`;

// ─── AGENT ────────────────────────────────────────────────────────────────────
const agent = createReactAgent({
  llm,
  tools: [searchTool, financialDataTool],
  stateModifier: SYSTEM_PROMPT,
});

// ─── MAIN EXPORT ─────────────────────────────────────────────────────────────
export async function runResearchAgent(companyName) {
  console.log(`\n🤖 Agent starting for: "${companyName}"`);

  let result;
  try {
    result = await agent.invoke({
      messages: [
        new HumanMessage(
          `Research this company thoroughly and produce an investment report: "${companyName}". 
          Use tavily_search twice for news/analysis, then get_financial_data for financials, then return the JSON report.`
        ),
      ],
    });
  } catch (agentErr) {
    console.error("❌ AGENT INVOKE FAILED:", agentErr.message);
    console.error("❌ FULL ERROR STACK:", agentErr.stack);
    throw agentErr;
  }

  const messages = result.messages;
  console.log(`📨 Agent finished. Total messages: ${messages.length}`);

  const lastMessage = messages[messages.length - 1];
  const rawContent = lastMessage.content;
  console.log(`📄 Raw agent output:\n${rawContent}`);

  const cleaned = rawContent
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
    console.log(`✅ JSON parsed successfully. Verdict: ${parsed.verdict}`);
  } catch (parseErr) {
    console.error("❌ JSON PARSE FAILED:", parseErr.message);
    console.error("❌ Cleaned content was:", cleaned);
    parsed = {
      ticker: "N/A",
      verdict: "NEUTRAL",
      confidenceScore: 0,
      reasoning: `Agent completed research but returned malformed JSON. Error: ${parseErr.message}`,
      bullishPoints: [],
      risks: ["JSON parsing failed — check server terminal logs"],
      financialData: {},
      newsSummary: [],
      sector: "Unknown",
    };
  }

  return { ...parsed, companyName };
}