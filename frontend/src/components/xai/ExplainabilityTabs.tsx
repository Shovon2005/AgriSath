'use client';

import React, { useState } from 'react';
import { PredictionResult } from '@/types/api';
import { ShapWaterfallChart } from '@/components/xai/ShapWaterfallChart';
import { LimeExplanationChart } from '@/components/xai/LimeExplanationChart';
import { CaveatCallout } from '@/components/ui/CaveatCallout';
import { cn } from '@/lib/utils';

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
    <div className="surface-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-neutral-900">
            Feature Explanations (SHAP &amp; LIME)
          </h3>
          <p className="text-xs text-neutral-500">
            Compare additive Shapley attributions with local linear surrogate weights
          </p>
        </div>
        <div className="inline-flex border border-neutral-200 rounded-lg p-0.5 bg-neutral-50">
          <button
            type="button"
            onClick={() => setActiveTab('shap')}
            className={cn(
              'px-3 py-1 text-xs font-medium rounded-md transition-colors',
              activeTab === 'shap'
                ? 'bg-white text-neutral-900 shadow-xs font-semibold'
                : 'text-neutral-600 hover:text-neutral-900'
            )}
          >
            SHAP
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lime')}
            className={cn(
              'px-3 py-1 text-xs font-medium rounded-md transition-colors',
              activeTab === 'lime'
                ? 'bg-white text-neutral-900 shadow-xs font-semibold'
                : 'text-neutral-600 hover:text-neutral-900'
            )}
          >
            LIME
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

      <CaveatCallout
        title="Explanation Caveats"
        text={caveats.join(' ')}
      />
    </div>
  );
}
