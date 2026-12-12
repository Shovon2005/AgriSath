import { cn } from '@/lib/cn';

/**
 * Shows where `value` sits against a scale and an ideal [low, high] envelope.
 */
export function RangeBar({
  label,
  value,
  scaleMin,
  scaleMax,
  low,
  high,
  unit,
  className,
}: {
  label: string;
  value?: number;
  scaleMin: number;
  scaleMax: number;
  low: number;
  high: number;
  unit?: string;
  className?: string;
}) {
  const pos = (n: number) => `${Math.max(0, Math.min(100, ((n - scaleMin) / (scaleMax - scaleMin)) * 100))}%`;
  const inside = value !== undefined && value >= low && value <= high;
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-ink">{label}</span>
        <span className="tabular font-mono text-muted">
          {low}–{high}
          {unit && ` ${unit}`}
        </span>
      </div>
      <div className="relative h-2.5 rounded-full bg-sunken">
        <span className="absolute inset-y-0 rounded-full bg-leaf/30 ring-1 ring-inset ring-leaf/40" style={{ left: pos(low), width: `calc(${pos(high)} - ${pos(low)})` }} />
        {value !== undefined && (
          <span
            className={cn('absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card', inside ? 'bg-leaf' : 'bg-clay')}
            style={{ left: pos(value) }}
            title={`${value}${unit ? ' ' + unit : ''}`}
          />
        )}
      </div>
    </div>
  );
}
