import { useState, useEffect } from 'react';
import { getCompanyProfile, getQuote, getStockMetrics } from '../api/finnhub';

const STATS = [
  { key: 'marketCap', label: 'Market Cap', format: (v) => (v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : v != null ? `$${v}` : '—') },
  { key: 'pe', label: 'P/E Ratio', format: (v) => (v != null ? Number(v).toFixed(2) : '—') },
  { key: 'dividendYield', label: 'Div Yield', format: (v) => (v != null ? `${(Number(v) * 100).toFixed(2)}%` : '—') },
  { key: '52WeekHigh', label: '52W High', format: (v) => (v != null ? `$${Number(v).toFixed(2)}` : '—') },
  { key: '52WeekLow', label: '52W Low', format: (v) => (v != null ? `$${Number(v).toFixed(2)}` : '—') },
  { key: 'avgVolume', label: 'Avg Volume', format: (v) => (v != null && v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : v != null ? v.toLocaleString() : '—') },
];

export function KeyStatsGrid({ symbol }) {
  const [stats, setStats] = useState({});

  useEffect(() => {
    if (!symbol) return;
    Promise.all([
      getCompanyProfile(symbol),
      getQuote(symbol),
      getStockMetrics(symbol).catch(() => ({})),
    ])
      .then(([profile, quote, metrics]) => {
        const marketCap = profile?.marketCapitalization;
        // Finnhub profile2 returns marketCapitalization in millions
        const raw = typeof marketCap === 'number' ? marketCap : (typeof marketCap === 'string' && marketCap) ? parseFloat(marketCap) : null;
        const mcNum = raw != null ? raw * 1e6 : null;
        const m = metrics?.metric || {};
        const pe = m.peBasic ?? m.peBasicExclExtraTTM ?? m.pe ?? null;
        const divYield = m.dividendYieldIndicatedAnnual ?? null;
        const high52 = quote?.h ?? m['52WeekHigh'] ?? null;
        const low52 = quote?.l ?? m['52WeekLow'] ?? null;
        const vol = quote?.v ?? null;
        setStats({
          marketCap: mcNum,
          pe: pe != null ? pe : null,
          dividendYield: divYield,
          '52WeekHigh': high52,
          '52WeekLow': low52,
          avgVolume: vol,
        });
      })
      .catch(() => setStats({}));
  }, [symbol]);

  return (
    <div className="rounded-xl p-4 border border-white/5 backdrop-blur-md bg-slate-900/50">
      <h3 className="text-sm font-medium text-slate-400 mb-3">Key Stats</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {STATS.map(({ key, label, format }) => (
          <div key={key} className="p-3 rounded-lg bg-slate-800/30">
            <p className="text-slate-500 text-xs uppercase tracking-wider">{label}</p>
            <p className="font-mono-price text-slate-100 mt-0.5">{format(stats[key])}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
