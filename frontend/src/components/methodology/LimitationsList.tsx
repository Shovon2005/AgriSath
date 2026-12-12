import { Card, CardBody } from '@/components/ui';

const ITEMS = [
  { t: 'Static, near-synthetic training data', b: 'The crop dataset has equal samples per class and clean class boundaries. Near-perfect cross-validated accuracy demonstrates separability, not field accuracy. Validate on regional trial data before relying on it.' },
  { t: 'Irrigation ML is near chance', b: 'The irrigation-need label is derived from static columns with no time-series signal, and the best model scores close to the naive baseline (see Benchmarks). The plan is therefore driven by the rule engine (ET₀, Kc, forecast rain), which is flagged whenever the two disagree.' },
  { t: 'Fertilizer regressor explains no variance', b: 'Held-out R² is close to zero (see Benchmarks). Doses are computed from nutrient deficits against crop targets and product nutrient fractions, not predicted by the model.' },
  { t: 'Simplified evapotranspiration', b: 'ET₀ uses a compact approximation, not FAO-56 Penman–Monteith. Treat daily litres as planning estimates; verify against local agrometeorological data.' },
  { t: 'Explanations are model-faithful, not causal', b: 'SHAP and LIME describe what the model used, not what causes yield. LIME fidelity and stability are reported so weak explanations are visible.' },
  { t: 'No economic, market or varietal context', b: 'Recommendations ignore prices, seed varieties, labour, pests beyond a pressure index, and local regulations.' },
  { t: 'Not a substitute for a soil lab or an extension officer', b: 'Use AgriSathi to structure a conversation with a qualified agronomist.' },
];

export function LimitationsList() {
  return (
    <ol className="grid gap-4 md:grid-cols-2">
      {ITEMS.map((i, n) => (
        <li key={i.t}>
          <Card className="h-full">
            <CardBody className="space-y-2">
              <p className="font-mono text-[11px] text-saffron">L{n + 1}</p>
              <h3 className="text-lg">{i.t}</h3>
              <p className="text-sm leading-relaxed text-muted">{i.b}</p>
            </CardBody>
          </Card>
        </li>
      ))}
    </ol>
  );
}
