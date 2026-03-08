import { LayoutDashboard, Briefcase, History, Trophy } from 'lucide-react';
import { useTrade } from '../context/TradeContext';
import { useAchievements } from '../hooks/useAchievements';
import { EquityVsSpyChart } from './EquityVsSpyChart';

export function Sidebar({ currentView, onNavigate, portfolioValue = 0, dailyChange = 0 }) {
  const { balance, portfolio, equityHistory = [] } = useTrade();
  const { achievements, level } = useAchievements();
  const totalEquity = balance + portfolioValue;
  const perfPercent = totalEquity > 0 ? (dailyChange / (totalEquity - dailyChange)) * 100 : 0;
  const isPositive = perfPercent >= 0;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
    { id: 'history', label: 'History', icon: History },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-[min(256px,22vw)] min-w-[180px] h-[100vh] max-h-[100vh] flex-col overflow-hidden border-r border-zinc-800/50 bg-zinc-900/30 shrink-0">
        <div className="p-4 md:p-6 border-b border-zinc-800/50 shrink-0">
          <h1 className="text-xl font-bold text-emerald-500">Echo-Trade</h1>
          <p className="text-zinc-500 text-sm mt-1">Paper Trading</p>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <p className="text-slate-400 text-xs uppercase tracking-wider">Trader Level</p>
              <span className="text-xs text-emerald-500 font-medium">{level.name}</span>
            </div>
            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${level.pct}%` }}
              />
            </div>
          </div>
          <div>
            <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Total Equity</p>
            <p className="text-xl md:text-2xl font-bold text-zinc-100 font-mono truncate">
              ${totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Performance</p>
            <p className={`text-lg font-semibold ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
              {isPositive ? '+' : ''}
              {perfPercent.toFixed(2)}%
            </p>
          </div>
        </div>
        <nav className="flex-1 min-h-0 overflow-auto px-4">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                currentView === id ? 'bg-emerald-500/20 text-emerald-500' : 'text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-200'
              }`}
            >
              <Icon size={20} strokeWidth={2} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <EquityVsSpyChart equityHistory={equityHistory} currentEquity={totalEquity} />
        <div className="px-4 py-3 border-t border-zinc-800/50">
          <p className="text-zinc-500 text-xs uppercase tracking-wider mb-2">Milestones</p>
          <div className="flex flex-wrap gap-1.5">
            {achievements.map((a) => (
              <span
                key={a.id}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs ${
                  a.unlocked ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800/50 text-zinc-500'
                }`}
                title={a.desc}
              >
                {a.icon} {a.unlocked ? a.name : '?'}
              </span>
            ))}
          </div>
        </div>
        <div className="p-4 border-t border-zinc-800/50">
          <p className="text-zinc-500 text-xs">
            Balance: ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex border-t border-zinc-800/50 bg-zinc-950/95">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors ${
              currentView === id ? 'text-emerald-500' : 'text-zinc-500'
            }`}
          >
            <Icon size={22} strokeWidth={2} />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </nav>

      {/* Mobile header (stats) */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 p-4 border-b border-zinc-800/50 bg-zinc-950/95">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold text-emerald-500">Echo-Trade</h1>
            <p className="text-xs text-slate-500">{level.name}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-zinc-100">
              ${totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className={`text-xs font-medium ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
              {isPositive ? '+' : ''}
              {perfPercent.toFixed(2)}%
            </p>
          </div>
        </div>
        <div className="h-1 bg-zinc-800 mt-2">
          <div className="h-full bg-emerald-500/50 rounded" style={{ width: `${level.pct}%` }} />
        </div>
      </div>
    </>
  );
}
