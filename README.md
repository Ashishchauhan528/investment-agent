# AXIOM — AI Investment Research Agent

> **Live Demo:** https://investment-agent-hkm3adi75-chauhanashish0831-gmailcoms-projects.vercel.app

An AI-powered investment research agent that takes a company name, conducts multi-source research using a LangGraph ReAct agent, and returns a structured **INVEST / PASS / NEUTRAL** verdict with full reasoning — in under 30 seconds.

Built for the **InsideIIM × Altuni AI Labs** AI Product Development Engineer internship assignment.

---

## Overview

AXIOM is a full-stack AI agent application. The user types any company name — listed or unlisted, Indian or global — and the agent:

1. Searches the web for recent news, analyst sentiment, and market positioning (via Tavily)
2. Fetches quantitative financial data — P/E ratio, revenue, EPS, profit margins (via Alpha Vantage)
3. Synthesises all findings using a Groq-hosted LLM (Llama 3.3 70B) orchestrated through a LangGraph ReAct loop
4. Returns a structured investment report: verdict, confidence score, bull/bear points, financial snapshot, and key intelligence
5. Stores the report in MongoDB Atlas and serves it instantly on repeat queries (24-hour cache)

The UI is a dark fintech-grade interface built in Next.js with a live scanning animation during analysis, an animated SVG confidence ring, and a recent research dashboard.

---

## How to Run It

### Prerequisites
- Node.js 18+
- A MongoDB Atlas account (free tier works)
- API keys for: Groq, Tavily, Alpha Vantage

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/investment-agent.git
cd investment-agent
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create `.env.local` in the project root
```env
MONGODB_URI=your_mongodb_atlas_connection_string
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key
```

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### API Keys — Where to Get Them (all free)
| Key | Source |
|---|---|
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) |
| `TAVILY_API_KEY` | [tavily.com](https://tavily.com) |
| `ALPHA_VANTAGE_API_KEY` | [alphavantage.co](https://www.alphavantage.co/support/#api-key) |
| `MONGODB_URI` | [MongoDB Atlas](https://cloud.mongodb.com) → Connect → Drivers |

---

## How It Works

### Architecture

```
User Input (Company Name)
        │
        ▼
Next.js Frontend (React)
        │
        ▼ POST /api/research
Next.js API Route (Serverless)
        │
        ├─► MongoDB Cache Check (24-hour window)
        │       └─► Cache Hit → Return instantly
        │
        └─► LangGraph ReAct Agent
                │
                ├─► Tool 1: Tavily Web Search
                │     ├── Query 1: "[company] stock analysis 2025 outlook"
                │     └── Query 2: "[company] recent news competitors"
                │
                ├─► Tool 2: Alpha Vantage Financial Data
                │     └── P/E, EPS, Revenue, Margins, Market Cap
                │
                └─► Groq LLM (Llama 3.3 70B)
                        └── Synthesise → Structured JSON Report
                                │
                                ▼
                        MongoDB Atlas (Save Report)
                                │
                                ▼
                        API Response → UI Render
```

### Key Files
```
investment-agent/
├── app/
│   ├── page.jsx                  # Main UI — search, results, dashboard
│   ├── layout.jsx                # Root layout + metadata
│   ├── globals.css               # Full design system (dark fintech theme)
│   └── api/
│       ├── research/route.js     # POST — runs agent, saves to MongoDB
│       └── history/route.js      # GET — fetches 12 most recent reports
├── components/
│   ├── SearchBar.jsx             # Input with quick-hint chips
│   ├── ResearchReport.jsx        # Full report card with confidence ring
│   └── RecentSearches.jsx        # Dashboard grid of past analyses
└── lib/
    ├── agent/
    │   └── researchAgent.js      # LangGraph ReAct agent + system prompt
    ├── services/
    │   └── tools.js              # Tavily + Alpha Vantage tool definitions
    └── db/
        ├── mongoose.js           # Cached MongoDB connection (Next.js pattern)
        └── models/Report.js      # Mongoose schema for research reports
```

### Agent Loop (LangGraph ReAct)

The agent follows the **ReAct pattern** (Reason → Act → Observe → Repeat):

1. **Reason:** Given a company name, plan what to search
2. **Act:** Call `tavily_search` with a targeted query
3. **Observe:** Read results, decide next action
4. **Act:** Call `tavily_search` again for news/competitors
5. **Observe:** Combine findings, identify the stock ticker
6. **Act:** Call `get_financial_data` with the ticker
7. **Observe:** All data collected
8. **Reason + Output:** Synthesise into structured JSON verdict

---

## Key Decisions & Trade-offs

### LLM: Groq (Llama 3.3 70B) over Google Gemini
Gemini ran into configuration and API version conflicts during LangGraph node setup (`v1beta` endpoint incompatibilities). Groq resolved this by offering a highly stable, OpenAI-compatible API with ultra-low latency inference, which significantly optimised our multi-step agent loop. The trade-off is Groq's free tier has a daily token limit (100K TPD), which can be exhausted under heavy testing — mitigated by the 24-hour MongoDB cache.

### Database: MongoDB Atlas over SQL
Research reports are unstructured, nested JSON objects — financial data fields vary between companies, news summaries are arrays, and the schema evolves as the agent improves. MongoDB stores this natively without migrations. It also powers the 24-hour cache lookup and the recent searches dashboard seamlessly. The trade-off is weaker relational querying, which is not needed for this use case.

### Framework: Next.js over separate React + Express
Next.js consolidates the React frontend and Node.js serverless API into a single codebase. This eliminated the need to manage two separate servers, simplifies environment variable handling, and makes Vercel deployment a one-click operation. The trade-off is that Next.js serverless functions have execution time limits (mitigated via `vercel.json` `maxDuration: 60`).

### Financial Data: Alpha Vantage free tier
Alpha Vantage provides solid fundamental data (P/E, EPS, revenue, margins) for free. The trade-off is 25 API calls/day and limited coverage for non-US tickers (Indian stocks return sparse data). The agent handles this gracefully — if Alpha Vantage returns no data, it falls back entirely to Tavily web research and notes the limitation in the report.

### What Was Left Out
- **Real-time stock prices** — would require a paid data provider (Yahoo Finance, Polygon.io)
- **Portfolio tracking** — comparing multiple companies side by side
- **Chart visualisations** — price history graphs, revenue trend charts
- **User authentication** — reports are currently shared across all sessions

---

## Example Runs

### 1. Apple Inc → INVEST (80% Confidence)
> Apple maintains dominant market share across its ecosystem, with consistent revenue growth driven by Services (now its highest-margin segment). Strong brand loyalty, a $3T+ market cap, and expanding AI integration across its product line signal continued compounding. Risks include regulatory antitrust pressure in the EU and dependence on iPhone revenue concentration.

**Bullish:** Services revenue growth, ecosystem lock-in, AI product integration  
**Risks:** EU regulatory pressure, iPhone revenue concentration, China market exposure

---

### 2. Zomato → NEUTRAL (60% Confidence)
> Zomato has achieved profitability and holds a strong position in India's food delivery duopoly alongside Swiggy. However, the stock trades at elevated valuations relative to earnings, and its quick commerce (Blinkit) expansion requires sustained capital expenditure. The long-term thesis is positive but near-term uncertainty warrants a neutral stance.

**Bullish:** First Indian food-tech to achieve profitability, Blinkit growth  
**Risks:** High valuation multiples, intense competition, cash burn from expansion

---

### 3. Enron → PASS (80% Confidence)
> Enron Corporation filed for bankruptcy in December 2001 following the discovery of systematic accounting fraud and off-balance-sheet debt concealment. The company no longer exists as a publicly traded entity. No investment thesis can be constructed for a dissolved fraudulent enterprise.

**Risks:** Company dissolved, criminal fraud, no active operations

---

## What I Would Improve With More Time

1. **Streaming agent steps to the UI** — Use Next.js streaming responses to show each agent tool call in real time (which tool is running, what it found), making the analysis feel live rather than a black box wait
2. **Multi-company comparison view** — Let users research 2-3 companies side by side to compare verdicts, confidence scores, and financial metrics on one screen
3. **Real-time price data** — Integrate a live price feed (Polygon.io or Yahoo Finance) to show current stock price alongside the AI verdict
4. **User accounts + saved watchlists** — Allow users to save companies and get re-analysed alerts when significant news drops
5. **Chart visualisations** — Revenue trend, P/E history, and price charts using Recharts or D3 to make the financial snapshot section more visual

---

## Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React, CSS (custom design system) |
| Backend | Next.js API Routes (serverless) |
| AI Orchestration | LangGraph.js (ReAct agent) |
| LLM | Groq — Llama 3.3 70B Versatile |
| Web Search | Tavily API |
| Financial Data | Alpha Vantage API |
| Database | MongoDB Atlas + Mongoose |
| Deployment | Vercel |

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB Atlas connection string |
| `GROQ_API_KEY` | ✅ | Groq LLM API key |
| `TAVILY_API_KEY` | ✅ | Tavily web search API key |
| `ALPHA_VANTAGE_API_KEY` | ✅ | Alpha Vantage financial data key |

