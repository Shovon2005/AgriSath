'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export function XaiEvaluationPanel({ xai }: { xai: Record<string, any> }) {
  const entries = Object.entries(xai || {});
  if (!entries.length) return null;

  return (
    <Card className="space-y-4">
      <CardHeader
        icon={<Layers className="w-5 h-5" />}
        iconBgClass="bg-emerald-100 text-emerald-800"
        title="Stage 5: XAI Perturbation Stability &amp; Local Fidelity"
        subtitle="Measured across repeated runs and 2% Gaussian numeric perturbations (Paper Section V.D)"
      />
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px]">
              <th className="py-3 px-3.5">Module</th>
              <th className="py-3 px-3.5">SHAP Explainer</th>
              <th className="py-3 px-3.5">Bg Samples</th>
              <th className="py-3 px-3.5">SHAP Top-k Jaccard</th>
              <th className="py-3 px-3.5">SHAP Rank Corr</th>
              <th className="py-3 px-3.5">LIME Fidelity (R²)</th>
              <th className="py-3 px-3.5">LIME Jaccard</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-xs">
            {entries.map(([modKey, xData]) => {
              const sStable = xData.shap_stability?.is_stable;
              return (
                <tr key={modKey} className="hover:bg-slate-50/70">
                  <td className="py-3 px-3.5 font-sans font-bold capitalize text-slate-900">
                    {modKey}
                  </td>
                  <td className="py-3 px-3.5 text-slate-700">{xData.shap_explainer_type}</td>
                  <td className="py-3 px-3.5 text-slate-700">{xData.shap_background_samples}</td>
                  <td className="py-3 px-3.5">
                    <Badge variant={sStable ? 'optimal' : 'warning'}>
                      {xData.shap_stability?.top_k_jaccard ?? '—'}
                    </Badge>
                  </td>
                  <td className="py-3 px-3.5 text-slate-800">
                    {xData.shap_stability?.rank_correlation ?? '—'}
                  </td>
                  <td className="py-3 px-3.5 text-slate-800">
                    {xData.lime_local_fidelity_r2 ?? '—'}
                  </td>
                  <td className="py-3 px-3.5 text-slate-800">
                    {xData.lime_stability?.top_k_jaccard ?? '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
