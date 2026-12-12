import { Badge, Callout, Card, CardBody, CardHeader, CardTitle, RadialGauge, RangeBar, toneForLevel } from '@/components/ui';
import { formatNumber, toPercent } from '@/lib/format';
import type { SoilHealthResult } from '@/types/api';

const RANGES: Record<string, { label: string; min: number; max: number; low: number; high: number }> = {
  nitrogen: { label: 'Nitrogen', min: 0, max: 300, low: 60, high: 140 },
  phosphorus: { label: 'Phosphorus', min: 0, max: 200, low: 30, high: 90 },
  potassium: { label: 'Potassium', min: 0, max: 300, low: 40, high: 150 },
  ph: { label: 'pH', min: 0, max: 14, low: 6, high: 7.5 },
  electrical_conductivity: { label: 'Electrical conductivity', min: 0, max: 8, low: 0, high: 2 },
  organic_carbon: { label: 'Organic carbon', min: 0, max: 3, low: 0.5, high: 1.5 },
};

export function SoilTab({ soil }: { soil: SoilHealthResult }) {
  const tone = soil.score >= 75 ? 'leaf' : soil.score >= 50 ? 'saffron' : 'clay';
  const ml = soil.ml_assessment;
  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <Card>
        <CardBody className="flex flex-col items-center gap-4 text-center">
          <RadialGauge value={soil.score} tone={tone} size={160} caption="soil score" label="Soil score" />
          <div className="flex flex-wrap justify-center gap-2">
            <Badge tone={toneForLevel(soil.fertility_class, true)}>{soil.fertility_class} fertility</Badge>
            <Badge>{soil.soil_texture}</Badge>
          </div>
          {ml?.available && ml.predicted_class && (
            <p className="text-xs text-muted">
              ML classifier ({ml.model_name}) says <strong className="text-ink">{ml.predicted_class}</strong>
              {ml.confidence != null && ` at ${formatNumber(toPercent(ml.confidence), 0)}% confidence`}.
            </p>
          )}
        </CardBody>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Nutrient indicators</CardTitle>
          </CardHeader>
          <CardBody className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {Object.entries(soil.nutrients_analysis ?? {}).map(([key, n]) => {
              const r = RANGES[key];
              if (!r || !n) return null;
              return (
                <div key={key} className="space-y-1.5">
                  <RangeBar label={r.label} value={n.value} scaleMin={r.min} scaleMax={r.max} low={r.low} high={r.high} unit={n.unit} />
                  <Badge tone={toneForLevel(n.status, true)}>{n.status}</Badge>
                </div>
              );
            })}
          </CardBody>
        </Card>

        {(soil.deficiencies.length > 0 || soil.excesses.length > 0 || soil.corrective_actions.length > 0) && (
          <Card>
            <CardBody className="grid gap-6 sm:grid-cols-2">
              {soil.deficiencies.length > 0 && <List title="Deficiencies" items={soil.deficiencies} tone="clay" />}
              {soil.excesses.length > 0 && <List title="Excesses" items={soil.excesses} tone="saffron" />}
              {soil.corrective_actions.length > 0 && <List title="Corrective actions" items={soil.corrective_actions} tone="leaf" />}
            </CardBody>
          </Card>
        )}
        {soil.issues.length > 0 && (
          <Card>
            <CardBody>
              <List title="Observations" items={soil.issues} tone="neutral" />
            </CardBody>
          </Card>
        )}
        {soil.caveat && <Callout kind="caveat" title="Method note">{soil.caveat}</Callout>}
      </div>
    </div>
  );
}

function List({ title, items, tone }: { title: string; items: string[]; tone: 'clay' | 'saffron' | 'leaf' | 'neutral' }) {
  return (
    <div>
      <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted">{title}</h4>
      <ul className="space-y-1.5 text-sm">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <Badge tone={tone} className="mt-0.5 h-5 w-5 shrink-0 justify-center p-0" aria-hidden>
              •
            </Badge>
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
