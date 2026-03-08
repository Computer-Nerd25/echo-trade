import { useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { useSmartTooltip } from '../hooks/useSmartTooltip';
import { SmartTooltip } from './SmartTooltip';

export function HypeMeter({ score = 50, news = [] }) {
  const { show, onFirstInteraction, dismiss } = useSmartTooltip('hypeMeter');
  const containerRef = useRef(null);

  const label = score >= 70 ? 'Bullish' : score <= 30 ? 'Bearish' : 'Neutral';
  const barColor = score >= 70 ? 'bg-emerald-500' : score <= 30 ? 'bg-rose-500' : 'bg-amber-500';
  const headlines = (news || []).slice(0, 5);

  return (
    <div ref={containerRef} className="relative rounded-xl p-6 border border-white/5 backdrop-blur-md bg-slate-900/50">
      <div
        className="flex justify-between items-center mb-3 cursor-help"
        onClick={onFirstInteraction}
        onKeyDown={(e) => e.key === 'Enter' && onFirstInteraction()}
        role="button"
        tabIndex={0}
      >
        <h3 className="font-semibold text-slate-200">Hype Meter</h3>
        <span
          className={`text-sm font-medium ${
            score >= 70 ? 'text-emerald-500' : score <= 30 ? 'text-rose-500' : 'text-amber-500'
          }`}
        >
          {label}
        </span>
      </div>
      <SmartTooltip show={show} onDismiss={dismiss} position="bottom">
        <p>This gauge measures news & social sentiment. If it's 80% Bullish, people are excited—but watch out for hype bubbles!</p>
      </SmartTooltip>
      <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 rounded-full ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="text-slate-400 text-xs mt-2">News sentiment: bullish vs bearish from Finnhub (0% bearish → 100% bullish)</p>
      {headlines.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Headlines</p>
          {headlines.map((item, i) => (
            <a
              key={i}
              href={item.url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex gap-2 p-2 rounded-lg hover:bg-slate-800/50 transition-colors group"
            >
              <span className="text-slate-200 text-sm flex-1 line-clamp-2 group-hover:text-emerald-400 transition-colors">
                {item.headline || item.title || 'No headline'}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {item.source && (
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                    {item.source}
                  </span>
                )}
                <ExternalLink size={14} className="text-slate-500 group-hover:text-emerald-500" />
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
