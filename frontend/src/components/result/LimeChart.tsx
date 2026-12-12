import { Badge } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { LimeExplanation } from '@/types/api';

export function LimeChart({ lime }: { lime: LimeExplanation }) {
  const max = Math.max(...lime.contributions.map((c) => Math.abs(c.contribution)), 0.0001);
  const r2 = lime.local_fidelity_r2;
  const fidelity = r2 >= 0.6 ? { tone: 'leaf' as const, text: 'good local fit' } : r2 >= 0.3 ? { tone: 'saffron' as const, text: 'moderate local fit' } : { tone: 'clay' as const, text: 'weak local fit' };
  return (
    <figure aria-label="LIME local explanation" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={fidelity.tone}>Local fidelity R² {r2.toFixed(2)} — {fidelity.text}</Badge>
        <Badge>{lime.num_samples} perturbation samples</Badge>
      </div>
      <ul className="space-y-2">
        {lime.contributions.map((c) => (
          <li key={c.raw_name} className="grid grid-cols-[7rem_1fr_3.5rem] sm:grid-cols-[10rem_1fr_4rem] items-center gap-3 text-[13px]">
            <span className="truncate" title={c.rule ?? c.feature}>{c.feature}</span>
            <span className="relative h-5">
              <span className="absolute inset-y-0 left-1/2 w-px bg-line" />
              <span className={cn('absolute inset-y-0.5 rounded-sm', c.contribution >= 0 ? 'left-1/2 bg-leaf' : 'right-1/2 bg-clay')} style={{ width: `${(Math.abs(c.contribution) / max) * 50}%` }} />
            </span>
            <span className="tabular text-right font-mono text-xs">{c.contribution > 0 ? '+' : ''}{c.contribution.toFixed(3)}</span>
          </li>
        ))}
      </ul>
      <figcaption className="text-xs text-muted">LIME fits a simple model around this one farm. A low R² means the local explanation should be read cautiously.</figcaption>
    </figure>
  );
}
