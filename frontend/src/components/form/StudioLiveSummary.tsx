'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, BarChart3, GitBranch } from 'lucide-react';
import { FarmInputs } from '@/types/schemas';
import { ProgressBar } from '@/components/ui/ProgressBar';

interface StudioLiveSummaryProps {
  formData: Partial<FarmInputs>;
  activePreset: string | null;
}

const REQUIRED_KEYS: (keyof FarmInputs)[] = [
  'N', 'P', 'K', 'ph', 'soil_type', 'temperature', 'humidity', 'rainfall',
  'sunlight_exposure', 'wind_speed', 'co2_concentration', 'organic_matter',
  'frost_risk', 'irrigation_frequency', 'crop_density', 'pest_pressure',
  'fertilizer_usage', 'growth_stage', 'water_source_type',
  'urban_area_proximity', 'water_usage_efficiency',
];

export function StudioLiveSummary({ formData, activePreset }: StudioLiveSummaryProps) {
  const filledCount = REQUIRED_KEYS.filter(
    (k) => formData[k] !== undefined && formData[k] !== null && String(formData[k]).trim() !== ''
  ).length;
  const pct = Math.round((filledCount / REQUIRED_KEYS.length) * 100);

  const n = Number(formData.N ?? 0);
  const p = Number(formData.P ?? 0);
  const k = Number(formData.K ?? 0);
  const ph = formData.ph !== undefined ? Number(formData.ph) : null;
  const moisture = formData.soil_moisture !== undefined ? Number(formData.soil_moisture) : null;

  const phLabel =
    ph === null ? '—' : ph < 5.5 ? 'Acidic' : ph > 7.5 ? 'Alkaline' : 'Optimal';

  return (
    <aside className="space-y-4 lg:sticky lg:top-20">
      <div className="surface-card p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-200/70 pb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Field Summary
          </span>
          {activePreset && (
            <span className="text-[11px] font-mono text-agri-800 bg-agri-50 border border-agri-200 px-2 py-0.5 rounded">
              {activePreset}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-neutral-600">
            <span>Completeness</span>
            <span className="font-mono tabular-nums font-semibold text-neutral-900">
              {filledCount}/{REQUIRED_KEYS.length}
            </span>
          </div>
          <ProgressBar value={pct} variant={pct === 100 ? 'green' : 'amber'} />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="surface-muted p-2.5 text-center">
            <div className="text-[10px] font-medium text-neutral-500">N</div>
            <div className="text-sm font-bold font-mono tabular-nums text-neutral-900">
              {n || '—'}
            </div>
          </div>
          <div className="surface-muted p-2.5 text-center">
            <div className="text-[10px] font-medium text-neutral-500">P</div>
            <div className="text-sm font-bold font-mono tabular-nums text-neutral-900">
              {p || '—'}
            </div>
          </div>
          <div className="surface-muted p-2.5 text-center">
            <div className="text-[10px] font-medium text-neutral-500">K</div>
            <div className="text-sm font-bold font-mono tabular-nums text-neutral-900">
              {k || '—'}
            </div>
          </div>
        </div>

        <dl className="space-y-2 text-xs pt-2 border-t border-neutral-200/70">
          <div className="flex justify-between">
            <dt className="text-neutral-500">Soil pH</dt>
            <dd className="font-mono tabular-nums font-medium text-neutral-900">
              {ph !== null ? `${ph} (${phLabel})` : '—'}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-500">Moisture</dt>
            <dd className="font-mono tabular-nums font-medium text-neutral-900">
              {moisture !== null ? `${moisture}%` : 'Default 30%'}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-500">Location</dt>
            <dd className="font-medium text-neutral-900 truncate max-w-[150px]">
              {formData.location || 'Local Farm'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="surface-card p-4 space-y-1">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 pb-1.5">
          Reference &amp; Validation
        </div>
        <Link
          href="/benchmarks"
          className="flex items-center justify-between px-2.5 py-2 rounded-md hover:bg-neutral-100 text-xs font-medium text-neutral-700"
        >
          <span className="flex items-center gap-2">
            <BarChart3 className="w-3.5 h-3.5 text-neutral-500" />
            Model Benchmarks
          </span>
          <span className="text-neutral-400">&rarr;</span>
        </Link>
        <Link
          href="/crops"
          className="flex items-center justify-between px-2.5 py-2 rounded-md hover:bg-neutral-100 text-xs font-medium text-neutral-700"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-neutral-500" />
            Crop Profiles (22)
          </span>
          <span className="text-neutral-400">&rarr;</span>
        </Link>
        <Link
          href="/methodology"
          className="flex items-center justify-between px-2.5 py-2 rounded-md hover:bg-neutral-100 text-xs font-medium text-neutral-700"
        >
          <span className="flex items-center gap-2">
            <GitBranch className="w-3.5 h-3.5 text-neutral-500" />
            Framework Methodology
          </span>
          <span className="text-neutral-400">&rarr;</span>
        </Link>
      </div>
    </aside>
  );
}
