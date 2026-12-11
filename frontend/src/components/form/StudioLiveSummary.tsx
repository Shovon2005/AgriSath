'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, BookOpen, BarChart3, GitBranch, CheckCircle2 } from 'lucide-react';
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
    ph === null
      ? 'Not set'
      : ph < 5.5
      ? 'Acidic'
      : ph > 7.5
      ? 'Alkaline'
      : 'Optimal';

  return (
    <aside className="space-y-4 lg:sticky lg:top-24">
      <div className="surface-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Activity className="w-4 h-4 text-agri-600" />
            <span>Live Telemetry Snapshot</span>
          </div>
          {activePreset && (
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {activePreset}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-slate-600">
            <span>Input Completeness</span>
            <span className="font-mono text-slate-900">
              {filledCount}/{REQUIRED_KEYS.length}
            </span>
          </div>
          <ProgressBar value={pct} variant={pct === 100 ? 'green' : 'amber'} />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="surface-muted p-2.5 text-center">
            <div className="text-[10px] font-bold text-slate-500 uppercase">N</div>
            <div className="text-sm font-extrabold font-mono text-slate-900">{n || '—'}</div>
          </div>
          <div className="surface-muted p-2.5 text-center">
            <div className="text-[10px] font-bold text-slate-500 uppercase">P</div>
            <div className="text-sm font-extrabold font-mono text-slate-900">{p || '—'}</div>
          </div>
          <div className="surface-muted p-2.5 text-center">
            <div className="text-[10px] font-bold text-slate-500 uppercase">K</div>
            <div className="text-sm font-extrabold font-mono text-slate-900">{k || '—'}</div>
          </div>
        </div>

        <div className="space-y-2 text-xs pt-1 border-t border-slate-100">
          <div className="flex justify-between">
            <span className="text-slate-500">Soil pH Zone</span>
            <span className="font-bold text-slate-800 font-mono">
              {ph !== null ? `${ph} (${phLabel})` : '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Soil Moisture</span>
            <span className="font-bold text-slate-800 font-mono">
              {moisture !== null ? `${moisture}%` : 'Default (30%)'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Location</span>
            <span className="font-bold text-slate-800 truncate max-w-[150px]">
              {formData.location || 'Local Farm'}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3 text-[11px] text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>
            Submitting runs all 6 stages: Validation → Soil ML → Crop/Irrigation/Fertilizer ML →
            SHAP &amp; LIME → Conflict Checks.
          </span>
        </div>
      </div>

      {/* Quick Explore Links */}
      <div className="surface-card p-4 space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Explore Platform
        </div>
        <Link
          href="/benchmarks"
          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition text-xs font-bold text-slate-700"
        >
          <span className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-agri-600" />
            Model Benchmarks &amp; Audit
          </span>
          <span className="text-slate-400">&rarr;</span>
        </Link>
        <Link
          href="/crops"
          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition text-xs font-bold text-slate-700"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-agri-600" />
            22-Crop Knowledge Base
          </span>
          <span className="text-slate-400">&rarr;</span>
        </Link>
        <Link
          href="/methodology"
          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition text-xs font-bold text-slate-700"
        >
          <span className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-agri-600" />
            6-Stage Paper Methodology
          </span>
          <span className="text-slate-400">&rarr;</span>
        </Link>
      </div>
    </aside>
  );
}
