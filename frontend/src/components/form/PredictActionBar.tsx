import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface PredictActionBarProps {
  isLoading: boolean;
}

export function PredictActionBar({ isLoading }: PredictActionBarProps) {
  return (
    <div className="surface-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="max-w-lg space-y-0.5">
        <div className="text-sm font-semibold text-neutral-900">
          Run Soil, Crop, Irrigation &amp; Fertilizer Analysis
        </div>
        <p className="text-xs text-neutral-500">
          Validates 22 inputs and computes SHAP + LIME feature attributions and conflict checks.
        </p>
      </div>

      <Button
        type="submit"
        size="lg"
        variant="primary"
        isLoading={isLoading}
        rightIcon={<ArrowRight className="w-4 h-4" />}
        className="w-full sm:w-auto"
      >
        Run Analysis
      </Button>
    </div>
  );
}
