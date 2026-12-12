'use client';

import { Droplets, FlaskConical, Leaf, Sprout } from 'lucide-react';
import { Badge, Card, CardBody, Container, Reveal, SectionHeading } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { api } from '@/lib/api';
import { MODULE_META, headline, type ModuleKey } from '@/lib/experiments';
import { formatNumber, formatPercent } from '@/lib/format';

const icons: Record<ModuleKey, React.ElementType> = { soil: FlaskConical, crop: Sprout, irrigation: Droplets, fertilizer: Leaf };
const blurbs: Record<ModuleKey, string> = {
  soil: 'Reads NPK, pH, EC, organic carbon and moisture into a fertility class with corrective actions.',
  crop: 'Ranks 22 crops by suitability and compares the top three on season, water and soil fit.',
  irrigation: 'Combines crop coefficient, evapotranspiration and forecast rain into timing and volume.',
  fertilizer: 'Turns nutrient deficits into kg/ha of urea, DAP and MOP, with organic alternatives and a split schedule.',
};

export function ModulesSection() {
  const exp = useAsync((s) => api.experiments(s), [], 'experiments');
  const keys = Object.keys(MODULE_META) as ModuleKey[];

  return (
    <section className="border-y border-line bg-sunken/40 py-24">
      <Container size="xl" className="space-y-14">
        <SectionHeading eyebrow="Four modules" title="One input form, four coordinated advisors" description="Scores below are read live from the benchmark artefacts — including the modules that do not perform well." />
        <div className="grid gap-5 md:grid-cols-2">
          {keys.map((k, i) => {
            const Icon = icons[k];
            const h = headline(exp.data?.experiments, k);
            return (
              <Reveal key={k} delay={i * 70}>
                <Card className="h-full">
                  <CardBody className="space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid h-11 w-11 place-items-center rounded-card bg-leaf-soft text-leaf">
                        <Icon size={22} />
                      </span>
                      {h && <Badge tone={h.weak ? 'saffron' : 'leaf'}>{h.weak ? 'Weak signal' : 'Strong signal'}</Badge>}
                    </div>
                    <div>
                      <h3 className="text-2xl">{MODULE_META[k].title}</h3>
                      <p className="mt-2 text-sm text-muted">{blurbs[k]}</p>
                    </div>
                    <div className="flex items-end justify-between border-t border-line pt-4">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{h?.model ?? MODULE_META[k].task}</p>
                        <p className="mt-1 font-display text-3xl tabular">
                          {h ? (h.metric === 'R²' ? formatNumber(h.value, 2) : formatPercent(h.value, 1)) : '—'}
                          <span className="ml-1.5 font-mono text-xs text-muted">{h?.metric ?? ''} on held-out test</span>
                        </p>
                      </div>
                      {h?.baseline != null && (
                        <p className="text-right font-mono text-[11px] text-muted">
                          baseline
                          <br />
                          <span className="text-ink">{h.metric === 'R²' ? formatNumber(h.baseline, 2) : formatPercent(h.baseline, 1)}</span>
                        </p>
                      )}
                    </div>
                  </CardBody>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
