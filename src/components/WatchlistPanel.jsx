import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useTrade } from '../context/TradeContext';
import { usePricePolling } from '../hooks/usePricePolling';
import { Card, CardHeader, CardContent } from './ui/Card';

const WATCHLIST = ['AAPL', 'NVDA', 'TSLA', 'META', 'GOOGL', 'MSFT'];

export function WatchlistPanel({ selectedSymbol, onSelectSymbol }) {
  const { portfolio, balance } = useTrade();
  const symbols = useMemo(() => [...new Set([...portfolio.map((p) => p.symbol), ...WATCHLIST])], [portfolio]);
  const { prices } = usePricePolling(symbols);

  const totalValue = useMemo(
    () => portfolio.reduce((acc, p) => acc + p.shares * (prices[p.symbol] ?? p.avgPrice), 0),
    [portfolio, prices]
  );
  const totalEquity = balance + totalValue;

  const pieData = useMemo(() => {
    const items = [
      ...portfolio.map((p) => ({
        name: p.symbol,
        value: p.shares * (prices[p.symbol] ?? p.avgPrice),
        color: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'][portfolio.indexOf(p) % 5] || '#64748b',
      })),
    ];
    if (balance > 0) items.push({ name: 'Cash', value: balance, color: '#52525b' });
    return items;
  }, [portfolio, prices, balance]);

  return (
    <div className="flex flex-col gap-4">
      <Card className="border-zinc-800/50 bg-zinc-900/30">
        <CardHeader className="py-3">
          <h3 className="text-sm font-medium text-zinc-300">Market Watchlist</h3>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2 max-h-48 overflow-auto">
            {symbols.slice(0, 12).map((s) => {
              const p = portfolio.find((x) => x.symbol === s);
              const price = prices[s] ?? p?.avgPrice ?? 0;
              const prev = p?.avgPrice ?? price;
              const chg = prev > 0 ? ((price - prev) / prev) * 100 : 0;
              const isSelected = selectedSymbol === s;
              return (
                <button
                  key={s}
                  onClick={() => onSelectSymbol?.(s)}
                  className={`w-full flex items-center justify-between py-2 px-3 rounded-lg text-left transition-colors ${
                    isSelected ? 'bg-emerald-500/20 text-emerald-400' : 'hover:bg-zinc-800/50'
                  }`}
                >
                  <span className="font-medium">{s}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-zinc-300">${typeof price === 'number' ? price.toFixed(2) : '—'}</span>
                    {p && <span className={`text-xs ${chg >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{chg >= 0 ? '+' : ''}{chg.toFixed(2)}%</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {pieData.length > 0 && (
        <Card className="border-zinc-800/50 bg-zinc-900/30">
          <CardHeader className="py-3">
            <h3 className="text-sm font-medium text-zinc-300">Asset Allocation</h3>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((e, i) => (
                    <Cell key={i} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => {
                    const pct = totalEquity > 0 ? ((v / totalEquity) * 100).toFixed(1) : 0;
                    return [`$${Number(v).toLocaleString()} (${pct}%)`, 'Value'];
                  }}
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
