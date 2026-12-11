'use client';

import React, { useEffect, useState } from 'react';
import { Sprout } from 'lucide-react';
import { PredictResponse } from '@/types/api';
import { api } from '@/lib/api';
import { loadLatestPrediction } from '@/lib/storage';
import { EmptyState } from '@/components/ui/EmptyState';
import { WorkflowStepper } from '@/components/ui/WorkflowStepper';
import { ConflictFlagsBanner } from '@/components/ui/ConflictFlagsBanner';
import { ResultHeroBanner } from '@/components/result/ResultHeroBanner';
import { TopCropsComparisonTable } from '@/components/result/TopCropsComparisonTable';
import { AdvisoryModuleTabs } from '@/components/result/AdvisoryModuleTabs';
import { ExplainabilityTabs } from '@/components/xai/ExplainabilityTabs';
import { WhatIfSimulator } from '@/components/xai/WhatIfSimulator';

export default function ResultPage() {
  const [data, setData] = useState<PredictResponse | null>(null);
  const [inputs, setInputs] = useState<Record<string, any>>({});
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  useEffect(() => {
    const { prediction, inputs: storedInputs } = loadLatestPrediction();
    if (prediction) setData(prediction);
    if (storedInputs) setInputs(storedInputs);
  }, []);

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const pdfPayload =
        Object.keys(inputs).length > 0
          ? inputs
          : data?.sanitized_inputs || data?.prediction?.input_data || {};
      await api.downloadReportPdf(
        pdfPayload,
        `agrisathi_advisory_${data?.prediction?.recommended_crop || 'crop'}.pdf`
      );
    } catch (err: any) {
      alert(`Download failed: ${err.message}`);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  if (!data || !data.prediction) {
    return (
      <div className="py-12">
        <EmptyState
          icon={<Sprout className="w-7 h-7" />}
          title="No Active Advisory Session"
          description="Run an analysis in the Decision Studio (or load a historical assessment) to inspect the 6-stage ML advisory, SHAP + LIME explanations, and conflict flags."
          actionLabel="Open Input Workbench"
          actionHref="/workbench"
        />
      </div>
    );
  }

  const { prediction, advisory, sanitized_inputs } = data;
  const whatIfBaseline =
    Object.keys(inputs).length > 0
      ? inputs
      : sanitized_inputs || prediction.input_data || {};

  return (
    <div className="space-y-6">
      <ResultHeroBanner
        prediction={prediction}
        location={sanitized_inputs?.location || inputs?.location}
        season={sanitized_inputs?.season || inputs?.season}
        isDownloadingPdf={isDownloadingPdf}
        onDownloadPdf={handleDownloadPdf}
      />

      <WorkflowStepper stages={advisory?.workflow_stages} />

      <ConflictFlagsBanner
        conflicts={advisory?.conflict_flags}
        limitations={advisory?.limitations}
      />

      <TopCropsComparisonTable
        comparison={advisory?.crop_comparison}
        topThreeFallback={prediction.top_three || prediction.probabilities?.slice(0, 3)}
      />

      {advisory && <AdvisoryModuleTabs advisory={advisory} />}

      <ExplainabilityTabs prediction={prediction} />

      <WhatIfSimulator
        baselineInputs={whatIfBaseline}
        currentCrop={prediction.recommended_crop}
      />
    </div>
  );
}
