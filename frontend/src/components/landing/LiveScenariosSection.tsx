'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

interface ScenarioPreview {
  key: string;
  title: string;
  category?: string;
  description?: string;
  parameters?: Record<string, any>;
}

const FALLBACK_SCENARIOS: ScenarioPreview[] = [
  {
    key: 'rice',
    title: 'Wetland Rice',
    category: 'Cereals',
    description: 'High moisture clay soil with canal irrigation and monsoon rainfall.',
    parameters: { N: 90, P: 42, K: 43, ph: 6.5, location: 'West Bengal, India' },
  },
  {
    key: 'chickpea',
    title: 'Semi-Arid Chickpea',
    category: 'Pulses',
    description: 'Low-nitrogen sandy soil under cool winter climate with high phosphorus.',
    parameters: { N: 40, P: 60, K: 80, ph: 7.2, location: 'Madhya Pradesh, India' },
  },
  {
    key: 'cotton',
    title: 'Commercial Cotton',
    category: 'Cash Crop',
    description: 'Heavy clay soil with high nitrogen and warm summer temperatures.',
    parameters: { N: 120, P: 50, K: 30, ph: 7.5, location: 'Gujarat, India' },
  },
  {
    key: 'alert',
    title: 'Multi-Risk Stress',
    category: 'Risk Simulation',
    description: 'Acidic, saline, high-pest, and heat-stress scenario for conflict testing.',
    parameters: { N: 20, P: 15, K: 10, ph: 4.5, location: 'Arid Zone' },
  },
];

export function LiveScenariosSection() {
  const [scenarios, setScenarios] = useState<ScenarioPreview[]>(FALLBACK_SCENARIOS);

  useEffect(() => {
    api
      .fetchScenarios()
      .then((data) => {
        const list = Object.entries(data || {}).map(([key, item]: [string, any]) => ({
          key,
          title: item.title || key,
          category: item.category,
          description: item.description,
          parameters: item.parameters,
        }));
        if (list.length > 0) setScenarios(list.slice(0, 4));
      })
      .catch(() => {
        // Keep static verified fallback when API is offline
      });
  }, []);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-neutral-900">
            Reference Field Scenarios
          </h2>
          <p className="text-xs text-neutral-500">
            Open any regional benchmark directly in the Input Workbench with all 22 fields pre-filled.
          </p>
        </div>
        <Link href="/workbench" className="text-xs font-semibold text-agri-700 hover:text-agri-900">
          Start Blank Form &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {scenarios.map((sc) => (
          <Link
            key={sc.key}
            href={`/workbench?demo=${encodeURIComponent(sc.key)}`}
            className="surface-card p-4 hover:border-agri-600 transition-colors flex flex-col justify-between gap-3 group"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-neutral-900 group-hover:text-agri-800">
                  {sc.title}
                </span>
                {sc.category && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 border border-neutral-200 text-neutral-600">
                    {sc.category}
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
                {sc.description || 'Pre-configured regional soil and climate parameters.'}
              </p>
            </div>

            {sc.parameters && (
              <div className="pt-2 border-t border-neutral-200/70 flex items-center justify-between text-[11px] font-mono text-neutral-500">
                <span>
                  NPK {sc.parameters.N}/{sc.parameters.P}/{sc.parameters.K}
                </span>
                <span className="font-sans font-semibold text-agri-700">Load &rarr;</span>
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
