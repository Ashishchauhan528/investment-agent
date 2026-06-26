"use client";
import { useEffect, useState } from "react";

const VERDICT_COLOR = { INVEST: "var(--green)", PASS: "var(--red)", NEUTRAL: "var(--gold)" };

export default function RecentSearches({ onSelect }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetch("/api/history")
      .then((r) => r.json())
      .then((d) => { if (d.success) setHistory(d.reports); })
      .catch(() => {});
  }, []);

  if (!history.length) return (
    <div className="empty-state">
      <span className="empty-icon">◈</span>
      <p className="empty-title">Ready to research</p>
      <p className="empty-sub">Type a company name above to get an AI-powered investment analysis.</p>
    </div>
  );

  return (
    <div className="history-section">
      <div className="history-header">
        <span className="history-title">Recent Research</span>
        <span className="history-count">{history.length} reports</span>
      </div>
      <div className="history-grid">
        {history.map((r) => (
          <button key={r._id} className="history-card" onClick={() => onSelect(r.companyName)}>
            <div className="hc-top">
              <span className="hc-company">{r.companyName}</span>
              <span className="hc-verdict" style={{ color: VERDICT_COLOR[r.verdict] }}>
                {r.verdict}
              </span>
            </div>
            <div className="hc-bottom">
              <span className="hc-sector">{r.sector}</span>
              <span className="hc-score" style={{ color: VERDICT_COLOR[r.verdict] }}>
                {r.confidenceScore}% confidence
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}