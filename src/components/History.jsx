import { motion } from 'framer-motion';
import { useTrade } from '../context/TradeContext';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card } from './ui/Card';

export function History() {
  const { history } = useTrade();

  if (history.length === 0) {
    return (
      <div className="flex-1 p-4 md:p-6 flex items-center justify-center">
        <div className="text-center text-zinc-500">
          <p className="text-lg">No trades yet</p>
          <p className="text-sm mt-2">Your trade history will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 md:p-6 overflow-auto bg-[#09090b]">
      <h2 className="text-xl font-bold text-zinc-100 mb-4">Trade History</h2>
      <div className="space-y-2">
        {history.map((h, i) => {
          const totalCost = h.shares * h.price;
          const realized = h.realizedGain ?? (h.type === 'SELL' ? (h.totalCredit ?? totalCost) - (h.costBasis ?? 0) : 0);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card className="flex items-center justify-between p-4 border-zinc-800/50 bg-zinc-900/30">
                <div className="flex items-center gap-3">
                  {h.type === 'BUY' ? (
                    <div className="p-2 rounded-lg bg-emerald-500/20">
                      <ArrowUpRight className="text-emerald-500" size={20} />
                    </div>
                  ) : (
                    <div className="p-2 rounded-lg bg-rose-500/20">
                      <ArrowDownRight className="text-rose-500" size={20} />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-zinc-100">
                      {h.type} {h.symbol}
                    </p>
                    <p className="text-zinc-400 text-sm">
                      {h.shares} shares @ ${h.price?.toFixed(2)}
                    </p>
                    <p className="text-zinc-500 text-xs mt-0.5">
                      Total: {h.type === 'BUY' ? '-' : '+'}${(h.totalCost ?? h.totalCredit ?? totalCost).toFixed(2)}
                      {h.type === 'SELL' && typeof realized === 'number' && (
                        <span className={`ml-2 ${realized >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          Realized: {realized >= 0 ? '+' : ''}${realized.toFixed(2)}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <p className="text-zinc-500 text-sm">{new Date(h.time).toLocaleString()}</p>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
