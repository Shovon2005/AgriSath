import { cn } from '@/lib/cn';
import type { Tone } from './Badge';

const stroke: Record<Tone, string> = {
  neutral: 'stroke-muted',
  leaf: 'stroke-leaf',
  saffron: 'stroke-saffron',
  clay: 'stroke-clay',
  sky: 'stroke-sky',
};

/** 270° arc gauge. `value` is 0–100. */
export function RadialGauge({
  value,
  tone = 'leaf',
  size = 144,
  label,
  caption,
  className,
}: {
  value: number;
  tone?: Tone;
  size?: number;
  label?: string;
  caption?: string;
  className?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  const r = 44;
  const c = 2 * Math.PI * r;
  const arc = c * 0.75;
  return (
    <div className={cn('relative inline-grid place-items-center', className)} style={{ width: size, height: size }} role="img" aria-label={`${label ?? 'Score'} ${Math.round(v)} out of 100`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-[225deg]">
        <circle cx="50" cy="50" r={r} fill="none" className="stroke-sunken" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${arc} ${c}`} />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          className={cn('transition-[stroke-dasharray] duration-1000 ease-out', stroke[tone])}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${(arc * v) / 100} ${c}`}
        />
      </svg>
      <div className="text-center leading-none">
        <div className="tabular font-display text-3xl">{Math.round(v)}</div>
        {caption && <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">{caption}</div>}
      </div>
    </div>
  );
}
