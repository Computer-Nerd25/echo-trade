import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCompanyNews } from '../api/finnhub';
import { Card, CardHeader, CardContent } from './ui/Card';

export function MarketNews({ symbol }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!symbol) {
      setNews([]);
      return;
    }
    setLoading(true);
    getCompanyNews(symbol)
      .then((data) => setNews(Array.isArray(data) ? data.slice(0, 8) : []))
      .catch(() => setNews([]))
      .finally(() => setLoading(false));
  }, [symbol]);

  if (!symbol) return null;

  return (
    <Card className="border-zinc-800/50 bg-zinc-900/30">
      <CardHeader className="py-3">
        <h3 className="text-sm font-medium text-zinc-300">Market News — {symbol}</h3>
      </CardHeader>
      <CardContent className="pt-0">
        {loading && (
          <div className="h-24 flex items-center justify-center text-zinc-500 text-sm animate-pulse">Loading headlines...</div>
        )}
        {!loading && news.length === 0 && (
          <p className="text-zinc-500 text-sm py-4">No recent headlines for this ticker.</p>
        )}
        <AnimatePresence mode="wait">
          {!loading && news.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {news.map((item, i) => (
                <motion.a
                  key={item.id ?? i}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="block p-3 rounded-lg border border-zinc-800/50 hover:border-zinc-700/50 hover:bg-zinc-800/30 transition-colors"
                >
                  <p className="text-sm text-zinc-200 line-clamp-2">{item.headline}</p>
                  <p className="text-xs text-zinc-500 mt-1">
                    {item.source} · {item.datetime ? new Date(item.datetime * 1000).toLocaleDateString() : ''}
                  </p>
                </motion.a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
