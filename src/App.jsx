import { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { StockViewer } from './components/StockViewer';
import { PortfolioList } from './components/PortfolioList';
import { History } from './components/History';
import { Leaderboard } from './components/Leaderboard';
import { AssistantBubble } from './components/AssistantBubble';
import { useTrade } from './context/TradeContext';
import { usePricePolling } from './hooks/usePricePolling';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const { balance, portfolio } = useTrade();
  const symbols = useMemo(() => portfolio.map((p) => p.symbol), [portfolio]);
  const { prices: portfolioPrices, prevClose: portfolioPrevClose } = usePricePolling(symbols);

  const portfolioValue = useMemo(
    () => portfolio.reduce((acc, p) => acc + p.shares * (portfolioPrices[p.symbol] ?? p.avgPrice), 0),
    [portfolio, portfolioPrices]
  );

  const dailyChange = useMemo(() => {
    return portfolio.reduce((acc, p) => {
      const prev = portfolioPrevClose[p.symbol] ?? p.avgPrice;
      const curr = portfolioPrices[p.symbol] ?? p.avgPrice;
      return acc + (curr - prev) * p.shares;
    }, 0);
  }, [portfolio, portfolioPrices, portfolioPrevClose]);

  const totalEquity = balance + portfolioValue;
  const dailyChangePct = totalEquity > 0 ? (dailyChange / (totalEquity - dailyChange)) * 100 : 0;
  const topMover = useMemo(() => {
    if (portfolio.length === 0) return null;
    let best = null;
    let bestPct = 0;
    portfolio.forEach((p) => {
      const prev = portfolioPrevClose[p.symbol] ?? p.avgPrice;
      const curr = portfolioPrices[p.symbol] ?? p.avgPrice;
      if (prev <= 0) return;
      const pct = ((curr - prev) / prev) * 100;
      if (Math.abs(pct) > Math.abs(bestPct)) {
        bestPct = pct;
        best = { symbol: p.symbol, pct };
      }
    });
    return best;
  }, [portfolio, portfolioPrices, portfolioPrevClose]);

  return (
    <div className="flex h-full w-full max-h-[100vh] max-w-[100vw] overflow-hidden bg-[#09090b] pt-14 md:pt-0">
      <Sidebar
        currentView={view}
        onNavigate={setView}
        portfolioValue={portfolioValue}
        dailyChange={dailyChange}
      />
      <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-auto">
        {view === 'dashboard' && (
          <StockViewer key={selectedSymbol} initialSymbol={selectedSymbol} />
        )}
        {view === 'portfolio' && (
          <PortfolioList onSelectSymbol={(s) => { setSelectedSymbol(s); setView('dashboard'); }} />
        )}
        {view === 'history' && <History />}
        {view === 'leaderboard' && <Leaderboard />}
      </main>
      <AssistantBubble
        portfolioValue={portfolioValue}
        dailyChangePct={dailyChangePct}
        topMover={topMover}
      />
    </div>
  );
}
