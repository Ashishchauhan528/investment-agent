"use client";

const VERDICT_CONFIG = {
  INVEST: { label: "INVEST", color: "var(--green)", bg: "rgba(45,212,160,0.08)", icon: "↑" },
  PASS:   { label: "PASS",   color: "var(--red)",   bg: "rgba(244,100,95,0.08)",  icon: "↓" },
  NEUTRAL:{ label: "NEUTRAL",color: "var(--gold)",  bg: "rgba(201,168,76,0.08)",  icon: "→" },
};

export default function ResearchReport({ report }) {
  const v = VERDICT_CONFIG[report.verdict] || VERDICT_CONFIG.NEUTRAL;
  const score = report.confidenceScore || 0;

  return (
    <div className="report-root">

      {/* ── Top: Verdict + Meta ── */}
      <div className="verdict-card" style={{ "--v-color": v.color, "--v-bg": v.bg }}>
        <div className="verdict-left">
          <div className="verdict-company">{report.companyName}</div>
          <div className="verdict-ticker">{report.ticker} · {report.sector}</div>
          <div className="verdict-badge" style={{ color: v.color, background: v.bg }}>
            <span className="verdict-icon">{v.icon}</span>
            {v.label}
          </div>
        </div>
        <div className="verdict-right">
          <ConfidenceRing score={score} color={v.color} />
        </div>
      </div>

      {/* ── Reasoning ── */}
      <div className="section-card">
        <SectionLabel>Analyst Reasoning</SectionLabel>
        <p className="reasoning-text">{report.reasoning}</p>
      </div>

      {/* ── Bull / Bear ── */}
      <div className="two-col">
        <div className="section-card">
          <SectionLabel color="var(--green)">Bullish Signals</SectionLabel>
          <ul className="point-list">
            {(report.bullishPoints || []).map((p, i) => (
              <li key={i} className="point-item bull">
                <span className="point-dot" style={{ background: "var(--green)" }} />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="section-card">
          <SectionLabel color="var(--red)">Risk Factors</SectionLabel>
          <ul className="point-list">
            {(report.risks || []).map((r, i) => (
              <li key={i} className="point-item bear">
                <span className="point-dot" style={{ background: "var(--red)" }} />
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Financial Data ── */}
      {report.financialData && Object.keys(report.financialData).length > 0 && (
        <div className="section-card">
          <SectionLabel>Financial Snapshot</SectionLabel>
          <div className="fin-grid">
            {Object.entries(report.financialData).map(([key, val]) => (
              <div key={key} className="fin-item">
                <span className="fin-label">{formatKey(key)}</span>
                <span className="fin-value">{val || "N/A"}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── News Summary ── */}
      {report.newsSummary?.length > 0 && (
        <div className="section-card">
          <SectionLabel>Key Intelligence</SectionLabel>
          <ul className="news-list">
            {report.newsSummary.map((n, i) => (
              <li key={i} className="news-item">
                <span className="news-num">0{i + 1}</span>
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Timestamp ── */}
      <div className="report-footer">
        <span>Research generated {new Date(report.createdAt).toLocaleString()}</span>
        <span className="disclaimer">Not financial advice · AI-generated research</span>
      </div>
    </div>
  );
}

function SectionLabel({ children, color = "var(--gold)" }) {
  return (
    <div className="section-label" style={{ "--label-color": color }}>
      <span className="label-bar" />
      {children}
    </div>
  );
}

function ConfidenceRing({ score, color }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <div className="ring-wrap">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="var(--border)" strokeWidth="6" />
        <circle
          cx="65" cy="65" r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 65 65)"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
        <text x="65" y="60" textAnchor="middle" fill={color} fontSize="22" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {score}
        </text>
        <text x="65" y="78" textAnchor="middle" fill="var(--muted)" fontSize="10" fontFamily="Inter, sans-serif">
          CONFIDENCE
        </text>
      </svg>
    </div>
  );
}

function formatKey(k) {
  return k.replace(/([A-Z])/g, " $1").replace(/^./, s => s.toUpperCase()).trim();
}