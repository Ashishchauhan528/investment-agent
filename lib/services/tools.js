import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { TavilySearch } from "@langchain/tavily";

// ─── TOOL 1: Tavily Web Search ────────────────────────────────────────────────
// NOTE: Using @langchain/tavily (not @langchain/community) — correct for langgraph setups
export const searchTool = new TavilySearch({
  maxResults: 6,
  apiKey: process.env.TAVILY_API_KEY,
});

// ─── TOOL 2: Alpha Vantage Financials ────────────────────────────────────────
export const financialDataTool = tool(
  async ({ ticker }) => {
    const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;
    const base = "https://www.alphavantage.co/query";

    try {
      const [overviewRes, incomeRes] = await Promise.all([
        fetch(`${base}?function=OVERVIEW&symbol=${ticker}&apikey=${API_KEY}`),
        fetch(`${base}?function=INCOME_STATEMENT&symbol=${ticker}&apikey=${API_KEY}`),
      ]);

      const overview = await overviewRes.json();
      const income = await incomeRes.json();

      if (overview.Note || overview.Information) {
        return JSON.stringify({
          error: "Alpha Vantage rate limit hit. Proceeding with web search data only.",
          ticker,
        });
      }

      const latestIncome = income?.annualReports?.[0] || {};

      return JSON.stringify({
        ticker: overview.Symbol || ticker,
        name: overview.Name,
        sector: overview.Sector,
        industry: overview.Industry,
        marketCap: overview.MarketCapitalization,
        peRatio: overview.PERatio,
        eps: overview.EPS,
        revenuePerShare: overview.RevenuePerShareTTM,
        profitMargin: overview.ProfitMargin,
        operatingMarginTTM: overview.OperatingMarginTTM,
        returnOnEquityTTM: overview.ReturnOnEquityTTM,
        revenueTTM: overview.RevenueTTM,
        quarterlyEarningsGrowthYOY: overview.QuarterlyEarningsGrowthYOY,
        quarterlyRevenueGrowthYOY: overview.QuarterlyRevenueGrowthYOY,
        analystTargetPrice: overview.AnalystTargetPrice,
        week52High: overview["52WeekHigh"],
        week52Low: overview["52WeekLow"],
        dividendYield: overview.DividendYield,
        beta: overview.Beta,
        debtToEquity: overview.DebtEquityRatio,
        annualRevenue: latestIncome.totalRevenue,
        annualNetIncome: latestIncome.netIncome,
        annualGrossProfit: latestIncome.grossProfit,
      });
    } catch (err) {
      return JSON.stringify({
        error: `Failed to fetch financial data: ${err.message}`,
        ticker,
      });
    }
  },
  {
    name: "get_financial_data",
    description:
      "Fetch quantitative financial data for a stock ticker: P/E ratio, revenue, profit margins, EPS, market cap, debt levels, and growth rates.",
    schema: z.object({
      ticker: z.string().describe("The stock ticker symbol, e.g. AAPL or TATAMOTORS.BSE"),
    }),
  }
);