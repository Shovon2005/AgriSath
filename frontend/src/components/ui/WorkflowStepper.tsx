'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { WorkflowStage } from '@/types/api';

interface WorkflowStepperProps {
  stages?: WorkflowStage[];
}

export function WorkflowStepper({ stages = [] }: WorkflowStepperProps) {
  if (!stages.length) return null;

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
      <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
        Six-Stage Explainable AI Decision-Support Workflow
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {stages.map((stage) => (
          <div
            key={stage.stage_number}
            className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-2.5 flex items-start gap-2"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-stone-900">
                {stage.stage_number}. {stage.stage_name}
              </div>
              <div className="text-[11px] text-stone-600 leading-snug">{stage.summary}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
