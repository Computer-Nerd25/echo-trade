import { Zap, Leaf, TrendingUp } from 'lucide-react';

const PACKS = [
  {
    id: 'big_tech',
    name: 'The Big Tech Bundle',
    symbols: ['AAPL', 'MSFT', 'GOOGL'],
    icon: Zap,
  },
  {
    id: 'clean_energy',
    name: 'The Clean Energy Pack',
    symbols: ['TSLA', 'ENPH', 'FSLR'],
    icon: Leaf,
  },
  {
    id: 'hype',
    name: 'The Hype List',
    symbols: ['NVDA', 'META', 'AMD'],
    icon: TrendingUp,
  },
];

export function StrategyTemplates({ onSelect }) {
  return (
    <div className="rounded-xl p-4 border border-white/5 backdrop-blur-md bg-slate-900/50">
      <h3 className="text-sm font-medium text-slate-400 mb-3">Starter Packs</h3>
      <div className="flex flex-wrap gap-2">
        {PACKS.map(({ id, name, symbols, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelect?.(symbols[0])}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-white/5 hover:border-emerald-500/30 hover:bg-slate-800 transition-colors text-left"
          >
            <Icon size={18} className="text-emerald-500" />
            <div>
              <p className="text-slate-200 text-sm font-medium">{name}</p>
              <p className="text-slate-500 text-xs">{symbols.join(', ')}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
