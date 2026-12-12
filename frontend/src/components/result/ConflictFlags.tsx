import { Callout } from '@/components/ui';
import type { ConflictFlag } from '@/types/api';

const rank = { critical: 0, warning: 1, info: 2 } as const;
const kindFor = { critical: 'critical', warning: 'warning', info: 'info' } as const;

export function ConflictFlags({ flags }: { flags?: ConflictFlag[] }) {
  if (!flags?.length) return null;
  const sorted = [...flags].sort((a, b) => rank[a.severity] - rank[b.severity]);
  return (
    <section aria-label="Cross-module notes" className="space-y-3">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Where the modules disagree</h2>
      {sorted.map((f) => (
        <Callout key={f.code} kind={kindFor[f.severity]} title={`${f.modules.join(' · ')} — ${f.severity}`}>
          <p>{f.message}</p>
          <p className="mt-1 italic">{f.resolution_note}</p>
        </Callout>
      ))}
    </section>
  );
}
