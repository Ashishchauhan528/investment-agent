import mongoose from "mongoose";

/**
 * Schema for a single company research report.
 * Stores everything the agent produces so we can:
 *   1. Return instant results on repeated searches (cache hit)
 *   2. Show a "Recent Searches" history in the UI
 */
const ReportSchema = new mongoose.Schema(
  {
    // The company name exactly as the user typed it
    companyName: {
      type: String,
      required: true,
      trim: true,
    },

    // Uppercase stock ticker, e.g. "RELIANCE" or "AAPL"
    ticker: {
      type: String,
      trim: true,
      uppercase: true,
      default: "N/A",
    },

    // Final verdict from the agent
    verdict: {
      type: String,
      enum: ["INVEST", "PASS", "NEUTRAL"],
      required: true,
    },

    // Confidence score 0–100 (e.g. 78 means "78% confident")
    confidenceScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },

    // One-paragraph summary of why the agent reached this verdict
    reasoning: {
      type: String,
      required: true,
    },

    // Array of positive signals the agent found
    bullishPoints: {
      type: [String],
      default: [],
    },

    // Array of risks or red flags the agent found
    risks: {
      type: [String],
      default: [],
    },

    // Raw financial snapshot (revenue, PE ratio, etc.)
    financialData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // Latest news headlines the agent used for sentiment
    newsSummary: {
      type: [String],
      default: [],
    },

    // The sector / industry (e.g. "Technology", "Energy")
    sector: {
      type: String,
      default: "Unknown",
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Compound index: faster lookups when we search by company name
ReportSchema.index({ companyName: 1, createdAt: -1 });

/**
 * Prevent Mongoose from re-compiling the model on every hot-reload
 * in Next.js development mode. This is the standard Next.js pattern.
 */
const Report = mongoose.models.Report || mongoose.model("Report", ReportSchema);

export default Report;