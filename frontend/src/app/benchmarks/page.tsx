'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { BarChart3 } from 'lucide-react';
import { api } from '@/lib/api';
import { ExperimentsSummaryResponse } from '@/types/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ApiOfflineBanner } from '@/components/ui/ApiOfflineBanner';
import { CaveatCallout } from '@/components/ui/CaveatCallout';
import { DatasetAuditPanel } from '@/components/benchmarks/DatasetAuditPanel';
import { BenchmarkChart } from '@/components/benchmarks/BenchmarkChart';
import { XaiEvaluationPanel } from '@/components/benchmarks/XaiEvaluationPanel';
import { cn } from '@/lib/utils';

const MODULE_TABS = ['all', 'soil', 'crop', 'irrigation', 'fertilizer'] as const;

export default function BenchmarksPage() {
  const [data, setData] = useState<ExperimentsSummaryResponse['experiments'] | null>(null);
  const [audit, setAudit] = useState<Record<string, any> | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeModule, setActiveModule] = useState<(typeof MODULE_TABS)[number]>('all');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [expRes, auditRes] = await Promise.all([
        api.fetchExperiments(),
        api.fetchAudit().catch(() => null),
      ]);
      setData(expRes.experiments);
      if (auditRes?.audit) setAudit(auditRes.audit);
    } catch (err: any) {
      setError(err.message || 'Failed to load experiment benchmarks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          badge="Paper Section V — Experimental Evaluation"
          badgeIcon={<BarChart3 className="w-3.5 h-3.5" />}
          title="Multi-Module Benchmarks &amp; Dataset Audit"
          description="Loading empirical 5-fold cross-validation, held-out test metrics, and XAI stability checks..."
        />
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader
          badge="Paper Section V — Experimental Evaluation"
          badgeIcon={<BarChart3 className="w-3.5 h-3.5" />}
          title="Multi-Module Benchmarks &amp; Dataset Audit"
          description="Empirical test-set benchmarks and XAI evaluation across all four AgriSathi modules."
        />
        <ApiOfflineBanner message={error || undefined} onRetry={loadData} />
      </div>
    );
  }

  const modules = data.modules || {};
  const visibleModules = Object.entries(modules).filter(
    ([key]) => activeModule === 'all' || key === activeModule
  );

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Paper Section V — Experimental Evaluation"
        badgeIcon={<BarChart3 className="w-3.5 h-3.5" />}
        title="Multi-Module Benchmarks &amp; Dataset Audit"
        description="Empirical 5-fold cross-validation, held-out test-set results (n=440), Stage 1–2 dataset quality audit, and SHAP/LIME perturbation stability."
      />

      <DatasetAuditPanel
        preprocessing={data.preprocessing || {}}
        environment={data.environment || {}}
        audit={audit}
      />

      {/* Module Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200/85 p-1.5 rounded-2xl shadow-xs w-fit">
        {MODULE_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveModule(tab)}
            className={cn(
              'px-3.5 py-2 rounded-xl text-xs font-bold capitalize transition',
              activeModule === tab
                ? 'bg-agri-700 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )}
          >
            {tab === 'all' ? 'All 4 Modules' : `${tab} Module`}
          </button>
        ))}
      </div>

      {/* Per-Module Charts & Tables */}
      <div className="space-y-6">
        {visibleModules.map(([modKey, modData]) => {
          const isReg = modKey === 'fertilizer';
          const m = modData.metrics || {};
          const bench = modData.benchmark || [];
          return (
            <Card key={modKey} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 capitalize">
                    {modKey} Module Benchmark
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{m.target_definition}</p>
                </div>
                <Badge variant="optimal" dot>
                  Selected: {m.selected_model}
                </Badge>
              </div>

              <BenchmarkChart
                benchmark={bench}
                selectedModel={m.selected_model}
                isRegression={isReg}
              />

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                      <th className="py-2.5 px-3">Model</th>
                      {isReg ? (
                        <>
                          <th className="py-2.5 px-3">CV MAE</th>
                          <th className="py-2.5 px-3">CV RMSE</th>
                          <th className="py-2.5 px-3">Test MAE</th>
                          <th className="py-2.5 px-3">Test RMSE</th>
                          <th className="py-2.5 px-3">Test R²</th>
                        </>
                      ) : (
                        <>
                          <th className="py-2.5 px-3">CV Acc</th>
                          <th className="py-2.5 px-3">CV F1 Macro</th>
                          <th className="py-2.5 px-3">Test Acc</th>
                          <th className="py-2.5 px-3">Test F1 Macro</th>
                        </>
                      )}
                      <th className="py-2.5 px-3">Time (s)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {bench.map((row) => (
                      <tr
                        key={row.model_name}
                        className={
                          row.model_name === m.selected_model
                            ? 'bg-emerald-50/50 font-bold text-slate-900'
                            : 'text-slate-700'
                        }
                      >
                        <td className="py-2.5 px-3 font-sans">
                          {row.model_name}
                          {row.is_baseline && (
                            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-bold">
                              Baseline
                            </span>
                          )}
                        </td>
                        {isReg ? (
                          <>
                            <td className="py-2.5 px-3">{row.cv_mae_mean}</td>
                            <td className="py-2.5 px-3">{row.cv_rmse_mean}</td>
                            <td className="py-2.5 px-3">{row.test_mae}</td>
                            <td className="py-2.5 px-3">{row.test_rmse}</td>
                            <td className="py-2.5 px-3">{row.test_r2}</td>
                          </>
                        ) : (
                          <>
                            <td className="py-2.5 px-3">{row.cv_accuracy_mean}</td>
                            <td className="py-2.5 px-3">{row.cv_f1_macro_mean}</td>
                            <td className="py-2.5 px-3">{row.test_accuracy}</td>
                            <td className="py-2.5 px-3">{row.test_f1_macro}</td>
                          </>
                        )}
                        <td className="py-2.5 px-3">{row.train_seconds}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(modKey === 'irrigation' || modKey === 'fertilizer') && (
                <CaveatCallout
                  title="Paper Section VI Interpretation"
                  text={
                    modKey === 'irrigation'
                      ? 'Low test accuracy (36.4% vs 33.3% random baseline) empirically confirms that static tabular observations without time-series soil moisture or ET measurements cannot support reliable irrigation scheduling.'
                      : 'Near-zero R² (-0.012) empirically confirms Tanaka et al. [5] and Paper Section VI: static dataset fertilizer_usage cannot substitute for field-calibrated quantitative application rates.'
                  }
                />
              )}
            </Card>
          );
        })}
      </div>

      <XaiEvaluationPanel xai={data.xai_evaluation || {}} />
    </div>
  );
}
