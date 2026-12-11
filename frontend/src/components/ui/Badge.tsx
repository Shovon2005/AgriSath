import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'high' | 'medium' | 'low' | 'info' | 'alert' | 'neutral' | 'optimal' | 'warning' | 'critical';
  dot?: boolean;
}

export function Badge({
  className,
  variant = 'neutral',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const variants = {
    high: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    optimal: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    medium: 'bg-amber-50 text-amber-800 border-amber-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    low: 'bg-rose-50 text-rose-800 border-rose-200',
    critical: 'bg-rose-50 text-rose-800 border-rose-300',
    info: 'bg-sky-50 text-sky-800 border-sky-200',
    alert: 'bg-red-50 text-red-800 border-red-200',
    neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  };

  const dots = {
    high: 'bg-emerald-600',
    optimal: 'bg-emerald-600',
    medium: 'bg-amber-600',
    warning: 'bg-amber-600',
    low: 'bg-rose-600',
    critical: 'bg-rose-600',
    info: 'bg-sky-600',
    alert: 'bg-red-600',
    neutral: 'bg-neutral-400',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold border select-none whitespace-nowrap',
        variants[variant],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dots[variant])} />}
      {children}
    </span>
  );
}
