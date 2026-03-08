import { useMemo, useCallback } from 'react';
import { useTrade } from '../context/TradeContext';

const STORAGE_KEY = 'echotrade_achievements';
const SEARCHED_KEY = 'echotrade_searchedTickers';
const XP_KEY = 'echotrade_traderXP';

const ACHIEVEMENTS = [
  {
    id: 'green_thumb',
    name: 'Green Thumb',
    desc: 'Close your first trade in profit',
    icon: '🌱',
  },
  {
    id: 'diamond_hands',
    name: 'Diamond Hands',
    desc: 'Hold a stock for more than 48 hours',
    icon: '💎',
  },
  {
    id: 'market_explorer',
    name: 'Market Explorer',
    desc: 'Search for 5 different tickers',
    icon: '🔭',
  },
];

function loadAchievements() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveAchievements(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {}
}

export function useSearchedTickers() {
  const add = useCallback((symbol) => {
    try {
      const arr = JSON.parse(localStorage.getItem(SEARCHED_KEY) || '[]');
      const s = (symbol || '').toUpperCase();
      if (s && !arr.includes(s)) {
        arr.push(s);
        localStorage.setItem(SEARCHED_KEY, JSON.stringify(arr));
      }
    } catch {}
  }, []);
  return { add };
}

export function useAchievements() {
  const { history, portfolio } = useTrade();

  const unlocked = useMemo(() => {
    const ids = loadAchievements();
    const newIds = [...ids];

    let searchedCount = 0;
    try {
      searchedCount = JSON.parse(localStorage.getItem(SEARCHED_KEY) || '[]').length;
    } catch {}

    const hasProfitableSell = history.some((h) => {
      if (h.type !== 'SELL') return false;
      const buyEntries = history.filter((e) => e.type === 'BUY' && e.symbol === h.symbol);
      return buyEntries.length > 0 && h.price > (buyEntries[0].price || 0);
    });
    if (hasProfitableSell && !newIds.includes('green_thumb')) newIds.push('green_thumb');

    const held48h = portfolio.some((p) => {
      const firstBuy = history
        .filter((e) => e.type === 'BUY' && e.symbol === p.symbol)
        .sort((a, b) => new Date(a.time) - new Date(b.time))[0];
      if (!firstBuy) return false;
      return Date.now() - new Date(firstBuy.time).getTime() > 48 * 60 * 60 * 1000;
    });
    if (held48h && !newIds.includes('diamond_hands')) newIds.push('diamond_hands');

    if (searchedCount >= 5 && !newIds.includes('market_explorer')) newIds.push('market_explorer');

    if (newIds.length !== ids.length) saveAchievements(newIds);
    return newIds;
  }, [history, portfolio]);

  const xp = useMemo(() => {
    let total = 0;
    try {
      total = parseInt(localStorage.getItem(XP_KEY) || '0', 10);
    } catch {}
    total = history.length * 15;
    try {
      localStorage.setItem(XP_KEY, String(total));
    } catch {}
    return total;
  }, [history.length]);

  const level = useMemo(() => {
    if (xp < 50) return { name: 'Novice', pct: (xp / 50) * 100, next: 50 };
    if (xp < 150) return { name: 'Apprentice', pct: ((xp - 50) / 100) * 100, next: 150 };
    return { name: 'Whale', pct: 100, next: null };
  }, [xp]);

  const list = ACHIEVEMENTS.map((a) => ({ ...a, unlocked: unlocked.includes(a.id) }));

  return { achievements: list, level, xp };
}
