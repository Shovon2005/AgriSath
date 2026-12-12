'use client';

import { Container, Reveal, SectionHeading, Skeleton } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { api } from '@/lib/api';
import { formatPercent } from '@/lib/format';

export function EvidenceSnapshot() {
  const { data, loading } = useAsync((s) => api.experiments(s), [], 'experiments');
  const bench = data?.experiments.modules.crop?.benchmark ?? [];
  const rows = bench.map((b) => ({ name: String(b.model_name), cv: Number(b.cv_accuracy_mean), baseline: !!b.is_baseline })).sort((a, b) => b.cv - a.cv);

  return (
    <section className="py-24">
      <Container size="xl" className="grid gap-14 lg:grid-cols-[1fr_1.1fr]">
        <SectionHeading eyebrow="Evidence" title={rows.length ? `${rows.length} models compared by cross-validation, including a naive baseline` : 'Models compared by cross-validation'} description="The crop model is selected by cross-validated accuracy and judged against a most-frequent-class baseline." />
        <Reveal>
          <div className="space-y-3 rounded-hero border border-line bg-card p-6 shadow-card">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Crop module · CV accuracy</p>
            {loading && Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-6" />)}
            {rows.map((r) => (
              <div key={r.name} className="grid grid-cols-[8.5rem_1fr_3.5rem] items-center gap-3 text-[13px]">
                <span className="truncate">{r.name}</span>
                <span className="h-3 overflow-hidden rounded-full bg-sunken">
                  <span className={`block h-full rounded-full ${r.baseline ? 'bg-muted/50' : 'bg-leaf'}`} style={{ width: `${r.cv * 100}%` }} />
                </span>
                <span className="tabular text-right font-mono text-xs">{formatPercent(r.cv, 1)}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
