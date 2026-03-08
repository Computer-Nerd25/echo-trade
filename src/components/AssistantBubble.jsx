import { useState } from 'react';
import { Bot } from 'lucide-react';

function getMessage(portfolioValue, dailyChangePct, topMover) {
  const perf = dailyChangePct >= 0 ? 'up' : 'down';
  const pct = Math.abs(dailyChangePct).toFixed(1);
  if (topMover) {
    return `Hey! ${topMover.symbol} is ${perf} ${pct}% today${portfolioValue > 100000 ? ', and your portfolio is looking strong.' : '.'}`;
  }
  if (portfolioValue > 0) {
    return `Hey! Your portfolio is ${perf} ${pct}% today. ${portfolioValue >= 100000 ? "You're doing great!" : "Keep exploring!"}`;
  }
  return "Hey! Search for a stock to get started. Try AAPL or NVDA.";
}

export function AssistantBubble({ portfolioValue, dailyChangePct, topMover }) {
  const [expanded, setExpanded] = useState(false);
  const msg = getMessage(portfolioValue, dailyChangePct, topMover);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {expanded && (
        <div className="absolute bottom-12 right-0 w-72 p-4 rounded-xl border border-white/10 bg-slate-900/95 backdrop-blur-md shadow-xl">
          <p className="text-slate-200 text-sm">{msg}</p>
          <button
            onClick={() => setExpanded(false)}
            className="mt-2 text-xs text-slate-400 hover:text-slate-300"
          >
            Close
          </button>
        </div>
      )}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
        title="Daily summary"
      >
        <Bot size={22} className="text-emerald-400" />
      </button>
    </div>
  );
}
