import { cn } from '@/lib/cn';
import type { ShapWaterfall as Waterfall } from '@/types/api';

/** Horizontal waterfall: base rate → each feature's push → final probability. */
export function ShapWaterfall({ w }: { w: Waterfall }) {
  const points = [w.base_value, w.final_value, ...w.steps.flatMap((s) => [s.start, s.end])];
  const min = Math.min(0, ...points);
  const max = Math.max(...points) * 1.05;
  const x = (v: number) => `${((v - min) / (max - min)) * 100}%`;

  return (
    <figure aria-label="SHAP waterfall chart" className="space-y-3">
      <ol className="space-y-2">
        <li className="grid grid-cols-[7rem_1fr_3.5rem] sm:grid-cols-[10rem_1fr_4rem] items-center gap-3 text-[13px]">
          <span className="text-muted">Base rate</span>
          <span className="relative h-6 rounded-sm bg-sunken">
            <span className="absolute inset-y-0 left-0 rounded-sm bg-muted/40" style={{ width: x(w.base_value) }} />
          </span>
          <span className="tabular text-right font-mono text-xs">{w.base_value.toFixed(3)}</span>
        </li>
        {w.steps.map((s) => {
          const lo = Math.min(s.start, s.end);
          const hi = Math.max(s.start, s.end);
          return (
            <li key={s.feature} className="grid grid-cols-[7rem_1fr_3.5rem] sm:grid-cols-[10rem_1fr_4rem] items-center gap-3 text-[13px]">
              <span className="truncate" title={s.feature}>{s.feature}</span>
              <span className="relative h-6 rounded-sm bg-sunken">
                <span
                  className={cn('absolute inset-y-0.5 rounded-sm', s.direction === 'positive' ? 'bg-leaf' : 'bg-clay')}
                  style={{ left: x(lo), width: `calc(${x(hi)} - ${x(lo)})` }}
                />
              </span>
              <span className={cn('tabular text-right font-mono text-xs', s.direction === 'positive' ? 'text-leaf' : 'text-clay')}>{s.formatted_delta}</span>
            </li>
          );
        })}
        <li className="grid grid-cols-[7rem_1fr_3.5rem] sm:grid-cols-[10rem_1fr_4rem] items-center gap-3 border-t border-line pt-2 text-[13px] font-medium">
          <span>Final probability</span>
          <span className="relative h-6 rounded-sm bg-sunken">
            <span className="absolute inset-y-0 left-0 rounded-sm bg-ink/80" style={{ width: x(w.final_value) }} />
          </span>
          <span className="tabular text-right font-mono text-xs">{w.final_value.toFixed(3)}</span>
        </li>
      </ol>
      <figcaption className="text-xs text-muted">Green pushes the probability of the recommended crop up, red pushes it down. Values are SHAP contributions in probability units.</figcaption>
    </figure>
  );
}
