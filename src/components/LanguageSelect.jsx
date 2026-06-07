import React, { useState, useMemo } from 'react';
import { getLanguages } from '../data/words';

export default function LanguageSelect({ onStart }) {
  const languages = useMemo(() => getLanguages(), []);
  const [source, setSource] = useState('en');
  const [target, setTarget] = useState('es');

  const canStart = source && target && source !== target;

  return (
    <main className="screen menu-screen">
      <div className="neon-title">
        <h1 className="glitch" data-text="WORDCLASH">WORDCLASH</h1>
        <p className="subtitle">Multilingual Word Battle</p>
      </div>

      <section className="lang-picker" aria-label="Language selection">
        <div className="lang-group">
          <label htmlFor="source-lang" className="lang-label">I know</label>
          <div className="lang-select-wrapper">
            <select
              id="source-lang"
              className="lang-select"
              value={source}
              onChange={e => setSource(e.target.value)}
            >
              {languages.map(l => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
            <span className="select-arrow" aria-hidden="true">▾</span>
          </div>
        </div>

        <div className="swap-icon" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M7 16l-4-4 4-4" />
            <path d="M3 12h18" />
            <path d="M17 8l4 4-4 4" />
          </svg>
        </div>

        <div className="lang-group">
          <label htmlFor="target-lang" className="lang-label">I want to learn</label>
          <div className="lang-select-wrapper">
            <select
              id="target-lang"
              className="lang-select"
              value={target}
              onChange={e => setTarget(e.target.value)}
            >
              {languages.map(l => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
            <span className="select-arrow" aria-hidden="true">▾</span>
          </div>
        </div>
      </section>

      {!canStart && source === target && (
        <p className="warning-text" role="alert">Source and target must be different</p>
      )}

      <button
        className="btn btn-start"
        disabled={!canStart}
        onClick={() => onStart(source, target)}
      >
        <span className="btn-text">START BATTLE</span>
        <span className="btn-glow" aria-hidden="true" />
      </button>

      <div className="lang-badges">
        {languages.map(l => (
          <span key={l.code} className={`badge ${source === l.code || target === l.code ? 'badge-active' : ''}`}>
            {l.flag}
          </span>
        ))}
      </div>
    </main>
  );
}
