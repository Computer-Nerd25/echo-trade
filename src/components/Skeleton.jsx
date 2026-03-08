export function PriceSkeleton() {
  return (
    <div className="rounded-xl p-6 border border-white/5 backdrop-blur-md bg-slate-900/50 overflow-hidden">
      <div className="h-4 animate-shimmer rounded w-16 mb-4" />
      <div className="h-10 animate-shimmer rounded w-40 mb-2" />
      <div className="h-6 animate-shimmer rounded w-24" />
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="rounded-xl p-6 h-64 border border-white/5 backdrop-blur-md bg-slate-900/50 overflow-hidden">
      <div className="h-4 animate-shimmer rounded w-24 mb-4" />
      <div className="h-full flex flex-col gap-4 justify-end">
        {[80, 60, 70, 50, 65, 55, 45].map((w, i) => (
          <div key={i} className="h-2 animate-shimmer rounded" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}
