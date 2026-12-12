import { Badge, Container, Reveal, SectionHeading } from '@/components/ui';
import { cn } from '@/lib/cn';

/** Illustrative values only — labelled as such. Real attributions appear on /result. */
const EXAMPLE = [
  { f: 'Rainfall 202 mm', v: 0.31 },
  { f: 'Humidity 82 %', v: 0.18 },
  { f: 'Nitrogen 90 mg/kg', v: 0.11 },
  { f: 'Soil type: Clay', v: 0.07 },
  { f: 'Temperature 24 °C', v: -0.05 },
  { f: 'pH 6.5', v: -0.03 },
];

export function ExplainShowcase() {
  const max = Math.max(...EXAMPLE.map((e) => Math.abs(e.v)));
  return (
    <section className="py-24">
      <Container size="xl" className="grid items-center gap-14 lg:grid-cols-2">
        <div className="space-y-6">
          <SectionHeading
            eyebrow="Explainability"
            title="Two independent explanations, cross-checked"
            description="SHAP gives exact attributions for tree models. LIME fits a local surrogate and reports how faithful it is. When they disagree, you see that too."
          />
          <ul className="space-y-3 text-sm text-muted">
            <li>• Waterfall of how each input moved the prediction away from the base rate</li>
            <li>• Local fidelity (R²) and perturbation stability for every explanation</li>
            <li>• A what-if simulator: change rainfall or nitrogen and watch the ranking shift</li>
          </ul>
        </div>
        <Reveal>
          <figure className="rounded-hero border border-line bg-card p-6 shadow-card" aria-label="Illustrative SHAP contribution chart">
            <div className="mb-5 flex items-center justify-between">
              <figcaption className="font-display text-lg">Why “Rice”?</figcaption>
              <Badge tone="saffron">Illustrative</Badge>
            </div>
            <ul className="space-y-3">
              {EXAMPLE.map((e) => (
                <li key={e.f} className="grid grid-cols-[7rem_1fr_3rem] sm:grid-cols-[9.5rem_1fr_3rem] items-center gap-3 text-[13px]">
                  <span className="truncate text-muted">{e.f}</span>
                  <span className="relative h-5">
                    <span className="absolute inset-y-0 left-1/2 w-px bg-line" />
                    <span
                      className={cn('absolute inset-y-0.5 rounded-sm', e.v >= 0 ? 'left-1/2 bg-leaf' : 'right-1/2 bg-clay')}
                      style={{ width: `${(Math.abs(e.v) / max) * 50}%` }}
                    />
                  </span>
                  <span className="tabular text-right font-mono text-xs">{e.v > 0 ? '+' : ''}{e.v.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </figure>
        </Reveal>
      </Container>
    </section>
  );
}
