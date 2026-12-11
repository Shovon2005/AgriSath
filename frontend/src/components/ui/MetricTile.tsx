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
  icon,
  tone = 'neutral',
}: MetricTileProps) {
  const tones = {
    neutral: 'bg-white border-slate-200/85',
    emerald: 'bg-emerald-50/60 border-emerald-200/80',
    amber: 'bg-amber-50/60 border-amber-200/80',
    sky: 'bg-sky-50/60 border-sky-200/80',
    rose: 'bg-rose-50/60 border-rose-200/80',
  };

  return (
    <div className={cn('rounded-2xl border p-4 shadow-xs flex items-start justify-between gap-3', tones[tone])}>
      <div className="space-y-1 min-w-0">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
        <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-mono truncate">{value}</div>
        {sublabel && <div className="text-xs text-slate-600 truncate">{sublabel}</div>}
      </div>
      {icon && (
        <div className="w-9 h-9 rounded-xl bg-white/90 border border-slate-200/70 flex items-center justify-center text-slate-600 shrink-0">
          {icon}
        </div>
      )}
    </div>
  );
}
