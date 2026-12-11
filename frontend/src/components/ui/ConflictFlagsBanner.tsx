'use client';

import React from 'react';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { ConflictFlag } from '@/types/api';

interface ConflictFlagsBannerProps {
  conflicts?: ConflictFlag[];
  limitations?: string[];
}

export function ConflictFlagsBanner({ conflicts = [], limitations = [] }: ConflictFlagsBannerProps) {
  if (!conflicts.length && !limitations.length) {
    return null;
  }

  return (
    <div className="space-y-3">
      {conflicts.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <AlertTriangle className="h-4 w-4 text-amber-700" />
            <span>Inter-Module Conflict & Uncertainty Flags ({conflicts.length})</span>
          </div>
          <div className="space-y-2">
            {conflicts.map((flag, idx) => (
              <div
                key={`${flag.code}-${idx}`}
                className="rounded-xl bg-white/90 border border-amber-200 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-amber-900 flex items-center gap-1.5">
                    {flag.severity === 'critical' ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-600" />
                    ) : (
                      <Info className="h-3.5 w-3.5 text-amber-600" />
                    )}
                    {flag.code}
                  </span>
                  <span className="uppercase tracking-wide text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    {flag.modules.join(' + ')}
                  </span>
                </div>
                <p className="text-stone-800">{flag.message}</p>
                <p className="text-stone-600 italic">Action: {flag.resolution_note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {limitations.length > 0 && (
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-700 space-y-1">
          <div className="font-semibold text-stone-800">Scope & Dataset Limitations</div>
          <ul className="list-disc pl-5 space-y-0.5">
            {limitations.map((lim, idx) => (
              <li key={idx}>{lim}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
