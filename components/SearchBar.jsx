"use client";
import { useState } from "react";

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim() && !loading) onSearch(value.trim());
  };

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="search-wrap">
        <span className="search-icon">⌕</span>
        <input
          className="search-input"
          type="text"
          placeholder="e.g. Apple, Reliance Industries, Zomato..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={loading}
          autoComplete="off"
          spellCheck="false"
        />
        <button className="search-btn" type="submit" disabled={loading || !value.trim()}>
          {loading ? (
            <span className="btn-spinner" />
          ) : (
            <>Analyse <span className="btn-arrow">→</span></>
          )}
        </button>
      </div>
      <div className="search-hints">
        {["Apple Inc", "Tata Motors", "NVIDIA", "Zomato"].map((hint) => (
          <button
            key={hint}
            type="button"
            className="hint-chip"
            onClick={() => { setValue(hint); onSearch(hint); }}
            disabled={loading}
          >
            {hint}
          </button>
        ))}
      </div>
    </form>
  );
}