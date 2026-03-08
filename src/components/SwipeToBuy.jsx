import { useState, useRef } from 'react';
import { TrendingUp } from 'lucide-react';

export function SwipeToBuy({ onConfirm, disabled, label = 'Confirm Purchase' }) {
  const [dragX, setDragX] = useState(0);
  const confirmedRef = useRef(false);
  const startX = useRef(0);
  const trackWidth = 200;

  const handleStart = (e) => {
    if (disabled) return;
    confirmedRef.current = false;
    startX.current = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
  };

  const handleMove = (e) => {
    if (disabled || confirmedRef.current) return;
    const x = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
    const dx = Math.min(Math.max(x - startX.current, 0), trackWidth);
    setDragX(dx);
    if (dx >= trackWidth * 0.9) {
      confirmedRef.current = true;
      onConfirm?.();
    }
  };

  const handleEnd = () => {
    if (!confirmedRef.current) setDragX(0);
    else setTimeout(() => { setDragX(0); confirmedRef.current = false; }, 400);
  };

  return (
    <div
      className="relative h-12 rounded-xl bg-slate-800 overflow-hidden select-none"
      onMouseDown={handleStart}
      onMouseMove={handleMove}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
    >
      <div
        className="absolute inset-y-0 left-0 flex items-center justify-center bg-emerald-500/30 transition-all"
        style={{ width: `${dragX}px` }}
      />
      <div
        className="absolute inset-y-0 left-0 flex items-center pl-4 transition-transform"
        style={{ transform: `translateX(${dragX}px)` }}
      >
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-lg ${
            disabled ? 'bg-slate-700' : 'bg-emerald-500'
          }`}
        >
          <TrendingUp size={20} className="text-white" />
        </div>
      </div>
      <p className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm pointer-events-none">
        {label} — slide right →
      </p>
    </div>
  );
}
