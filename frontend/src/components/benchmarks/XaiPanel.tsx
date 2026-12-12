import { Badge, Card, CardBody, CardHeader, CardTitle } from '@/components/ui';
import { MODULE_META, type ModuleKey } from '@/lib/experiments';
import { formatNumber } from '@/lib/format';
import type { ExperimentsSummaryResponse } from '@/types/api';

interface Stab {
  top_k_jaccard: number;
  rank_correlation: number;
  is_stable: boolean;
  n_perturbations: number;
  noise_scale: number;
}

export function XaiPanel({ xai }: { xai: ExperimentsSummaryResponse['experiments']['xai_evaluation'] }) {
  const keys = Object.keys(MODULE_META) as ModuleKey[];
  return (
    <div className="space-y-6">
      <p className="prose-note text-base">Each explanation is perturbed with small Gaussian noise; <strong className="text-ink">Jaccard</strong> measures how much of the top-feature set survives and <strong className="text-ink">rank correlation</strong> how much of the ordering survives. LIME also reports the R² of its local surrogate.</p>
      <div className="grid gap-5 md:grid-cols-2">
        {keys.map((k) => {
          const x = xai?.[k] as { shap_stability: Stab; lime_stability: Stab; lime_local_fidelity_r2: number; shap_explainer_type: string } | undefined;
          if (!x) return null;
          return (
            <Card key={k}>
              <CardHeader>
                <CardTitle>{MODULE_META[k].title}</CardTitle>
                <Badge>{x.shap_explainer_type}</Badge>
              </CardHeader>
              <CardBody className="space-y-4">
                {(['shap_stability', 'lime_stability'] as const).map((s) => {
                  const v = x[s];
                  return (
                    <div key={s} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{s === 'shap_stability' ? 'SHAP' : 'LIME'} stability</span>
                        <Badge tone={v.is_stable ? 'leaf' : 'saffron'}>{v.is_stable ? 'stable' : 'unstable'}</Badge>
                      </div>
                      <Meter label="Top-k Jaccard" value={v.top_k_jaccard} />
                      <Meter label="Rank correlation" value={Math.max(0, v.rank_correlation)} raw={v.rank_correlation} />
                    </div>
                  );
                })}
                <p className="border-t border-line pt-3 text-xs text-muted">
                  LIME local fidelity R²: <strong className="text-ink">{formatNumber(x.lime_local_fidelity_r2, 2)}</strong>
                </p>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Meter({ label, value, raw }: { label: string; value: number; raw?: number }) {
  return (
    <div className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-xs">
      <span className="text-muted">{label}</span>
      <span className="h-2 overflow-hidden rounded-full bg-sunken"><span className="block h-full rounded-full bg-leaf" style={{ width: `${value * 100}%` }} /></span>
      <span className="tabular text-right font-mono">{formatNumber(raw ?? value, 2)}</span>
    </div>
  );
}
