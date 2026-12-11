import React from 'react';
import { cn } from '@/lib/utils';

export interface ProgressBarProps {
  value: number;
  max?: number;
  variant?: 'green' | 'amber' | 'red' | 'blue' | 'gradient';
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  variant = 'green',
  showLabel = false,
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const fills = {
    green: 'bg-agri-700',
    amber: 'bg-amber-500',
    red: 'bg-rose-600',
    blue: 'bg-sky-600',
    gradient: 'bg-agri-700',
  };

  return (
    <div className={cn('w-full flex items-center gap-2.5', className)}>
      <div
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-1.5 bg-neutral-200 rounded-sm overflow-hidden"
      >
        <div
          className={cn('h-full rounded-sm transition-all duration-300 ease-out', fills[variant])}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-mono tabular-nums font-semibold text-neutral-700 shrink-0 w-12 text-right">
          {percentage.toFixed(1)}%
        </span>
      )}
    </div>
  );
}
