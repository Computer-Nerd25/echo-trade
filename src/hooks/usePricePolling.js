import { useState, useEffect, useCallback } from 'react';
import { getQuote } from '../api/finnhub';

const POLL_INTERVAL_MS = 5000;

export function usePricePolling(symbols) {
  const [prices, setPrices] = useState({});
  const [prevClose, setPrevClose] = useState({});
  const stable = Array.isArray(symbols) ? symbols : [];

  const fetchPrices = useCallback(async () => {
    if (stable.length === 0) {
      setPrices({});
      setPrevClose({});
      return;
    }
    try {
      const results = await Promise.all(stable.map((s) => getQuote(s).catch(() => null)));
      const nextPrices = {};
      const nextPrev = {};
      stable.forEach((s, i) => {
        const q = results[i];
        nextPrices[s] = typeof q?.c === 'number' ? q.c : q?.p ?? null;
        nextPrev[s] = q?.pc ?? q?.p ?? null;
      });
      setPrices(nextPrices);
      setPrevClose(nextPrev);
    } catch {
      setPrices({});
    }
  }, [stable.join(',')]);

  useEffect(() => {
    fetchPrices();
    const id = setInterval(fetchPrices, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchPrices]);

  return { prices, prevClose };
}
