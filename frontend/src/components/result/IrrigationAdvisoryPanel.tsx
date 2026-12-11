'use client';

import React from 'react';
import { Droplets, CloudRain } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CaveatCallout } from '@/components/ui/CaveatCallout';
import { IrrigationResult } from '@/types/api';

export function IrrigationAdvisoryPanel({ irrigation }: { irrigation: IrrigationResult }) {
  const ml = irrigation.ml_prediction;
  const prioVariant =
    irrigation.priority === 'High' ? 'low' : irrigation.priority === 'Medium' ? 'medium' : 'high';

  return (
    <Card className="space-y-5">
      <CardHeader
        icon={<Droplets className="w-5 h-5" />}
        iconBgClass="bg-sky-100 text-sky-800"
        title="Stage 4b: Smart Irrigation Decision Support"
        subtitle={`Next Window: ${irrigation.next_irrigation_time} • Water Demand: ${irrigation.crop_water_demand || 'Medium'}`}
        badge={
          <Badge variant={prioVariant} dot>
            {irrigation.priority} Priority
          </Badge>
        }
      />

      {irrigation.rainfall_suppressed && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-xs text-sky-900 flex items-start gap-2.5">
          <CloudRain className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
          <div>
            <strong>Rainfall Suppression Active:</strong>{' '}
            {irrigation.expected_rainfall_24h} mm expected within 24–48h. Hold scheduled irrigation.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="surface-muted p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase text-slate-500">Daily Crop ETc</div>
          <div className="text-xl font-extrabold font-mono text-slate-900">
            {irrigation.daily_water_requirement_mm} mm/day
          </div>
          <div className="text-xs text-slate-500">Kc = {irrigation.crop_coefficient_kc ?? '—'}</div>
        </div>

        <div className="surface-muted p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase text-slate-500">Contextual Volume</div>
          <div className="text-xl font-extrabold font-mono text-sky-800">
            {irrigation.water_quantity_litres.toLocaleString()} L
          </div>
          <div className="text-xs text-slate-500">{irrigation.water_quantity_m3} m³ for {irrigation.farm_area_ha || 1} ha</div>
        </div>

        <div className="surface-muted p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase text-slate-500">Static-Dataset ML Need</div>
          {ml?.available ? (
            <>
              <div className="text-xl font-extrabold text-slate-900">{ml.predicted_need}</div>
              <div className="text-xs text-slate-500 font-mono">
                {ml.model_name} ({ml.confidence !== null ? `${(ml.confidence * 100).toFixed(1)}%` : '—'})
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-500">Heuristic mode</div>
          )}
        </div>
      </div>

      {irrigation.recommended_actions?.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-1.5 text-xs">
          <div className="font-bold text-slate-800">Irrigation Guidelines</div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700">
            {irrigation.recommended_actions.map((act, idx) => (
              <li key={idx}>{act}</li>
            ))}
          </ul>
        </div>
      )}

      {irrigation.caveat && <CaveatCallout title="Irrigation Scope" text={irrigation.caveat} />}
    </Card>
  );
}
