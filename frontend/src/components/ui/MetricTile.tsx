import React from 'react';
import { cn } from '@/lib/utils';

interface MetricTileProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  tone?: 'neutral' | 'emerald' | 'amber' | 'sky' | 'rose';
}

export function MetricTile({
  label,
  value,
  sublabel,
  tone = 'neutral',
}: MetricTileProps) {
  const accent = {
    neutral: 'border-l-neutral-300',
    emerald: 'border-l-agri-600',
    amber: 'border-l-amber-500',
    sky: 'border-l-sky-600',
    rose: 'border-l-rose-600',
  };

  return (
    <div
      className={cn(
        'bg-white border border-neutral-200/90 border-l-4 rounded-lg p-4 shadow-xs space-y-1',
        accent[tone]
      )}
    >
      <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
        {label}
      </div>
      <div className="text-xl font-bold text-neutral-900 font-mono tabular-nums truncate">
        {value}
      </div>
      {sublabel && <div className="text-xs text-neutral-500 truncate">{sublabel}</div>}
    </div>
  );
}
