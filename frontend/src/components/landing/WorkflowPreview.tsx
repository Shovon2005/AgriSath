'use client';

import React from 'react';
import Link from 'next/link';

const STAGES = [
  { step: '01', name: 'Data Collection', detail: '22 soil, weather, and farm inputs' },
  { step: '02', name: 'Preprocessing', detail: 'Schema checks & leakage-free split' },
  { step: '03', name: 'Soil Assessment', detail: 'NPK, pH, OM & moisture status' },
  { step: '04', name: 'ML Predictions', detail: 'Crop, irrigation & fertilizer models' },
  { step: '05', name: 'Explainability', detail: 'SHAP + LIME local attributions' },
  { step: '06', name: 'Decision Support', detail: 'Conflict flags & PDF/UI report' },
];

export function WorkflowPreview() {
  return (
    <section className="surface-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-200/70">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-neutral-900">
            Six-Stage Processing Pipeline
          </h2>
          <p className="text-xs text-neutral-500">
            End-to-end execution flow from field validation to explainable decision support
          </p>
        </div>
        <Link
          href="/methodology"
          className="text-xs font-semibold text-agri-700 hover:text-agri-900"
        >
          Read Methodology &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {STAGES.map((st) => (
          <div key={st.step} className="surface-muted p-3 space-y-1 border-t-2 border-t-agri-700">
            <div className="text-[10px] font-mono font-semibold text-neutral-500">
              STEP {st.step}
            </div>
            <div className="text-xs font-bold text-neutral-900">{st.name}</div>
            <div className="text-[11px] text-neutral-600 leading-snug">{st.detail}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
