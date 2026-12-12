'use client';

import { Container, Skeleton } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { api } from '@/lib/api';
import { headline } from '@/lib/experiments';
import { formatPercent } from '@/lib/format';

export function StatStrip() {
  const meta = useAsync((s) => api.meta(s), [], 'meta');
  const exp = useAsync((s) => api.experiments(s), [], 'experiments');
  const crop = headline(exp.data?.experiments, 'crop');

  const items = [
    { label: 'Crop profiles', value: meta.data ? String(meta.data.crop_count) : null },
    { label: 'Input features', value: meta.data ? String(meta.data.feature_count) : null },
    { label: 'Advisory modules', value: meta.data ? String(meta.data.modules.length) : null },
    { label: 'Crop model CV accuracy', value: crop?.cv != null ? formatPercent(crop.cv, 1) : null },
  ];

  return (
    <section aria-label="System at a glance" className="border-b border-line bg-card/60">
      <Container size="xl">
        <dl className="grid grid-cols-2 divide-x divide-line md:grid-cols-4">
          {items.map((it) => (
            <div key={it.label} className="px-4 py-6 first:pl-0 sm:px-6">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">{it.label}</dt>
              <dd className="mt-1 font-display text-4xl tabular">{it.value ?? <Skeleton className="mt-2 h-8 w-16" />}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
