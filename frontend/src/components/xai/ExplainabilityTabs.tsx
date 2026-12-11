'use client';

import React, { useState } from 'react';
import { Info, Layers } from 'lucide-react';
import { PredictionResult } from '@/types/api';
import { ShapWaterfallChart } from '@/components/xai/ShapWaterfallChart';
import { LimeExplanationChart } from '@/components/xai/LimeExplanationChart';

interface ExplainabilityTabsProps {
  prediction: PredictionResult;
}

export function ExplainabilityTabs({ prediction }: ExplainabilityTabsProps) {
  const [activeTab, setActiveTab] = useState<'shap' | 'lime'>('shap');

  const caveats = prediction.xai_caveats?.length
    ? prediction.xai_caveats
    : [
        'SHAP and LIME explain model behavior on the learned feature space; they do not prove causal relationships.',
        'Explanations do not guarantee agronomic correctness without field validation.',
      ];

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-emerald-700" />
          <h3 className="text-base font-bold text-stone-900">
            Stage 5: Explainable AI (SHAP & LIME)
          </h3>
        </div>
        <div className="inline-flex rounded-lg bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('shap')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'shap'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            SHAP Attribution
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lime')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              activeTab === 'lime'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            LIME Local Surrogate
          </button>
        </div>
      </div>

      {activeTab === 'shap' ? (
        <ShapWaterfallChart
          waterfall={prediction.waterfall}
          cropName={prediction.recommended_crop}
          importantFeatures={prediction.important_features}
          explanationNarrative={prediction.explanation_narrative}
        />
      ) : (
        <LimeExplanationChart lime={prediction.lime_explanation} />
      )}

      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 space-y-1">
        <div className="flex items-center gap-1.5 font-semibold">
          <Info className="h-3.5 w-3.5 text-amber-700" />
          <span>Explainability Methodological Caveats</span>
        </div>
        <ul className="list-disc pl-5 space-y-0.5 text-amber-800">
          {caveats.map((c, idx) => (
            <li key={idx}>{c}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
