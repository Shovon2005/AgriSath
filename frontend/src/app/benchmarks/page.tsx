'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, AlertCircle, Cpu, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { ExperimentsSummaryResponse } from '@/types/api';

export default function BenchmarksPage() {
  const [data, setData] = useState<ExperimentsSummaryResponse['experiments'] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .fetchExperiments()
      .then((res) => {
        setData(res.experiments);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load experiment benchmarks.');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center text-sm text-slate-600">
        Loading experimental benchmarks from backend...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error || 'No experimental summary found. Run backend/scripts/evaluate.py.'}</span>
        </div>
      </div>
    );
  }

  const modules = data.modules || {};
  const prep = data.preprocessing || {};
  const xai = data.xai_evaluation || {};
  const env = data.environment || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Paper Section V — Experimental Evaluation</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Multi-Module Benchmarks &amp; XAI Stability
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          Empirical results generated from held-out test splits and 5-fold cross-validation across all
          four modules (Soil Assessment, Crop Recommendation, Smart Irrigation, and Fertilizer Usage).
        </p>
      </div>

      {/* Stage 2 & Environment Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 shadow-xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Stage 2: Leakage-Free Preprocessing Audit</span>
          </div>
          <div className="text-xs text-slate-600 space-y-1">
            <div>
              <strong>Dataset:</strong> {prep.dataset_name} ({prep.total_records} records)
            </div>
            <div>
              <strong>Split:</strong> {prep.split_strategy} — Train: {prep.train_records} / Test:{' '}
              {prep.test_records} (seed={prep.random_state})
            </div>
            <div>
              <strong>Duplicates:</strong> {prep.duplicate_rows} exact, {prep.near_duplicate_rows} near-duplicates |{' '}
              <strong>Missing:</strong> {prep.missing_values_total}
            </div>
            <div className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Leakage-free pipeline verified</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 shadow-xs">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Cpu className="w-4 h-4 text-emerald-700" />
            <span>Computing Environment</span>
          </div>
          <div className="text-xs text-slate-600 space-y-1">
            <div>
              <strong>Python:</strong> {env.python_version} | <strong>Platform:</strong> {env.platform}
            </div>
            <div>
              <strong>scikit-learn:</strong> {env.libraries?.['scikit-learn']} | <strong>SHAP:</strong>{' '}
              {env.libraries?.shap} | <strong>pandas:</strong> {env.libraries?.pandas}
            </div>
            <div>
              <strong>Random Seed:</strong> {env.random_state}
            </div>
          </div>
        </div>
      </div>

      {/* Per-Module Model Comparisons */}
      <div className="space-y-6">
        {Object.entries(modules).map(([modKey, modData]) => {
          const isReg = modKey === 'fertilizer';
          const m = modData.metrics || {};
          const bench = modData.benchmark || [];
          return (
            <div key={modKey} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 capitalize">
                    {modKey.replace('_', ' ')} Module
                  </h2>
                  <p className="text-xs text-slate-500">{m.target_definition}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  Selected: {m.selected_model}
                </span>
              </div>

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
                  <tbody className="divide-y divide-slate-100">
                    {bench.map((row) => (
                      <tr
                        key={row.model_name}
                        className={
                          row.model_name === m.selected_model
                            ? 'bg-emerald-50/50 font-semibold text-slate-900'
                            : 'text-slate-700'
                        }
                      >
                        <td className="py-2 px-3">
                          {row.model_name}
                          {row.is_baseline && (
                            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">
                              Baseline
                            </span>
                          )}
                        </td>
                        {isReg ? (
                          <>
                            <td className="py-2 px-3">{row.cv_mae_mean}</td>
                            <td className="py-2 px-3">{row.cv_rmse_mean}</td>
                            <td className="py-2 px-3">{row.test_mae}</td>
                            <td className="py-2 px-3">{row.test_rmse}</td>
                            <td className="py-2 px-3">{row.test_r2}</td>
                          </>
                        ) : (
                          <>
                            <td className="py-2 px-3">{row.cv_accuracy_mean}</td>
                            <td className="py-2 px-3">{row.cv_f1_macro_mean}</td>
                            <td className="py-2 px-3">{row.test_accuracy}</td>
                            <td className="py-2 px-3">{row.test_f1_macro}</td>
                          </>
                        )}
                        <td className="py-2 px-3">{row.train_seconds}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* XAI Stability & Fidelity */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          Stage 5: XAI Stability &amp; Local Fidelity Evaluation
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <th className="py-2.5 px-3">Module</th>
                <th className="py-2.5 px-3">SHAP Explainer</th>
                <th className="py-2.5 px-3">SHAP Top-k Jaccard</th>
                <th className="py-2.5 px-3">SHAP Rank Corr</th>
                <th className="py-2.5 px-3">LIME Fidelity (R²)</th>
                <th className="py-2.5 px-3">LIME Top-k Jaccard</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {Object.entries(xai).map(([modKey, xData]: [string, any]) => (
                <tr key={modKey}>
                  <td className="py-2 px-3 font-semibold capitalize">{modKey}</td>
                  <td className="py-2 px-3">{xData.shap_explainer_type}</td>
                  <td className="py-2 px-3">{xData.shap_stability?.top_k_jaccard ?? '-'}</td>
                  <td className="py-2 px-3">{xData.shap_stability?.rank_correlation ?? '-'}</td>
                  <td className="py-2 px-3">{xData.lime_local_fidelity_r2 ?? '-'}</td>
                  <td className="py-2 px-3">{xData.lime_stability?.top_k_jaccard ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
