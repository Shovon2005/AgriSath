'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

interface BenchmarkRow {
  module: string;
  model: string;
  metric: string;
  notes: string;
}

const FALLBACK_ROWS: BenchmarkRow[] = [
  {
    module: 'Soil Assessment',
    model: 'DecisionTreeClassifier',
    metric: 'Acc = 0.9864 · F1 = 0.9835',
    notes: 'Indicator-based soil status (NPK, pH, OM, moisture)',
  },
  {
    module: 'Crop Recommendation',
    model: 'RandomForestClassifier',
    metric: 'Acc = 1.0000 · F1 = 1.0000',
    notes: '22 crop classes; 5-fold stratified CV',
  },
  {
    module: 'Smart Irrigation',
    model: 'DecisionTreeClassifier',
    metric: 'Acc = 0.3636 · F1 = 0.3624',
    notes: 'Static dataset limit; supplemented by ETc rules',
  },
  {
    module: 'Fertilizer Usage',
    model: 'Ridge',
    metric: 'MAE = 37.93 · RMSE = 43.38 · R² = -0.012',
    notes: 'Uncalibrated dataset usage; NPK deficits calculated separately',
  },
];

export function BenchmarksSnapshot() {
  const [rows, setRows] = useState<BenchmarkRow[]>(FALLBACK_ROWS);

  useEffect(() => {
    api
      .fetchExperiments()
      .then((res) => {
        const mods = res.experiments?.modules;
        if (!mods) return;
        const mapped: BenchmarkRow[] = Object.entries(mods).map(([key, val]) => {
          const m = val.metrics || {};
          const metric =
            key === 'fertilizer'
              ? `MAE = ${Number(m.mae ?? 0).toFixed(2)} · RMSE = ${Number(m.rmse ?? 0).toFixed(2)} · R² = ${Number(m.r2 ?? 0).toFixed(3)}`
              : `Acc = ${Number(m.accuracy ?? 0).toFixed(4)} · F1 = ${Number(m.f1_macro ?? 0).toFixed(4)}`;
          return {
            module: key.charAt(0).toUpperCase() + key.slice(1),
            model: m.selected_model || 'N/A',
            metric,
            notes: m.target_definition || '',
          };
        });
        if (mapped.length > 0) setRows(mapped);
      })
      .catch(() => {
        // Keep verified fallback rows when backend is offline
      });
  }, []);

  return (
    <section className="surface-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-200/70">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-neutral-900">
            Held-Out Test Evaluation Summary (n = 440)
          </h2>
          <p className="text-xs text-neutral-500">
            Measured results across all four modules after leakage-free 80/20 split
          </p>
        </div>
        <Link href="/benchmarks" className="text-xs font-semibold text-agri-700 hover:text-agri-900">
          Full Benchmarks &amp; XAI Stability &rarr;
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-500 uppercase text-[11px]">
              <th className="py-2 px-3">Module</th>
              <th className="py-2 px-3">Selected Model</th>
              <th className="py-2 px-3">Test Metrics</th>
              <th className="py-2 px-3">Scope / Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200/70">
            {rows.map((r) => (
              <tr key={r.module} className="hover:bg-neutral-50">
                <td className="py-2.5 px-3 font-semibold text-neutral-900">{r.module}</td>
                <td className="py-2.5 px-3 font-mono text-neutral-800">{r.model}</td>
                <td className="py-2.5 px-3 font-mono tabular-nums font-semibold text-agri-800">
                  {r.metric}
                </td>
                <td className="py-2.5 px-3 text-neutral-600">{r.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
