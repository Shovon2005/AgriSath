'use client';

import React from 'react';
import { Mountain } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { CaveatCallout } from '@/components/ui/CaveatCallout';
import { SoilHealthResult } from '@/types/api';

export function SoilAssessmentPanel({ soil }: { soil: SoilHealthResult }) {
  const ml = soil.ml_assessment;
  const fertilityVariant =
    soil.fertility_class === 'High' ? 'high' : soil.fertility_class === 'Medium' ? 'medium' : 'low';

  return (
    <Card className="space-y-5">
      <CardHeader
        icon={<Mountain className="w-5 h-5" />}
        iconBgClass="bg-amber-100 text-amber-800"
        title="Stage 3: Soil Assessment &amp; Nutrient Status"
        subtitle={`Texture: ${soil.soil_texture} • pH ${soil.ph} • EC ${soil.electrical_conductivity} dS/m • OC ${soil.organic_carbon}%`}
        badge={
          <Badge variant={fertilityVariant} dot>
            {soil.fertility_class} Fertility ({soil.score}/100)
          </Badge>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="surface-muted p-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Composite Indicator Score
          </div>
          <div className="text-2xl font-extrabold font-mono text-slate-900">{soil.score} / 100</div>
          <ProgressBar
            value={soil.score}
            variant={soil.score >= 75 ? 'green' : soil.score >= 50 ? 'amber' : 'red'}
          />
          <div className="text-xs text-slate-600">{soil.status}</div>
        </div>

        <div className="surface-muted p-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            ML Soil Classifier Prediction
          </div>
          {ml?.available ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xl font-extrabold text-agri-800">{ml.predicted_class}</span>
                {ml.confidence !== null && (
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {(ml.confidence * 100).toFixed(1)}% conf
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 font-mono">Model: {ml.model_name}</div>
            </>
          ) : (
            <div className="text-xs text-slate-500">Rule-based indicator summary active.</div>
          )}
        </div>
      </div>

      {soil.nutrients_analysis && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {Object.entries(soil.nutrients_analysis).map(([key, item]) =>
            item ? (
              <div key={key} className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  {key.replace('_', ' ')}
                </div>
                <div className="text-sm font-extrabold font-mono text-slate-900 mt-0.5">
                  {item.value} <span className="text-[10px] font-normal text-slate-500">{item.unit}</span>
                </div>
                <div className="text-[11px] font-bold text-agri-700 mt-0.5">{item.status}</div>
              </div>
            ) : null
          )}
        </div>
      )}

      {(soil.issues?.length > 0 || soil.corrective_actions?.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {soil.issues?.length > 0 && (
            <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-3.5 space-y-1.5">
              <div className="font-bold text-rose-900">Detected Soil Constraints</div>
              <ul className="list-disc pl-4 space-y-1 text-rose-800">
                {soil.issues.map((issue, idx) => (
                  <li key={idx}>{issue}</li>
                ))}
              </ul>
            </div>
          )}
          {soil.corrective_actions?.length > 0 && (
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 space-y-1.5">
              <div className="font-bold text-emerald-900">Recommended Amendments</div>
              <ul className="list-disc pl-4 space-y-1 text-emerald-800">
                {soil.corrective_actions.map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {soil.caveat && <CaveatCallout title="Soil Module Scope" text={soil.caveat} />}
    </Card>
  );
}
