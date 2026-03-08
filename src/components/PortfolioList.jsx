import { useMemo } from 'react';
import { useTrade } from '../context/TradeContext';
import { usePricePolling } from '../hooks/usePricePolling';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export function PortfolioList({ onSelectSymbol }) {
  const { portfolio, balance } = useTrade();
  const symbols = useMemo(() => portfolio.map((p) => p.symbol), [portfolio]);
  const { prices } = usePricePolling(symbols);

  const totalValue = useMemo(
    () => portfolio.reduce((acc, p) => acc + p.shares * (prices[p.symbol] ?? p.avgPrice), 0),
    [portfolio, prices]
  );
  const totalCost = useMemo(() => portfolio.reduce((acc, p) => acc + p.shares * p.avgPrice, 0), [portfolio]);
  const totalGain = totalValue - totalCost;
  const gainPct = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;
  const totalEquity = balance + totalValue;

  const pieData = useMemo(() => {
    const items = [
      ...portfolio.map((p) => ({
        name: p.symbol,
        value: p.shares * (prices[p.symbol] ?? p.avgPrice),
        color: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'][portfolio.indexOf(p) % 5] || '#64748b',
      })),
    ];
    if (balance > 0) {
      items.push({ name: 'Cash', value: balance, color: '#64748b' });
    }
    return items;
  }, [portfolio, prices, balance]);

  if (portfolio.length === 0) {
    return (
      <div className="flex-1 p-4 md:p-6 flex items-center justify-center">
        <div className="text-center text-slate-400">
          <p className="text-lg">No holdings yet</p>
          <p className="text-sm mt-2">Search for a stock and place a trade to build your portfolio</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 md:p-6 overflow-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-100">Portfolio</h2>
        <p className="text-slate-400 mt-1">
          Total value: ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          <span className={`ml-2 ${gainPct >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            ({gainPct >= 0 ? '+' : ''}{gainPct.toFixed(2)}%)
          </span>
        </p>
      </div>

      {pieData.length > 0 && (
        <div className="mb-6 rounded-xl p-4 border border-white/5 backdrop-blur-md bg-slate-900/50 h-48">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-slate-400">Asset Allocation</h3>
            {pieData.filter((d) => d.name !== 'Cash').some((d) => totalEquity > 0 && (d.value / totalEquity) * 100 > 50) && (
              <span className="text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">High Concentration Risk</span>
            )}
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={60}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((e, i) => (
                  <Cell key={i} fill={e.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => [`$${v.toLocaleString()}`, '']}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="space-y-3">
        {portfolio.map((p) => {
          const price = prices[p.symbol] ?? p.avgPrice;
          const value = p.shares * price;
          const costBasis = p.shares * p.avgPrice;
          const unrealizedPL = value - costBasis;
          const unrealizedPLPct = costBasis > 0 ? (unrealizedPL / costBasis) * 100 : 0;
          return (
            <button
              key={p.symbol}
              onClick={() => onSelectSymbol?.(p.symbol)}
              className="w-full text-left p-4 rounded-xl border border-white/5 backdrop-blur-md bg-slate-900/50 hover:border-slate-700 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-slate-100">{p.symbol}</p>
                  <p className="text-slate-400 text-sm">{p.shares} shares @ ${p.avgPrice.toFixed(2)} avg</p>
                  <p className="text-slate-400 text-xs mt-1">
                    Your Current Growth: <span className={unrealizedPL >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                      {unrealizedPL >= 0 ? '+' : ''}${unrealizedPL.toFixed(2)} ({unrealizedPLPct >= 0 ? '+' : ''}
                      {unrealizedPLPct.toFixed(2)}%)
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-slate-100 font-mono-price">${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                  <p className={`text-sm font-medium ${unrealizedPLPct >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {unrealizedPLPct >= 0 ? '+' : ''}{unrealizedPLPct.toFixed(2)}%
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
