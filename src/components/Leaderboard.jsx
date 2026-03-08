import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTrade } from '../context/TradeContext';
import { usePricePolling } from '../hooks/usePricePolling';
import { Card, CardHeader, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { fetchLeaderboard, submitToLeaderboard, getDisplayName, setDisplayName } from '../api/leaderboard';
import { isFirebaseEnabled } from '../lib/firebase';

const MOCK_LEADERS = [
  { displayName: 'Whale_Alpha', totalEquity: 187420 },
  { displayName: 'Diamond_Hands', totalEquity: 165230 },
  { displayName: 'Bull_Runner', totalEquity: 142100 },
  { displayName: 'Paper_Tiger', totalEquity: 98450 },
];

export function Leaderboard() {
  const { balance, portfolio } = useTrade();
  const symbols = portfolio.map((p) => p.symbol);
  const { prices } = usePricePolling(symbols);
  const portfolioValue = portfolio.reduce((acc, p) => acc + p.shares * (prices[p.symbol] ?? p.avgPrice), 0);
  const totalEquity = balance + portfolioValue;

  const [leaders, setLeaders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayNameLocal] = useState(getDisplayName());
  const [nameInput, setNameInput] = useState('');
  const userIdRef = useState(() => `user_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`)[0];

  const loadLeaders = useCallback(async () => {
    setLoading(true);
    const data = await fetchLeaderboard(20);
    setLeaders(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadLeaders();
  }, [loadLeaders]);

  useEffect(() => {
    if (!isFirebaseEnabled()) return;
    const t = setInterval(loadLeaders, 30000);
    return () => clearInterval(t);
  }, [loadLeaders]);

  const handleSubmitScore = async () => {
    const name = (nameInput || displayName || 'Trader').trim().slice(0, 32);
    setDisplayName(name);
    setDisplayNameLocal(name);
    await submitToLeaderboard(userIdRef, name, totalEquity);
    loadLeaders();
  };

  const data = leaders && leaders.length > 0
    ? leaders
    : MOCK_LEADERS.map((u) => ({ displayName: u.displayName, totalEquity: u.totalEquity }));

  const merged = [...data];
  const youIndex = merged.findIndex((u) => u.displayName === displayName && Math.abs((u.totalEquity || 0) - totalEquity) < 1);
  if (youIndex < 0) {
    merged.push({ displayName: displayName || 'You', totalEquity, isYou: true });
    merged.sort((a, b) => (b.totalEquity ?? 0) - (a.totalEquity ?? 0));
  } else {
    merged[youIndex] = { ...merged[youIndex], isYou: true };
  }
  const sorted = merged.slice(0, 20);

  return (
    <div className="flex-1 p-4 md:p-6 overflow-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl mx-auto">
        <Card className="border-zinc-800/50 bg-zinc-900/30">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-zinc-100">Leaderboard</h2>
                <p className="text-zinc-500 text-sm">Ranked by Total Equity</p>
              </div>
              {isFirebaseEnabled() ? (
                <Badge variant="success">Live</Badge>
              ) : (
                <Badge variant="outline">Demo (add Firebase to .env for live)</Badge>
              )}
            </div>
            {isFirebaseEnabled() && (
              <div className="flex gap-2 mt-3">
                <input
                  type="text"
                  value={nameInput || displayName}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Your display name"
                  className="flex-1 px-3 py-2 rounded-lg bg-zinc-800/50 border border-zinc-700/50 text-zinc-100 text-sm"
                />
                <Button size="sm" onClick={handleSubmitScore}>
                  Submit Score
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {loading && leaders === null ? (
              <div className="py-8 text-center text-zinc-500">Loading…</div>
            ) : (
              <div className="space-y-2">
                {sorted.map((u, i) => (
                  <motion.div
                    key={u.id || u.displayName || i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={`flex items-center justify-between py-3 px-4 rounded-lg ${
                      u.isYou ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-zinc-800/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-zinc-500 font-mono w-6">#{i + 1}</span>
                      <span className={u.isYou ? 'text-emerald-400 font-medium' : 'text-zinc-200'}>
                        {u.displayName || u.name || 'Anonymous'}
                      </span>
                    </div>
                    <span className="font-mono text-zinc-100">
                      ${(u.totalEquity ?? u.equity ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
