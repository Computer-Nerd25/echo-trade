import { forwardRef } from 'react';
import { cn } from '../../lib/utils';

const variants = {
  default: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700',
  primary: 'bg-emerald-600 text-white hover:bg-emerald-500',
  destructive: 'bg-rose-600 text-white hover:bg-rose-500',
  outline: 'border border-zinc-600 bg-transparent hover:bg-zinc-800',
  ghost: 'hover:bg-zinc-800',
};

const sizes = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4',
  lg: 'h-12 px-6 text-lg',
};

export const Button = forwardRef(({ className, variant = 'default', size = 'md', ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 disabled:pointer-events-none disabled:opacity-50',
      variants[variant],
      sizes[size],
      className
    )}
    {...props}
  />
));
Button.displayName = 'Button';
