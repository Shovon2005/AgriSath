'use client';

import React from 'react';
import { ShieldCheck, Database, Cpu } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface DatasetAuditPanelProps {
  preprocessing: Record<string, any>;
  environment: Record<string, any>;
  audit?: Record<string, any>;
}

export function DatasetAuditPanel({
  preprocessing,
  environment,
  audit,
}: DatasetAuditPanelProps) {
  const outliers = preprocessing.outlier_counts || {};
  const nonZeroOutliers = Object.entries(outliers).filter(([, count]) => Number(count) > 0);
  const nClasses = audit?.target_distributions?.crop?.n_classes ?? 22;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-extrabold text-slate-900 text-sm">
            <Database className="w-4 h-4 text-agri-600" />
            <span>Stage 1 &amp; 2: Dataset Audit &amp; Leakage-Free Split</span>
          </div>
          {preprocessing.leakage_free_verified && (
            <Badge variant="optimal" dot>
              Leakage-Free Verified
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="surface-muted p-3">
            <div className="text-[10px] font-bold uppercase text-slate-500">Records</div>
            <div className="text-lg font-extrabold font-mono text-slate-900">
              {preprocessing.total_records ?? 2200}
            </div>
          </div>
          <div className="surface-muted p-3">
            <div className="text-[10px] font-bold uppercase text-slate-500">Train / Test</div>
            <div className="text-sm font-extrabold font-mono text-slate-900">
              {preprocessing.train_records ?? 1760} / {preprocessing.test_records ?? 440}
            </div>
          </div>
          <div className="surface-muted p-3">
            <div className="text-[10px] font-bold uppercase text-slate-500">Missing / Dups</div>
            <div className="text-lg font-extrabold font-mono text-emerald-700">
              {preprocessing.missing_values_total ?? 0} / {preprocessing.duplicate_rows ?? 0}
            </div>
          </div>
          <div className="surface-muted p-3">
            <div className="text-[10px] font-bold uppercase text-slate-500">Crop Classes</div>
            <div className="text-lg font-extrabold font-mono text-slate-900">{nClasses}</div>
          </div>
        </div>

        {nonZeroOutliers.length > 0 && (
          <div className="text-xs space-y-1.5">
            <div className="font-bold text-slate-700">
              IQR Outliers Documented (Retained without silent mutation):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {nonZeroOutliers.map(([col, cnt]) => (
                <span
                  key={col}
                  className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-mono text-[11px] text-slate-700"
                >
                  {col}: {String(cnt)}
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2 font-extrabold text-slate-900 text-sm">
          <Cpu className="w-4 h-4 text-agri-600" />
          <span>Experimental Environment &amp; Reproducibility</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="surface-muted p-3">
            <div className="text-[10px] font-bold uppercase text-slate-500">Python &amp; Seed</div>
            <div className="font-mono font-bold text-slate-900 mt-0.5">
              {environment.python_version} (seed={environment.random_state ?? 42})
            </div>
          </div>
          <div className="surface-muted p-3">
            <div className="text-[10px] font-bold uppercase text-slate-500">Scikit-Learn</div>
            <div className="font-mono font-bold text-slate-900 mt-0.5">
              v{environment.libraries?.['scikit-learn']}
            </div>
          </div>
          <div className="surface-muted p-3">
            <div className="text-[10px] font-bold uppercase text-slate-500">SHAP &amp; Pandas</div>
            <div className="font-mono font-bold text-slate-900 mt-0.5">
              SHAP {environment.libraries?.shap} &bull; pd {environment.libraries?.pandas}
            </div>
          </div>
          <div className="surface-muted p-3">
            <div className="text-[10px] font-bold uppercase text-slate-500">Platform</div>
            <div className="font-mono font-bold text-slate-900 mt-0.5 truncate" title={environment.platform}>
              {environment.processor || environment.platform}
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3 text-xs text-emerald-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            All preprocessors (OneHotEncoder, StandardScaler) were fitted strictly on training folds.
          </span>
        </div>
      </Card>
    </div>
  );
}
