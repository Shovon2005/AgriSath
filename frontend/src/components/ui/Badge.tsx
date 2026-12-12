import { cn } from '@/lib/cn';

export type Tone = 'neutral' | 'leaf' | 'saffron' | 'clay' | 'sky';

const tones: Record<Tone, string> = {
  neutral: 'bg-sunken text-muted border-line',
  leaf: 'bg-leaf-soft text-leaf-deep border-leaf/25',
  saffron: 'bg-saffron-soft text-saffron border-saffron/30',
  clay: 'bg-clay-soft text-clay border-clay/30',
  sky: 'bg-sky-soft text-sky border-sky/30',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5',
        tones[tone],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

const dots: Record<Tone, string> = {
  neutral: 'bg-muted',
  leaf: 'bg-leaf',
  saffron: 'bg-saffron',
  clay: 'bg-clay',
  sky: 'bg-sky',
};

export function StatusDot({ tone = 'neutral', pulse, className }: { tone?: Tone; pulse?: boolean; className?: string }) {
  return (
    <span className={cn('relative inline-flex h-2 w-2', className)} aria-hidden>
      {pulse && <span className={cn('absolute inset-0 animate-ping rounded-full opacity-60', dots[tone])} />}
      <span className={cn('relative h-2 w-2 rounded-full', dots[tone])} />
    </span>
  );
}

/** Map free-text levels from the API ("High", "Low", "Critical"…) to a tone. */
export function toneForLevel(level: string | undefined, invert = false): Tone {
  const l = (level || '').toLowerCase();
  const high = ['high', 'critical', 'severe', 'urgent', 'poor', 'deficient'];
  const mid = ['medium', 'moderate', 'elevated', 'fair', 'warning'];
  const low = ['low', 'normal', 'good', 'optimal', 'adequate', 'info', 'excellent'];
  let tone: Tone = 'neutral';
  if (high.some((k) => l.includes(k))) tone = invert ? 'leaf' : 'clay';
  else if (mid.some((k) => l.includes(k))) tone = 'saffron';
  else if (low.some((k) => l.includes(k))) tone = invert ? 'clay' : 'leaf';
  return tone;
}
