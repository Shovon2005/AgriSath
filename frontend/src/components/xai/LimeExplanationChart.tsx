'use client';

import React from 'react';
import { LimeExplanation } from '@/types/api';

interface LimeExplanationChartProps {
  lime: LimeExplanation | null | undefined;
}

export function LimeExplanationChart({ lime }: LimeExplanationChartProps) {
  if (!lime || !lime.contributions?.length) {
    return (
      <div className="surface-muted p-4 text-xs text-neutral-600">
        LIME local surrogate explanation is not available for this prediction.
      </div>
    );
  }

  const maxAbs = Math.max(
    ...lime.contributions.map((c) => Math.abs(c.contribution)),
    0.001
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 surface-muted px-3 py-2 text-xs text-neutral-700 font-mono">
        <span>Target: {lime.target_label}</span>
        <span>
          Local R²: <strong className="text-agri-800">{lime.local_fidelity_r2.toFixed(3)}</strong>
        </span>
        <span>
          Intercept: {lime.intercept.toFixed(3)} · Pred: {lime.local_prediction.toFixed(3)}
        </span>
      </div>

      <div className="space-y-2.5">
        {lime.contributions.map((item, idx) => {
          const widthPct = Math.min(100, Math.round((Math.abs(item.contribution) / maxAbs) * 100));
          const isPositive = item.direction === 'positive';
          return (
            <div key={`${item.raw_name}-${idx}`} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-800 truncate max-w-[70%]" title={item.rule || item.feature}>
                  {item.rule || item.feature}
                </span>
                <span className={`font-mono tabular-nums font-semibold ${isPositive ? 'text-agri-800' : 'text-rose-700'}`}>
                  {item.contribution >= 0 ? '+' : ''}
                  {item.contribution.toFixed(4)} ({item.impact_percentage}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-sm bg-neutral-100 overflow-hidden">
                <div
                  className={`h-full rounded-sm ${isPositive ? 'bg-agri-700' : 'bg-rose-600'}`}
                  style={{ width: `${Math.max(4, widthPct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
