'use client';

import React from 'react';
import { FlaskConical, Leaf } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CaveatCallout } from '@/components/ui/CaveatCallout';
import { FertilizerResult } from '@/types/api';

export function FertilizerAdvisoryPanel({ fertilizer }: { fertilizer: FertilizerResult }) {
  const ml = fertilizer.ml_prediction;
  const cf = fertilizer.commercial_fertilizers;
  const tot = fertilizer.total_farm_requirements;
  const org = fertilizer.organic_alternatives;

  return (
    <Card className="space-y-5">
      <CardHeader
        icon={<FlaskConical className="w-5 h-5" />}
        iconBgClass="bg-emerald-100 text-emerald-800"
        title="Stage 4c: Fertilizer &amp; Nutrient Amendment Guidance"
        subtitle={`NPK Deficits — N: ${fertilizer.deficits?.N ?? 0} | P: ${fertilizer.deficits?.P ?? 0} | K: ${fertilizer.deficits?.K ?? 0} kg/ha`}
        badge={
          ml?.available ? (
            <Badge variant="info">
              ML Intensity: {ml.intensity_category} ({ml.predicted_usage} kg/ha)
            </Badge>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Urea (46% N)', val: cf.urea_kg_ha, bags: tot?.urea_bags_50kg },
          { label: 'DAP (18-46-0)', val: cf.dap_kg_ha, bags: tot?.dap_bags_50kg },
          { label: 'SSP (16% P)', val: cf.ssp_kg_ha ?? 0, bags: tot?.ssp_bags_50kg },
          { label: 'MOP (60% K)', val: cf.mop_kg_ha, bags: tot?.mop_bags_50kg },
        ].map((item) => (
          <div key={item.label} className="surface-muted p-3.5 space-y-1">
            <div className="text-[11px] font-bold text-slate-500">{item.label}</div>
            <div className="text-lg font-extrabold font-mono text-slate-900">{item.val} kg/ha</div>
            {item.bags !== undefined && (
              <div className="text-[11px] text-slate-500 font-mono">~{item.bags} bags (50kg)</div>
            )}
          </div>
        ))}
      </div>

      {fertilizer.application_schedule && fertilizer.application_schedule.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-1.5 text-xs">
          <div className="font-bold text-slate-800">Split Application Schedule</div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700">
            {fertilizer.application_schedule.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ul>
        </div>
      )}

      {org && (
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 space-y-1.5 text-xs">
          <div className="font-bold text-emerald-900 flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-emerald-700" />
            <span>Organic &amp; Biofertilizer Alternatives</span>
          </div>
          <p className="text-emerald-800">
            FYM Compost: <strong>{org.compost_fym_tonnes} t/ha</strong> &bull; Vermicompost:{' '}
            <strong>{org.vermicompost_tonnes} t/ha</strong> &bull; Neem Cake:{' '}
            <strong>{org.neem_cake_kg} kg/ha</strong>
          </p>
          <p className="text-emerald-700">{org.biofertilizer}</p>
        </div>
      )}

      {fertilizer.caveat && <CaveatCallout title="Fertilizer Calibration Scope" text={fertilizer.caveat} />}
    </Card>
  );
}
