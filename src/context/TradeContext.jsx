import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEYS = {
  balance: 'echotrade_balance',
  portfolio: 'echotrade_portfolio',
  history: 'echotrade_history',
  limitOrders: 'echotrade_limit_orders',
  equityHistory: 'echotrade_equity_history',
};

const INITIAL_BALANCE = 100000;

const defaultState = {
  balance: INITIAL_BALANCE,
  portfolio: [],
  history: [],
  limitOrders: [],
  equityHistory: [],
};

function loadFromStorage() {
  try {
    const balance = parseFloat(localStorage.getItem(STORAGE_KEYS.balance));
    const portfolio = JSON.parse(localStorage.getItem(STORAGE_KEYS.portfolio) || '[]');
    const history = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || '[]').map(
      (h) => ({ ...h, time: new Date(h.time) })
    );
    const limitOrders = JSON.parse(localStorage.getItem(STORAGE_KEYS.limitOrders) || '[]').map(
      (o) => ({ ...o, createdAt: new Date(o.createdAt) })
    );
    const equityHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.equityHistory) || '[]');
    return {
      balance: isNaN(balance) ? INITIAL_BALANCE : balance,
      portfolio: Array.isArray(portfolio) ? portfolio : [],
      history: Array.isArray(history) ? history : [],
      limitOrders: Array.isArray(limitOrders) ? limitOrders : [],
      equityHistory: Array.isArray(equityHistory) ? equityHistory : [],
    };
  } catch {
    return { ...defaultState };
  }
}

function saveToStorage({ balance, portfolio, history, limitOrders, equityHistory }) {
  localStorage.setItem(STORAGE_KEYS.balance, String(balance));
  localStorage.setItem(STORAGE_KEYS.portfolio, JSON.stringify(portfolio));
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
  localStorage.setItem(STORAGE_KEYS.limitOrders, JSON.stringify(limitOrders || []));
  localStorage.setItem(STORAGE_KEYS.equityHistory, JSON.stringify(equityHistory || []));
}

const TradeContext = createContext(null);

export function TradeProvider({ children }) {
  const [state, setState] = useState(loadFromStorage);

  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  const buy = useCallback((symbol, shares, price) => {
    const totalCost = shares * price;
    setState((prev) => {
      if (totalCost > prev.balance) return prev;
      const existing = prev.portfolio.find((p) => p.symbol === symbol);
      let newPortfolio;
      if (existing) {
        const totalShares = existing.shares + shares;
        const avgPrice = (existing.avgPrice * existing.shares + price * shares) / totalShares;
        newPortfolio = prev.portfolio.map((p) =>
          p.symbol === symbol ? { symbol, shares: totalShares, avgPrice } : p
        );
      } else {
        newPortfolio = [...prev.portfolio, { symbol, shares, avgPrice: price }];
      }
      const entry = { type: 'BUY', symbol, shares, price, time: new Date(), totalCost, realizedGain: 0 };
      const newBalance = prev.balance - totalCost;
      const portfolioValue = newPortfolio.reduce((a, p) => a + p.shares * p.avgPrice, 0);
      const eq = { t: Math.floor(Date.now() / 1000), equity: newBalance + portfolioValue };
      const newEqHist = [...(prev.equityHistory || []), eq].slice(-200);
      return { ...prev, balance: newBalance, portfolio: newPortfolio, history: [entry, ...prev.history], limitOrders: prev.limitOrders || [], equityHistory: newEqHist };
    });
  }, []);

  const sell = useCallback((symbol, shares, price) => {
    setState((prev) => {
      const holding = prev.portfolio.find((p) => p.symbol === symbol);
      if (!holding || shares > holding.shares) return prev;
      const totalCredit = shares * price;
      const costBasis = holding.avgPrice * shares;
      const realizedGain = totalCredit - costBasis;
      const newShares = holding.shares - shares;
      const newPortfolio =
        newShares <= 0
          ? prev.portfolio.filter((p) => p.symbol !== symbol)
          : prev.portfolio.map((p) => (p.symbol === symbol ? { ...p, shares: newShares } : p));
      const entry = { type: 'SELL', symbol, shares, price, time: new Date(), totalCredit, costBasis, realizedGain };
      const newBalance = prev.balance + totalCredit;
      const portfolioValue = newPortfolio.reduce((a, p) => a + p.shares * p.avgPrice, 0);
      const eq = { t: Math.floor(Date.now() / 1000), equity: newBalance + portfolioValue };
      const newEqHist = [...(prev.equityHistory || []), eq].slice(-200);
      return { ...prev, balance: newBalance, portfolio: newPortfolio, history: [entry, ...prev.history], limitOrders: prev.limitOrders || [], equityHistory: newEqHist };
    });
  }, []);

  const addLimitOrder = useCallback(({ symbol, type, shares, limitPrice }) => {
    setState((prev) => ({
      ...prev,
      limitOrders: [
        ...(prev.limitOrders || []),
        { id: Date.now().toString(), symbol, type, shares, limitPrice, createdAt: new Date(), filled: false },
      ],
    }));
  }, []);

  const cancelLimitOrder = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      limitOrders: (prev.limitOrders || []).filter((o) => o.id !== id),
    }));
  }, []);

  const checkLimitOrders = useCallback((symbol, currentPrice) => {
    setState((prev) => {
      const orders = prev.limitOrders || [];
      let balance = prev.balance;
      let portfolio = [...prev.portfolio];
      let history = [...prev.history];
      const filled = [];

      orders.forEach((o) => {
        if (o.filled || o.symbol !== symbol) return;
        const hit = o.type === 'BUY' ? currentPrice <= o.limitPrice : currentPrice >= o.limitPrice;
        if (!hit) return;
        if (o.type === 'BUY') {
          const cost = o.shares * o.limitPrice;
          if (cost > balance) return;
          balance -= cost;
          const existing = portfolio.find((p) => p.symbol === symbol);
          if (existing) {
            const totalShares = existing.shares + o.shares;
            const avgPrice = (existing.avgPrice * existing.shares + o.limitPrice * o.shares) / totalShares;
            portfolio = portfolio.map((p) => (p.symbol === symbol ? { symbol, shares: totalShares, avgPrice } : p));
          } else {
            portfolio = [...portfolio, { symbol, shares: o.shares, avgPrice: o.limitPrice }];
          }
          history = [{ type: 'BUY', symbol, shares: o.shares, price: o.limitPrice, time: new Date(), totalCost: cost, realizedGain: 0 }, ...history];
        } else {
          const holding = portfolio.find((p) => p.symbol === symbol);
          if (!holding || o.shares > holding.shares) return;
          const credit = o.shares * o.limitPrice;
          const costBasis = holding.avgPrice * o.shares;
          balance += credit;
          const newShares = holding.shares - o.shares;
          portfolio = newShares <= 0 ? portfolio.filter((p) => p.symbol !== symbol) : portfolio.map((p) => (p.symbol === symbol ? { ...p, shares: newShares } : p));
          history = [{ type: 'SELL', symbol, shares: o.shares, price: o.limitPrice, time: new Date(), totalCredit: credit, costBasis, realizedGain: credit - costBasis }, ...history];
        }
        filled.push(o.id);
      });

      if (filled.length === 0) return prev;
      return {
        ...prev,
        balance,
        portfolio,
        history,
        limitOrders: orders.map((o) => (filled.includes(o.id) ? { ...o, filled: true } : o)).filter((o) => !o.filled),
      };
    });
  }, []);

  const resetAccount = useCallback(() => {
    setState({ ...defaultState });
  }, []);

  const value = { ...state, buy, sell, addLimitOrder, cancelLimitOrder, checkLimitOrders, resetAccount };
  return <TradeContext.Provider value={value}>{children}</TradeContext.Provider>;
}

export function useTrade() {
  const ctx = useContext(TradeContext);
  if (!ctx) throw new Error('useTrade must be used within TradeProvider');
  return ctx;
}
