import { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { getCandles } from '../api/finnhub';

export function EquityVsSpyChart({ equityHistory, currentEquity }) {
  const [spyData, setSpyData] = useState(null);

  const points = useMemo(() => {
    const hist = equityHistory?.length ? equityHistory : [{ t: Math.floor(Date.now() / 1000), equity: currentEquity }];
    const minT = Math.min(...hist.map((h) => h.t));
    const maxT = Math.max(...hist.map((h) => h.t));
    return { hist, minT, maxT };
  }, [equityHistory, currentEquity]);

  useEffect(() => {
    const { minT, maxT } = points;
    getCandles('SPY', 'D', minT, maxT + 86400)
      .then((res) => {
        if (!res.t?.length) return setSpyData(null);
        setSpyData(res.t.map((t, i) => ({ t, close: res.c?.[i] ?? 0 })));
      })
      .catch(() => setSpyData(null));
  }, [points.minT, points.maxT]);

  const chartData = useMemo(() => {
    const { hist } = points;
    const baseEquity = hist[0]?.equity || currentEquity || 1;
    const spyBase = spyData?.[0]?.close || 1;
    if (!spyData?.length) {
      return hist.map((h, i) => ({ time: h.t, equity: (h.equity / baseEquity) * 100, spy: null }));
    }
    const equityByT = new Map(hist.map((h) => [h.t, (h.equity / baseEquity) * 100]));
    let lastEquity = hist[0] ? (hist[0].equity / baseEquity) * 100 : 100;
    return spyData.map((d) => {
      const equity = equityByT.get(d.t) ?? lastEquity;
      if (equity != null) lastEquity = equity;
      return { time: d.t, equity: lastEquity, spy: (d.close / spyBase) * 100 };
    });
  }, [points.hist, currentEquity, spyData]);

  if (chartData.length < 2) return null;

  return (
    <div className="mt-4 rounded-lg border border-white/5 bg-slate-800/30 p-3 h-28">
      <p className="text-slate-400 text-xs mb-2">You vs S&P 500 (SPY)</p>
      <ResponsiveContainer width="100%" height="80%">
        <LineChart data={chartData} margin={{ top: 2, right: 2, left: 0, bottom: 0 }}>
          <XAxis dataKey="time" hide />
          <YAxis domain={['auto', 'auto']} hide />
          <Tooltip
            contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '11px' }}
            formatter={(value) => [`${Number(value).toFixed(1)}%`, '']}
            labelFormatter={(t) => new Date(t * 1000).toLocaleDateString()}
          />
          <Line type="monotone" dataKey="equity" stroke="#10b981" strokeWidth={1.5} dot={false} name="You" />
          <Line type="monotone" dataKey="spy" stroke="#64748b" strokeWidth={1} dot={false} name="SPY" strokeDasharray="3 3" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
