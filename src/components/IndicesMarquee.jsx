import { useState, useEffect } from 'react';
import { getQuote, getTopGainers } from '../api/finnhub';

const INDICES = [
  { symbol: '^GSPC', name: 'S&P 500' },
  { symbol: '^IXIC', name: 'Nasdaq' },
];

function formatPrice(price, isIndex) {
  if (price == null || isNaN(price)) return '—';
  if (isIndex && price >= 1000) return price.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (price >= 1) return `$${price.toFixed(2)}`;
  return `$${price.toFixed(4)}`;
}

export function IndicesMarquee() {
  const [indexData, setIndexData] = useState({});
  const [gainers, setGainers] = useState([]);

  useEffect(() => {
    const fetchIndices = () => {
      INDICES.forEach(({ symbol }) => {
        getQuote(symbol)
          .then((q) => {
            const price = typeof q?.c === 'number' ? q.c : q?.p ?? null;
            const prev = q?.pc ?? price;
            const chg = price != null && prev != null ? ((price - prev) / prev) * 100 : null;
            setIndexData((prev) => ({ ...prev, [symbol]: { price, chg } }));
          })
          .catch(() => setIndexData((prev) => ({ ...prev, [symbol]: { price: null, chg: null } })));
      });
    };
    const fetchGainers = () => {
      getTopGainers(5).then(setGainers).catch(() => setGainers([]));
    };
    fetchIndices();
    fetchGainers();
    const id1 = setInterval(fetchIndices, 60000);
    const id2 = setInterval(fetchGainers, 90000);
    return () => { clearInterval(id1); clearInterval(id2); };
  }, []);

  const items = [
    ...INDICES.map(({ symbol, name }) => ({ symbol, name, isIndex: true, ...indexData[symbol] })),
    ...gainers.map((g) => ({ symbol: g.symbol, name: g.symbol, isIndex: false, price: g.price, chg: g.change })),
  ];
  const marqueeContent = [...items, ...items];

  return (
    <div className="border-b border-white/5 bg-zinc-950/80 overflow-hidden">
      <div className="flex animate-marquee gap-10 py-2.5 text-sm">
        {marqueeContent.map((item, i) => {
          const { symbol, name, isIndex, price, chg } = item;
          return (
            <div key={`${symbol}-${i}`} className="flex items-center gap-3 shrink-0">
              <span className="text-zinc-500 font-medium">{name}</span>
              <span className="font-mono text-zinc-100">{isIndex ? formatPrice(price, true) : formatPrice(price)}</span>
              {chg != null && (
                <span className={chg >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                  {chg >= 0 ? '+' : ''}{chg.toFixed(2)}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
