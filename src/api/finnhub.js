// Get your free API key at https://finnhub.io/
const raw = import.meta.env.VITE_FINNHUB_API_KEY;
const FINNHUB_API_KEY = (typeof raw === 'string' ? raw.trim() : raw) || 'demo';

const baseUrl = 'https://finnhub.io/api/v1';

let symbolsCache = null;
const DEMO_SYMBOLS = [
  { symbol: 'AAPL', description: 'Apple Inc' },
  { symbol: 'NVDA', description: 'NVIDIA Corporation' },
  { symbol: 'TSLA', description: 'Tesla Inc' },
  { symbol: 'META', description: 'Meta Platforms Inc' },
  { symbol: 'GOOGL', description: 'Alphabet Inc' },
  { symbol: 'AMZN', description: 'Amazon.com Inc' },
  { symbol: 'MSFT', description: 'Microsoft Corporation' },
  { symbol: 'AMD', description: 'Advanced Micro Devices' },
];
export async function getStockSymbols() {
  if (symbolsCache) return symbolsCache;
  try {
    const res = await fetch(`${baseUrl}/stock/symbol?exchange=US&token=${FINNHUB_API_KEY}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        symbolsCache = data;
        return symbolsCache;
      }
    }
  } catch (_) {}
  symbolsCache = DEMO_SYMBOLS;
  return DEMO_SYMBOLS;
}

export async function getCandles(symbol, resolution = 'D', from, to) {
  try {
    const res = await fetch(
      `${baseUrl}/stock/candle?symbol=${encodeURIComponent(symbol.toUpperCase())}&resolution=${resolution}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.t?.length) return data;
    }
  } catch (_) {}
  return { s: 'no_data', t: [], o: [], h: [], l: [], c: [], v: [] };
}

// Demo fallback prices for when API fails (approximate recent values)
const DEMO_QUOTES = {
  AAPL: { c: 229.5, o: 228.2, h: 230.1, l: 227.8, pc: 228.2, d: 1.3, dp: 0.57 },
  NVDA: { c: 140.2, o: 138.5, h: 141.0, l: 137.9, pc: 138.5, d: 1.7, dp: 1.23 },
  TSLA: { c: 248.9, o: 246.2, h: 250.1, l: 245.0, pc: 246.2, d: 2.7, dp: 1.10 },
  META: { c: 518.3, o: 515.0, h: 519.5, l: 514.2, pc: 515.0, d: 3.3, dp: 0.64 },
  GOOGL: { c: 176.8, o: 175.5, h: 177.2, l: 175.0, pc: 175.5, d: 1.3, dp: 0.74 },
  AMZN: { c: 199.2, o: 197.8, h: 199.5, l: 197.2, pc: 197.8, d: 1.4, dp: 0.71 },
  MSFT: { c: 423.6, o: 421.2, h: 424.1, l: 420.5, pc: 421.2, d: 2.4, dp: 0.57 },
  AMD: { c: 208.4, o: 206.8, h: 209.1, l: 206.2, pc: 206.8, d: 1.6, dp: 0.77 },
};

export async function getQuote(symbol) {
  const sym = symbol.toUpperCase();
  try {
    const res = await fetch(
      `${baseUrl}/quote?symbol=${encodeURIComponent(sym)}&token=${FINNHUB_API_KEY}`
    );
    if (res.ok) {
      const data = await res.json();
      if (data.c != null || data.p != null) return data;
    }
  } catch (_) {}
  return DEMO_QUOTES[sym] ?? { c: 100, o: 99, h: 101, l: 98, pc: 99, d: 1, dp: 1.01 };
}

export async function getCompanyNews(symbol) {
  try {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const to = today.toISOString().split('T')[0];
    const from = yesterday.toISOString().split('T')[0];
    const res = await fetch(
      `${baseUrl}/company-news?symbol=${encodeURIComponent(symbol.toUpperCase())}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
    }
  } catch (_) {}
  return [];
}

export async function getCompanyProfile(symbol) {
  try {
    const res = await fetch(
      `${baseUrl}/stock/profile2?symbol=${encodeURIComponent(symbol.toUpperCase())}&token=${FINNHUB_API_KEY}`
    );
    if (res.ok) return await res.json();
  } catch (_) {}
  return {};
}

export async function getStockMetrics(symbol) {
  try {
    const res = await fetch(
      `${baseUrl}/stock/metric?symbol=${encodeURIComponent(symbol.toUpperCase())}&metric=all&token=${FINNHUB_API_KEY}`
    );
    if (res.ok) return await res.json();
  } catch (_) {}
  return {};
}

const POPULAR_TICKERS = ['AAPL', 'NVDA', 'TSLA', 'META', 'GOOGL', 'AMZN', 'MSFT', 'AMD'];
export async function getTopGainers(count = 5) {
  const quotes = await Promise.all(
    POPULAR_TICKERS.map((s) => getQuote(s).then((q) => ({ symbol: s, ...q })).catch(() => null))
  );
  const valid = quotes.filter(Boolean);
  return valid
    .filter((q) => q.pc > 0 && typeof q.c === 'number')
    .map((q) => ({ symbol: q.symbol, price: q.c, change: ((q.c - q.pc) / q.pc) * 100 }))
    .sort((a, b) => b.change - a.change)
    .slice(0, count);
}

/** News sentiment: returns { sentiment: { bullishPercent, bearishPercent } } - ideal for Hype Meter */
export async function getNewsSentiment(symbol) {
  try {
    const res = await fetch(
      `${baseUrl}/news-sentiment?symbol=${encodeURIComponent(symbol.toUpperCase())}&token=${FINNHUB_API_KEY}`
    );
    if (res.ok) return await res.json();
  } catch (_) {}
  return null;
}
