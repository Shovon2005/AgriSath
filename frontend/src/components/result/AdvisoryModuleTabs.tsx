'use client';

import React, { useState } from 'react';
import { Mountain, Droplets, FlaskConical, AlertTriangle, LayoutGrid } from 'lucide-react';
import { AdvisoryResult } from '@/types/api';
import { SoilAssessmentPanel } from '@/components/result/SoilAssessmentPanel';
import { IrrigationAdvisoryPanel } from '@/components/result/IrrigationAdvisoryPanel';
import { FertilizerAdvisoryPanel } from '@/components/result/FertilizerAdvisoryPanel';
import { RiskDiagnosticsPanel } from '@/components/result/RiskDiagnosticsPanel';
import { cn } from '@/lib/utils';

type TabKey = 'all' | 'soil' | 'irrigation' | 'fertilizer' | 'risks';

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'all', label: 'All Modules', icon: LayoutGrid },
  { key: 'soil', label: 'Soil Assessment', icon: Mountain },
  { key: 'irrigation', label: 'Smart Irrigation', icon: Droplets },
  { key: 'fertilizer', label: 'Fertilizer', icon: FlaskConical },
  { key: 'risks', label: 'Risk Matrix', icon: AlertTriangle },
];

export function AdvisoryModuleTabs({ advisory }: { advisory: AdvisoryResult }) {
  const [active, setActive] = useState<TabKey>('all');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200/85 p-1.5 rounded-2xl shadow-xs">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = active === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActive(t.key)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition',
                isActive
                  ? 'bg-agri-700 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-6">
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
