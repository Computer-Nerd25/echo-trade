export function BidAskDisplay({ price }) {
  if (price == null || typeof price !== 'number') return null;
  const bid = price - 0.05;
  const ask = price + 0.05;
  return (
    <div className="flex gap-4 mt-2 text-sm">
      <div>
        <span className="text-slate-500">Bid </span>
        <span className="font-mono-price text-rose-400/90">${bid.toFixed(2)}</span>
      </div>
      <div>
        <span className="text-slate-500">Ask </span>
        <span className="font-mono-price text-emerald-400/90">${ask.toFixed(2)}</span>
      </div>
    </div>
  );
}
