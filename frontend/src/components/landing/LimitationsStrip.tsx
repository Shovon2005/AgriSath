import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Container } from '@/components/ui';

const ITEMS = [
  ['Irrigation model', 'trained on a static dataset; accuracy is close to chance. The advisory uses agronomic rules (ETc, Kc, forecast rain) and treats the ML class as a secondary signal.'],
  ['Fertilizer regressor', 'explains almost none of the variance (R² ≈ 0). Dosage comes from nutrient-deficit arithmetic, not from the regressor.'],
  ['Crop labels', 'come from a public Kaggle-style dataset with near-separable classes, so near-perfect scores say little about field accuracy.'],
];

export function LimitationsStrip() {
  return (
    <section id="limitations" className="border-t border-line bg-saffron-soft/50 py-14">
      <Container size="xl" className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-1 shrink-0 text-saffron" size={20} />
          <h2 className="text-2xl">What we don’t claim</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {ITEMS.map(([t, b]) => (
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
