'use client';

import React from 'react';
import { Card, CardHeader } from '@/components/ui/Card';

const STAGES = [
  {
    num: '01',
    title: 'Input Data Layer',
    desc: 'Soil NPK, pH, moisture, weather telemetry, and farm management context (22 features).',
  },
  {
    num: '02',
    title: 'Leakage-Free Preprocessing',
    desc: 'Schema & unit audit, duplicate/outlier reporting, and stratified split before fitting encoders/scalers.',
  },
  {
    num: '03',
    title: 'Soil Assessment Module',
    desc: 'Indicator-based soil status (Low/Moderate/Optimal) from NPK, pH, OM, and moisture.',
  },
  {
    num: '04',
    title: 'Connected ML Modules',
    desc: 'Crop Recommendation (22 classes), Smart Irrigation Need (static-data), and Fertilizer Usage + NPK Deficits.',
  },
  {
    num: '05',
    title: 'Explainability Layer',
    desc: 'SHAP (Tree/Linear/Permutation) + LIME local surrogate with perturbation stability & R² fidelity.',
  },
  {
    num: '06',
    title: 'Integrated Decision Support',
    desc: 'Coordinated recommendations, explicit inter-module conflict flags, caveats, and PDF/UI reporting.',
  },
];

export function ArchitectureDiagram() {
  return (
    <Card className="space-y-4">
      <CardHeader
        title="Six-Stage System Architecture"
        subtitle="Typed data contracts connect each analytical stage while surfacing module limitations"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {STAGES.map((st) => (
          <div
            key={st.num}
            className="surface-muted p-4 space-y-1.5 border-l-2 border-l-agri-700"
          >
            <div className="text-[11px] font-mono font-semibold text-agri-800">
              STAGE {st.num}
            </div>
            <div className="text-sm font-bold text-neutral-900">{st.title}</div>
            <p className="text-xs text-neutral-600 leading-relaxed">{st.desc}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
