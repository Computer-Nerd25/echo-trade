import { useRef, useEffect } from 'react';

export function SmartTooltip({ show, onDismiss, children, position = 'bottom' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!show) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onDismiss?.();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [show, onDismiss]);

  if (!show) return null;

  return (
    <div
      ref={ref}
      className={`absolute z-50 w-64 p-3 rounded-lg border border-white/10 bg-slate-900 shadow-xl text-sm text-slate-200 ${
        position === 'bottom' ? 'top-full left-0 mt-2' : 'bottom-full left-0 mb-2'
      }`}
    >
      {children}
      <button
        onClick={onDismiss}
        className="mt-2 text-xs text-emerald-500 hover:text-emerald-400"
      >
        Got it
      </button>
    </div>
  );
}
