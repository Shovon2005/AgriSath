import React from 'react';
import { ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface PredictActionBarProps {
  isLoading: boolean;
}

export function PredictActionBar({ isLoading }: PredictActionBarProps) {
  return (
    <div className="surface-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border-emerald-200/80 bg-gradient-to-r from-white to-emerald-50/40">
      <div className="max-w-xl space-y-1">
        <div className="flex items-center gap-2 text-agri-800 font-extrabold text-sm">
          <ShieldCheck className="w-4 h-4 text-agri-600 shrink-0" />
          <span>6-Stage AI Inference &amp; Dual XAI (SHAP + LIME)</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Validates 22 farm parameters, runs Soil, Crop, Irrigation, and Fertilizer ML modules,
          computes SHAP &amp; LIME explanations, and flags inter-module conflicts.
        </p>
      </div>

      <Button
        type="submit"
        size="lg"
        variant="primary"
        isLoading={isLoading}
        leftIcon={<Sparkles className="w-4 h-4" />}
        rightIcon={<ArrowRight className="w-4 h-4" />}
        className="w-full sm:w-auto font-extrabold"
      >
        Run 6-Stage AI Analysis
      </Button>
    </div>
  );
}
