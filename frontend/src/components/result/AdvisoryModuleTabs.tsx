'use client';

import React, { useState } from 'react';
import { AdvisoryResult } from '@/types/api';
import { SoilAssessmentPanel } from '@/components/result/SoilAssessmentPanel';
import { IrrigationAdvisoryPanel } from '@/components/result/IrrigationAdvisoryPanel';
import { FertilizerAdvisoryPanel } from '@/components/result/FertilizerAdvisoryPanel';
import { RiskDiagnosticsPanel } from '@/components/result/RiskDiagnosticsPanel';
import { cn } from '@/lib/utils';

type TabKey = 'all' | 'soil' | 'irrigation' | 'fertilizer' | 'risks';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: 'All Modules' },
  { key: 'soil', label: 'Soil Assessment' },
  { key: 'irrigation', label: 'Smart Irrigation' },
  { key: 'fertilizer', label: 'Fertilizer Plan' },
  { key: 'risks', label: 'Risk Matrix' },
];

export function AdvisoryModuleTabs({ advisory }: { advisory: AdvisoryResult }) {
  const [active, setActive] = useState<TabKey>('all');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1 border-b border-neutral-200">
        {TABS.map((t) => {
          const isActive = active === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActive(t.key)}
              className={cn(
                'px-3.5 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors',
                isActive
                  ? 'border-agri-700 text-neutral-950 font-semibold'
                  : 'border-transparent text-neutral-500 hover:text-neutral-900'
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-5">
        {(active === 'all' || active === 'soil') && advisory.soil && (
          <SoilAssessmentPanel soil={advisory.soil} />
        )}
        {(active === 'all' || active === 'irrigation') && advisory.irrigation && (
          <IrrigationAdvisoryPanel irrigation={advisory.irrigation} />
        )}
        {(active === 'all' || active === 'fertilizer') && advisory.fertilizer && (
          <FertilizerAdvisoryPanel fertilizer={advisory.fertilizer} />
        )}
        {(active === 'all' || active === 'risks') && advisory.risks && (
          <RiskDiagnosticsPanel risks={advisory.risks} />
        )}
      </div>
    </div>
  );
}
