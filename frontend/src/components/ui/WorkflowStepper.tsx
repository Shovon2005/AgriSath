'use client';

import React from 'react';
import { WorkflowStage } from '@/types/api';

interface WorkflowStepperProps {
  stages?: WorkflowStage[];
}

export function WorkflowStepper({ stages = [] }: WorkflowStepperProps) {
  if (!stages.length) return null;

  return (
    <div className="surface-card p-4 space-y-2.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
        Execution Pipeline (6 Stages)
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2">
        {stages.map((stage) => (
          <div
            key={stage.stage_number}
            className="surface-muted p-2.5 space-y-0.5"
          >
            <div className="text-[11px] font-semibold text-neutral-900 flex items-center gap-1.5">
              <span className="font-mono text-[10px] px-1.5 py-0.2 bg-agri-700 text-white rounded">
                {stage.stage_number}
              </span>
              <span className="truncate">{stage.stage_name}</span>
            </div>
            <div className="text-[11px] text-neutral-500 leading-snug line-clamp-2">
              {stage.summary}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
