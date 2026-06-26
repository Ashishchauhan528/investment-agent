"use client";
import { useState } from "react";
import SearchBar from "@/components/SearchBar";
import ResearchReport from "@/components/ResearchReport";
import RecentSearches from "@/components/RecentSearches";

export default function Home() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchedCompany, setSearchedCompany] = useState("");

  const handleSearch = async (companyName) => {
    setLoading(true);
    setError(null);
    setReport(null);
    setSearchedCompany(companyName);

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Research failed.");
      setReport(data.report);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setReport(null);
    setError(null);
    setSearchedCompany("");
  };

  return (
    <main className="main-layout">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-inner">
          <div className="logo-group">
            <span className="logo-icon">◈</span>
            <span className="logo-text">AXIOM</span>
            <span className="logo-tag">Investment Intelligence</span>
          </div>
          <div className="header-meta">
            <span className="live-dot" />
            <span className="live-label">AI Agent Live</span>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-eyebrow">Powered by LangGraph · Groq · Tavily</div>
        <h1 className="hero-title">
          Should you <span className="hero-accent">invest</span>?
        </h1>
        <p className="hero-sub">
          Enter any company. Our AI agent researches news, financials, and market
          signals — then delivers a clear verdict in seconds.
        </p>
        <SearchBar onSearch={handleSearch} loading={loading} />
      </section>

      {/* ── Results Area ── */}
      <section className="results-section">
        {loading && <LoadingState company={searchedCompany} />}

        {error && <ErrorState message={error} onBack={handleBack} />}

        {report && !loading && (
          <>
            <button className="back-btn" onClick={handleBack}>
              ← Back to Dashboard
            </button>
            <ResearchReport report={report} />
          </>
        )}

        {!loading && !report && !error && (
          <RecentSearches onSelect={handleSearch} />
        )}
      </section>

      {/* ── Footer ── */}
      <footer className="footer">
        <p>AXIOM is an AI research tool. Not financial advice. Always do your own due diligence.</p>
      </footer>
    </main>
  );
}

function LoadingState({ company }) {
  const steps = [
    "Scanning recent news and market sentiment...",
    "Fetching financial fundamentals...",
    "Analysing competitive landscape...",
    "Synthesising investment thesis...",
  ];

  return (
    <div className="loading-card">
      <div className="scanner-bar" />
      <div className="loading-header">
        <span className="loading-ticker">{company.toUpperCase()}</span>
        <span className="loading-badge">ANALYSING</span>
      </div>
      <div className="loading-steps">
        {steps.map((s, i) => (
          <div key={i} className="loading-step">
            <span className="step-dot" />
            <span>{s}</span>
          </div>
        ))}
      </div>
      <p className="loading-note">This takes 15–30 seconds. The agent is doing real research.</p>
    </div>
  );
}

function ErrorState({ message, onBack }) {
  return (
    <div>
      <button className="back-btn" onClick={onBack}>
        ← Back to Dashboard
      </button>
      <div className="error-card">
        <span className="error-icon">⚠</span>
        <div>
          <p className="error-title">Research failed</p>
          <p className="error-msg">{message}</p>
        </div>
      </div>
    </div>
  );
}