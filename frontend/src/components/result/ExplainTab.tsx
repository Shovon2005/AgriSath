import { Callout, Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import type { PredictionResult } from '@/types/api';
import { LimeChart } from './LimeChart';
import { ShapWaterfall } from './ShapWaterfall';

/** Fraction of SHAP top features that LIME also ranks in its top set. */
function agreement(p: PredictionResult): { shared: string[]; pct: number } | null {
  if (!p.important_features?.length || !p.lime_explanation?.contributions?.length) return null;
  const shap = new Set(p.important_features.map((f) => f.raw_name ?? f.feature));
  const shared = p.lime_explanation.contributions.filter((c) => shap.has(c.raw_name)).map((c) => c.feature);
  return { shared, pct: Math.round((shared.length / Math.min(shap.size, p.lime_explanation.contributions.length)) * 100) };
}

export function ExplainTab({ prediction: p }: { prediction: PredictionResult }) {
  const ag = agreement(p);
  return (
    <div className="space-y-6">
      {p.explanation_narrative && <p className="prose-note text-base">{p.explanation_narrative}</p>}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>SHAP · exact attributions</CardTitle>
              <CardDescription>How each input moved the recommended crop’s probability.</CardDescription>
            </div>
          </CardHeader>
          <CardBody>{p.waterfall ? <ShapWaterfall w={p.waterfall} /> : <p className="text-sm text-muted">SHAP waterfall unavailable.</p>}</CardBody>
        </Card>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>LIME · local surrogate</CardTitle>
              <CardDescription>An independent check on the same prediction.</CardDescription>
            </div>
          </CardHeader>
          <CardBody>{p.lime_explanation ? <LimeChart lime={p.lime_explanation} /> : <p className="text-sm text-muted">LIME explanation unavailable.</p>}</CardBody>
        </Card>
      </div>

      {ag && (
        <Callout kind={ag.pct >= 50 ? 'info' : 'warning'} title={`SHAP and LIME agree on ${ag.pct}% of their top features`}>
          {ag.shared.length > 0 ? `Shared drivers: ${ag.shared.join(', ')}.` : 'They highlight different features — treat the explanation as indicative, not definitive.'}
        </Callout>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Top drivers in words</CardTitle>
        </CardHeader>
        <CardBody>
          <ul className="space-y-2 text-sm">
            {p.important_features.map((f) => (
              <li key={f.raw_name ?? f.feature} className="flex items-baseline justify-between gap-4 border-b border-line pb-2 last:border-0">
                <span>{f.narrative ?? f.feature}</span>
                <span className="tabular shrink-0 font-mono text-xs text-muted">{f.impact_percentage?.toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
      {p.xai_caveats?.map((c) => (
        <Callout key={c} kind="caveat">
          {c}
        </Callout>
      ))}
    </div>
  );
}
