'use client';

import React from 'react';
import { LimeExplanation } from '@/types/api';

interface LimeExplanationChartProps {
  lime: LimeExplanation | null | undefined;
}

export function LimeExplanationChart({ lime }: LimeExplanationChartProps) {
  if (!lime || !lime.contributions?.length) {
    return (
      <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-600">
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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-700 border border-stone-200">
        <span>
          <strong>Target:</strong> {lime.target_label}
        </span>
        <span>
          <strong>Local Fidelity (R²):</strong>{' '}
          <span className="font-semibold text-emerald-700">
            {lime.local_fidelity_r2.toFixed(3)}
          </span>
        </span>
        <span>
          <strong>Intercept:</strong> {lime.intercept.toFixed(3)} |{' '}
          <strong>Local Pred:</strong> {lime.local_prediction.toFixed(3)}
        </span>
      </div>

      <div className="space-y-2.5">
        {lime.contributions.map((item, idx) => {
          const widthPct = Math.min(100, Math.round((Math.abs(item.contribution) / maxAbs) * 100));
          const isPositive = item.direction === 'positive';
          return (
            <div key={`${item.raw_name}-${idx}`} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-stone-800 truncate max-w-[72%]" title={item.rule || item.feature}>
                  {item.rule || item.feature}
                </span>
                <span className={`font-mono font-semibold ${isPositive ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {item.contribution >= 0 ? '+' : ''}
                  {item.contribution.toFixed(4)} ({item.impact_percentage}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-stone-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${isPositive ? 'bg-emerald-600' : 'bg-rose-600'}`}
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
