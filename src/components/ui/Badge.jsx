import { cn } from '../../lib/utils';

const variants = {
  default: 'border-zinc-700 bg-zinc-800/50 text-zinc-300',
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  destructive: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  outline: 'border-zinc-600 text-zinc-400',
};

export function Badge({ className, variant = 'default', ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
