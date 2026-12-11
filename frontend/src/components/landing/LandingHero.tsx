'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const SYSTEM_SPECS = [
  { label: 'Benchmark Dataset', value: 'Crop_recommendationV2.csv (2,200 rows)' },
  { label: 'Evaluation Split', value: 'Stratified 80/20 (1,760 train / 440 test)' },
  { label: 'Analytical Modules', value: 'Soil, Crop (22 classes), Irrigation, Fertilizer' },
  { label: 'Explainability', value: 'SHAP + LIME + Perturbation Stability' },
  { label: 'Cross-Validation', value: '5-Fold Stratified CV (seed = 42)' },
  { label: 'Consistency Checks', value: 'Explicit inter-module conflict flags' },
];

export function LandingHero() {
  return (
    <section className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-agri-700">
            AgriSathi · Precision Agriculture Decision Support
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-[1.18]">
            Coordinated soil, crop, irrigation, and fertilizer guidance with verifiable model explanations.
          </h1>

          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-2xl">
            AgriSathi connects four separately evaluated machine learning and agronomic modules
            through explicit data contracts, surfaces local <strong>SHAP</strong> and{' '}
            <strong>LIME</strong> feature attributions, and flags conflicting recommendations rather
            than hiding model uncertainty.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/workbench">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Open Input Workbench
              </Button>
            </Link>
            <Link href="/benchmarks">
              <Button
                variant="outline"
                size="lg"
                leftIcon={<BarChart3 className="w-4 h-4" />}
              >
                View Model Benchmarks
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 surface-muted p-4 sm:p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 pb-3 border-b border-neutral-200">
            Framework Specification
          </div>
          <dl className="divide-y divide-neutral-200/70 text-xs">
            {SYSTEM_SPECS.map((item) => (
              <div key={item.label} className="py-2.5 flex justify-between gap-4">
                <dt className="text-neutral-500 shrink-0">{item.label}</dt>
                <dd className="font-mono text-right font-medium text-neutral-900">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
