'use client';

import React from 'react';
import Link from 'next/link';
import { GitBranch, ShieldAlert, BarChart3, SlidersHorizontal } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ArchitectureDiagram } from '@/components/methodology/ArchitectureDiagram';
import { MathFormulationsCard } from '@/components/methodology/MathFormulationsCard';

const THREATS = [
  {
    title: 'Dataset Representativeness',
    detail:
      'Benchmark tabular records (n=2,200) may not reflect local soil microclimates, crop varieties, or regional management practices.',
  },
  {
    title: 'Static Irrigation & Fertilizer Labels',
    detail:
      'Irrigation need is classified from static observations (36.4% test acc) and fertilizer usage is uncalibrated (R²=-0.012); neither replaces real-time ET sensing or field trials.',
  },
  {
    title: 'Explainability Caveats',
    detail:
      'SHAP and LIME describe model behavior on the learned feature space; they do not establish causal agronomic relationships.',
  },
  {
    title: 'External Field Validation',
    detail:
      'Agronomist review and multi-season field trials are required before claiming measured yield, water, or fertilizer savings.',
  },
];

export default function MethodologyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        badge="Research Paper Alignment"
        badgeIcon={<GitBranch className="w-3.5 h-3.5" />}
        title="Framework Methodology &amp; XAI Design"
        description="Architectural overview, mathematical formulations, and transparent threats to validity from the AgriSathi research manuscript."
        actions={
          <>
            <Link href="/benchmarks">
              <Button variant="outline" size="sm" leftIcon={<BarChart3 className="w-3.5 h-3.5" />}>
                View Live Benchmarks
              </Button>
            </Link>
            <Link href="/">
              <Button variant="primary" size="sm" leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}>
                Open Decision Studio
              </Button>
            </Link>
          </>
        }
      />

      <ArchitectureDiagram />

      <MathFormulationsCard />

      <Card className="space-y-4">
        <CardHeader
          icon={<ShieldAlert className="w-5 h-5" />}
          iconBgClass="bg-amber-100 text-amber-800"
          title="Threats to Validity &amp; Scope Limitations (Paper Section VI.A)"
          subtitle="Explicitly surfaced in both the manuscript and live decision-support UI"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {THREATS.map((t) => (
            <div key={t.title} className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 space-y-1">
              <div className="text-xs font-extrabold text-amber-900">{t.title}</div>
              <p className="text-xs text-amber-800 leading-relaxed">{t.detail}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
