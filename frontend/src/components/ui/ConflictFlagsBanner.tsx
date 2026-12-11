'use client';

import React from 'react';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { ConflictFlag } from '@/types/api';
import { cn } from '@/lib/utils';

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
        <div className="surface-card p-4 space-y-2.5 border-l-4 border-l-amber-500">
          <div className="flex items-center gap-2 text-neutral-900 font-semibold text-xs uppercase tracking-wider">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Inter-Module Conflict Flags ({conflicts.length})</span>
          </div>
          <div className="divide-y divide-neutral-200/70">
            {conflicts.map((flag, idx) => (
              <div
                key={`${flag.code}-${idx}`}
                className="py-2.5 first:pt-1 last:pb-0 text-xs space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-neutral-900 flex items-center gap-1.5">
                    {flag.severity === 'critical' ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-600" />
                    ) : (
                      <Info className="h-3.5 w-3.5 text-amber-600" />
                    )}
                    {flag.code}
                  </span>
                  <span
                    className={cn(
                      'text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border',
                      flag.severity === 'critical'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-neutral-100 text-neutral-700 border-neutral-200'
                    )}
                  >
                    {flag.modules.join(' / ')}
                  </span>
                </div>
                <p className="text-neutral-700">{flag.message}</p>
                <p className="text-neutral-500">Note: {flag.resolution_note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {limitations.length > 0 && (
        <div className="surface-muted px-4 py-3 text-xs text-neutral-600 space-y-1">
          <div className="font-semibold text-neutral-800">Dataset &amp; Methodological Limitations</div>
          <ul className="list-disc pl-4 space-y-0.5">
            {limitations.map((lim, idx) => (
              <li key={idx}>{lim}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
