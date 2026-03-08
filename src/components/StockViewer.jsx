import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { getQuote, getCompanyNews, getNewsSentiment, getStockMetrics } from '../api/finnhub';
import { HypeMeter } from './HypeMeter';
import { StockChart } from './StockChart';
import { TradePanel } from './TradePanel';
import { WatchlistPanel } from './WatchlistPanel';
import { MarketNews } from './MarketNews';
import { PriceSkeleton, ChartSkeleton } from './Skeleton';
import { SearchAutocomplete } from './SearchAutocomplete';
import { IndicesMarquee } from './IndicesMarquee';
import { KeyStatsGrid } from './KeyStatsGrid';
import { BidAskDisplay } from './BidAskDisplay';
import { useHypeMeter } from '../hooks/useHypeMeter';
import { useSearchedTickers } from '../hooks/useAchievements';
import { StrategyTemplates } from './StrategyTemplates';

export function StockViewer({ initialSymbol = 'AAPL' }) {
  const [symbol, setSymbol] = useState(initialSymbol);
  const [searchInput, setSearchInput] = useState(initialSymbol);
  const [quote, setQuote] = useState(null);
  const [news, setNews] = useState([]);
  const [sentimentApi, setSentimentApi] = useState(null);
  const [quote52wHigh, setQuote52wHigh] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [priceFlash, setPriceFlash] = useState(null);
  const prevPriceRef = useRef(null);

  const headlineScore = useHypeMeter(news);
  const hypeScore = sentimentApi != null ? sentimentApi : headlineScore;

  useEffect(() => {
    if (!symbol) return;
    setLoading(true);
    setError(null);
    Promise.all([
      getQuote(symbol),
      getCompanyNews(symbol),
      getNewsSentiment(symbol).catch(() => null),
      getStockMetrics(symbol).catch(() => ({})),
    ])
      .then(([q, n, sentiment, metrics]) => {
        const newPrice = typeof q?.c === 'number' ? q.c : q?.p ?? null;
        if (prevPriceRef.current != null && newPrice != null) {
          setPriceFlash(newPrice > prevPriceRef.current ? 'green' : newPrice < prevPriceRef.current ? 'red' : null);
          setTimeout(() => setPriceFlash(null), 600);
        }
        prevPriceRef.current = newPrice;
        setQuote(q);
        setNews(Array.isArray(n) ? n : []);
        const bull = sentiment?.sentiment?.bullishPercent;
        const bear = sentiment?.sentiment?.bearishPercent;
        if (typeof bull === 'number' && typeof bear === 'number') {
          const total = bull + bear || 1;
          setSentimentApi(Math.round((bull / total) * 100));
        } else {
          setSentimentApi(null);
        }
        const h52 = metrics?.metric?.['52WeekHigh'] ?? q?.h ?? null;
        setQuote52wHigh(typeof h52 === 'number' ? h52 : null);
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch data');
        setQuote(null);
        setNews([]);
        setSentimentApi(null);
      })
      .finally(() => setLoading(false));
  }, [symbol]);

  const handleSearch = (e) => {
    e.preventDefault();
    const s = searchInput.trim().toUpperCase();
    if (s) setSymbol(s);
  };

  const { add: addSearched } = useSearchedTickers();
  useEffect(() => {
    if (symbol) addSearched(symbol);
  }, [symbol, addSearched]);

  const handleSelectSymbol = (s) => {
    setSearchInput(s);
    setSymbol(s);
  };

  const changePercent = quote ? ((quote.c ?? quote.pc) && quote.pc ? ((quote.c - quote.pc) / quote.pc) * 100 : 0) : 0;
  const isPositive = changePercent >= 0;
  const displayPrice = quote && (typeof quote.c === 'number' ? quote.c : quote.p ?? 0);

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#09090b]">
      <IndicesMarquee />
      <div className="flex-1 flex flex-col lg:flex-row gap-3 md:gap-4 p-3 md:p-6 min-h-0 overflow-auto pb-44 lg:pb-6">
        {/* Left: Watchlist + Asset Allocation */}
        <aside className="hidden xl:flex w-[min(256px,18vw)] min-w-[180px] shrink-0 flex-col gap-4 min-h-0 overflow-auto">
          <WatchlistPanel selectedSymbol={symbol} onSelectSymbol={handleSelectSymbol} />
        </aside>

        {/* Center: Chart + News */}
        <div className="flex-1 flex flex-col gap-4 md:gap-6 min-w-0 min-h-0 overflow-auto">
          <StrategyTemplates onSelect={handleSelectSymbol} />
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 z-10" size={20} />
            <SearchAutocomplete
              value={searchInput}
              onChange={setSearchInput}
              onSelect={handleSelectSymbol}
              placeholder="Search symbol (e.g. AAPL, NVDA)..."
            />
            <button
              type="submit"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-colors shrink-0"
            >
              Search
            </button>
          </form>

          {loading && (
            <>
              <PriceSkeleton />
              <div className="h-32 animate-shimmer rounded-xl border border-zinc-800/50 bg-zinc-900/30" />
              <ChartSkeleton />
            </>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400"
            >
              {error}
              <p className="text-sm mt-2 text-zinc-400">
                If you have an API key in .env, restart the dev server (stop and run npm run dev again).
                Get a free key at finnhub.io
              </p>
            </motion.div>
          )}

          {!loading && !error && quote && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-xl p-4 md:p-6 border border-zinc-800/50 bg-zinc-900/30 transition-colors ${
                  priceFlash === 'green' ? 'animate-flash-green' : priceFlash === 'red' ? 'animate-flash-red' : ''
                }`}
              >
                <p className="text-zinc-500 text-sm mb-1">{symbol}</p>
                <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-zinc-100 font-mono">
                  ${typeof displayPrice === 'number' ? displayPrice.toFixed(2) : '0.00'}
                </p>
                <BidAskDisplay price={displayPrice} />
                <p className={`text-lg sm:text-xl font-semibold mt-1 font-mono ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {isPositive ? '+' : ''}{changePercent.toFixed(2)}%
                </p>
              </motion.div>

              <KeyStatsGrid symbol={symbol} />

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                <StockChart quote={quote} symbol={symbol} />
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                <MarketNews symbol={symbol} />
              </motion.div>
            </>
          )}
        </div>

        {/* Right: Trade Station + Hype Meter */}
        <aside className="hidden lg:flex w-[min(320px,25vw)] min-w-[240px] shrink-0 flex-col gap-4 min-h-0 overflow-auto">
          <HypeMeter score={hypeScore} news={news} />
          <TradePanel symbol={symbol} quote={quote} loading={loading} hypeScore={hypeScore} quote52wHigh={quote52wHigh} />
        </aside>
      </div>

      {!loading && !error && quote && (
        <div className="lg:hidden">
          <TradePanel symbol={symbol} quote={quote} loading={loading} compact hypeScore={hypeScore} quote52wHigh={quote52wHigh} />
        </div>
      )}
    </div>
  );
}
