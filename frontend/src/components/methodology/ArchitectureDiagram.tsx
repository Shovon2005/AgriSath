'use client';

import React from 'react';
import { ArrowDown, ArrowRight, Database, Filter, Mountain, Cpu, Layers, ShieldCheck } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';

const STAGES = [
  {
    num: 1,
    title: 'Input Data Layer',
    desc: 'Soil NPK, pH, moisture, weather telemetry, and farm management context (22 features).',
    icon: Database,
    tone: 'bg-sky-50 border-sky-200 text-sky-900',
  },
  {
    num: 2,
    title: 'Leakage-Free Preprocessing',
    desc: 'Schema & unit audit, duplicate/outlier reporting, and stratified split before fitting encoders/scalers.',
    icon: Filter,
    tone: 'bg-indigo-50 border-indigo-200 text-indigo-900',
  },
  {
    num: 3,
    title: 'Soil Assessment Module',
    desc: 'Indicator-based soil status (Low/Moderate/Optimal) from NPK, pH, OM, and moisture.',
    icon: Mountain,
    tone: 'bg-amber-50 border-amber-200 text-amber-900',
  },
  {
    num: 4,
    title: 'Connected ML Modules',
    desc: 'Crop Recommendation (22 classes), Smart Irrigation Need (static-data), and Fertilizer Usage + NPK Deficits.',
    icon: Cpu,
    tone: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  },
  {
    num: 5,
    title: 'Explainability Layer',
    desc: 'SHAP (Tree/Linear/Permutation) + LIME local surrogate with perturbation stability & R² fidelity.',
    icon: Layers,
    tone: 'bg-purple-50 border-purple-200 text-purple-900',
  },
  {
    num: 6,
    title: 'Integrated Decision Support',
    desc: 'Coordinated recommendations, explicit inter-module conflict flags, caveats, and PDF/UI reporting.',
    icon: ShieldCheck,
    tone: 'bg-teal-50 border-teal-200 text-teal-900',
  },
];

export function ArchitectureDiagram() {
  return (
    <Card className="space-y-5">
      <CardHeader
        icon={<Layers className="w-5 h-5" />}
        iconBgClass="bg-emerald-100 text-emerald-800"
        title="Six-Stage Explainable AI Architecture (Paper Fig. 1 &amp; Fig. 2)"
        subtitle="Explicit typed data contracts connect every stage without hiding model limitations"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {STAGES.map((st, idx) => {
          const Icon = st.icon;
          return (
            <div key={st.num} className="relative flex flex-col">
              <div className={`rounded-2xl border p-4 space-y-2 flex-1 ${st.tone}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider">
                    Stage {st.num}
                  </span>
                  <Icon className="w-4 h-4 opacity-80" />
                </div>
                <div className="text-sm font-extrabold">{st.title}</div>
                <p className="text-xs leading-relaxed opacity-90">{st.desc}</p>
              </div>
              {idx < STAGES.length - 1 && (
                <div className="hidden lg:flex justify-center pt-2 text-slate-300">
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
              {idx < STAGES.length - 1 && (
                <div className="flex lg:hidden justify-center pt-2 text-slate-300">
                  <ArrowDown className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
