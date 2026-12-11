'use client';

import React from 'react';
import Link from 'next/link';
import { Mountain, Sprout, Droplets, FlaskConical } from 'lucide-react';

const MODULES = [
  {
    icon: Mountain,
    title: 'Soil Assessment',
    metric: '98.6% Test Acc',
    target: 'Low / Moderate / Optimal',
    summary:
      'Evaluates NPK, pH, organic matter, and moisture indicators without overclaiming laboratory-grade soil diagnosis.',
    href: '/benchmarks',
    linkText: 'Inspect Soil Benchmark',
  },
  {
    icon: Sprout,
    title: 'Crop Recommendation',
    metric: '100.0% Test Acc',
    target: '22 Crop Classes',
    summary:
      'Benchmarks seven classifiers across soil and climatic attributes and returns ranked candidates with suitability context.',
    href: '/crops',
    linkText: 'Browse 22 Crop Profiles',
  },
  {
    icon: Droplets,
    title: 'Smart Irrigation',
    metric: '36.4% ML / ETc Rules',
    target: 'Irrigation Need + Priority',
    summary:
      'Pairs static-dataset irrigation classification with ETc water-balance heuristics and flags static-data limits.',
    href: '/benchmarks',
    linkText: 'See Irrigation Findings',
  },
  {
    icon: FlaskConical,
    title: 'Fertilizer Planning',
    metric: 'NPK Deficits + Usage',
    target: 'Urea, DAP, SSP & MOP',
    summary:
      'Computes crop-specific NPK deficits and organic alternatives while separating dataset usage regression from field rates.',
    href: '/workbench',
    linkText: 'Run Fertilizer Plan',
  },
];

export function ModulesGrid() {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-neutral-900">
            Four Coordinated Analytical Modules
          </h2>
          <p className="text-xs text-neutral-500">
            Each module is trained and evaluated independently before outputs are combined.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.title}
              className="surface-card p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-neutral-900 font-semibold text-sm">
                    <Icon className="w-4 h-4 text-agri-700 shrink-0" />
                    <span>{mod.title}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                  <span className="px-1.5 py-0.5 rounded bg-neutral-100 border border-neutral-200 text-neutral-800">
                    {mod.metric}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-neutral-50 border border-neutral-200 text-neutral-600">
                    {mod.target}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed">{mod.summary}</p>
              </div>

              <Link
                href={mod.href}
                className="text-xs font-semibold text-agri-700 hover:text-agri-900 transition-colors"
              >
                {mod.linkText} &rarr;
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
