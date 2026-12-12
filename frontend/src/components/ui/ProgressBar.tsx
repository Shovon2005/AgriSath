import { cn } from '@/lib/cn';
import type { Tone } from './Badge';

const fill: Record<Tone, string> = {
  neutral: 'bg-muted',
  leaf: 'bg-leaf',
  saffron: 'bg-saffron',
  clay: 'bg-clay',
  sky: 'bg-sky',
};

export function ProgressBar({
  value,
  max = 100,
  tone = 'leaf',
  label,
  showValue,
  className,
}: {
  value: number;
  max?: number;
  tone?: Tone;
  label?: string;
  showValue?: boolean;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cn('space-y-1', className)}>
      {(label || showValue) && (
        <div className="flex justify-between text-xs">
          <span className="text-muted">{label}</span>
          {showValue && <span className="tabular font-mono text-ink">{Math.round(pct)}%</span>}
        </div>
      )}
      <div role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max} aria-label={label} className="h-2 overflow-hidden rounded-full bg-sunken">
        <div className={cn('h-full rounded-full transition-[width] duration-700 ease-out', fill[tone])} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
