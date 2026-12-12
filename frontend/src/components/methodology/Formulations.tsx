import { Card, CardBody } from '@/components/ui';

interface Formula {
  name: string;
  expr: React.ReactNode;
  note: string;
}

const FORMULAS: Formula[] = [
  { name: 'Reference evapotranspiration (simplified)', expr: <>ET<sub>0</sub> = clamp(0.16·(T + 4)·(1 − RH/160) + 0.12·u, 1.5, 8.5)</>, note: 'A compact temperature, humidity and wind approximation in mm/day. It is not full FAO-56 Penman–Monteith (no radiation or elevation terms).' },
  { name: 'Crop water demand', expr: <>ET<sub>c</sub> = K<sub>c</sub> · ET<sub>0</sub>, V = ET<sub>c</sub> · A · 10 000</>, note: 'Kc is scaled from the crop’s mid-season value by growth stage; V is litres per day over area A in hectares.' },
  { name: 'Nutrient deficit', expr: <>Δ<sub>x</sub> = max(0, target<sub>x</sub> − soil<sub>x</sub>), x ∈ {'{N, P, K}'}</>, note: 'Targets come from the crop profile; soil values are the lab readings you entered.' },
  { name: 'Fertilizer dose', expr: <>kg/ha = Δ<sub>x</sub> / f<sub>product</sub></>, note: 'f is the nutrient fraction: urea N 0.46, DAP N 0.18 and P 0.46, MOP K 0.60 (configurable in the data files).' },
  { name: 'Organic matter from carbon', expr: <>OM = 1.724 · OC</>, note: 'The van Bemmelen factor; used to keep the two fields consistent in the Studio.' },
  { name: 'SHAP additivity', expr: <>f(x) = φ<sub>0</sub> + Σ<sub>i</sub> φ<sub>i</sub></>, note: 'Tree SHAP attributes the predicted probability to each feature relative to the base rate φ₀.' },
  { name: 'Explanation stability', expr: <>J = |T<sub>k</sub>(x) ∩ T<sub>k</sub>(x′)| / |T<sub>k</sub>(x) ∪ T<sub>k</sub>(x′)|</>, note: 'Jaccard overlap of the top-k features before and after a 2% input perturbation, plus Spearman rank correlation.' },
];

export function Formulations() {
  return (
    <dl className="grid gap-4 md:grid-cols-2">
      {FORMULAS.map((f) => (
        <Card key={f.name}>
          <CardBody className="space-y-3">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-leaf">{f.name}</dt>
            <dd className="space-y-2">
              <p className="overflow-x-auto rounded-control bg-sunken px-3 py-2.5 font-display text-[17px] italic">{f.expr}</p>
              <p className="text-sm text-muted">{f.note}</p>
            </dd>
          </CardBody>
        </Card>
      ))}
    </dl>
  );
}
