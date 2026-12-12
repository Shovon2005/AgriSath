'use client';

import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Container } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { api } from '@/lib/api';
import { headline } from '@/lib/experiments';
import { formatNumber, formatPercent } from '@/lib/format';

export function LimitationsStrip() {
  const { data } = useAsync((s) => api.experiments(s), [], 'experiments');
  const irrigation = headline(data?.experiments, 'irrigation');
  const fertilizer = headline(data?.experiments, 'fertilizer');

  const items: [string, string][] = [];
  if (irrigation?.weak) {
    items.push([
      'Irrigation model',
      `Held-out accuracy is ${formatPercent(irrigation.value, 1)} against a ${irrigation.baseline != null ? formatPercent(irrigation.baseline, 1) : 'naive'} baseline. The advisory relies on agronomic rules (ETc, Kc, forecast rain); the ML class is a secondary signal.`,
    ]);
  }
  if (fertilizer?.weak) {
    items.push([
      'Fertilizer regressor',
      `R² is ${formatNumber(fertilizer.value, 2)} on held-out data. Doses come from nutrient-deficit arithmetic, not from the regressor.`,
    ]);
  }
  items.push([
    'Crop labels',
    'The training data is a public dataset with near-separable classes, so near-perfect scores say little about field accuracy.',
  ]);

  return (
    <section id="limitations" className="border-t border-line bg-saffron-soft/50 py-14">
      <Container size="xl" className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-1 shrink-0 text-saffron" size={20} />
          <h2 className="text-2xl">Limitations</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {items.map(([t, b]) => (
            <div key={t} className="space-y-1.5 text-sm">
              <p className="font-medium">{t}</p>
              <p className="leading-relaxed text-muted">{b}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted lg:col-start-2">
          Full list on the{' '}
          <Link href="/methodology#limitations" className="font-medium text-leaf underline underline-offset-2">
            methodology page
          </Link>
          .
        </p>
      </Container>
    </section>
  );
}
