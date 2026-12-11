'use client';

import React from 'react';
import { Layers, Sprout } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { CropComparisonMatrix, ProbabilityItem } from '@/types/api';

interface TopCropsComparisonTableProps {
  comparison?: CropComparisonMatrix;
  topThreeFallback?: ProbabilityItem[];
}

export function TopCropsComparisonTable({
  comparison,
  topThreeFallback = [],
}: TopCropsComparisonTableProps) {
  const rows = comparison?.comparison_rows || comparison?.items || [];
  if (!rows.length && !topThreeFallback.length) return null;

  return (
    <Card>
      <CardHeader
        icon={<Layers className="w-4 h-4" />}
        title="Top-3 Candidate Crop Comparison"
        subtitle={
          comparison?.summary ||
          'Suitability ranking against soil, pH, and seasonal envelopes'
        }
      />
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-500 uppercase font-semibold text-[11px] tracking-wider">
              <th className="py-2.5 px-3">Rank</th>
              <th className="py-2.5 px-3">Crop</th>
              <th className="py-2.5 px-3 w-44">Probability</th>
              <th className="py-2.5 px-3">Water Demand</th>
              <th className="py-2.5 px-3">Soil Fit</th>
              <th className="py-2.5 px-3">pH Fit</th>
              <th className="py-2.5 px-3">Season</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200/70">
            {rows.length > 0
              ? rows.map((c, i) => (
                  <tr key={c.crop} className={i === 0 ? 'bg-agri-50/40' : 'hover:bg-neutral-50'}>
                    <td className="py-2.5 px-3 font-mono text-xs font-semibold text-neutral-700">
                      #{c.rank || i + 1}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-neutral-900 capitalize">
                      <div className="flex items-center gap-1.5">
                        <Sprout className="w-3.5 h-3.5 text-agri-700 shrink-0" />
                        <span>{c.display_name || c.crop}</span>
                      </div>
                      {c.yield_potential && (
                        <span className="text-[11px] font-normal text-neutral-500 block pl-5">
                          {c.yield_potential}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3.5">
                      <ProgressBar value={c.confidence} showLabel variant={i === 0 ? 'green' : 'blue'} />
                    </td>
                    <td className="py-3 px-3.5 text-slate-700 font-medium">{c.water_demand || 'Medium'}</td>
                    <td className="py-3 px-3.5">
                      <Badge variant={c.soil_fit === 'Optimal' ? 'high' : 'medium'}>
                        {c.soil_fit || 'Moderate'}
                      </Badge>
                    </td>
                    <td className="py-3 px-3.5 text-xs text-slate-600 font-mono">
                      {c.ph_fit || c.ph_range || '—'}
                    </td>
                    <td className="py-3 px-3.5">
                      <Badge variant={c.season_fit === 'Optimal' ? 'high' : 'medium'}>
                        {c.season_fit || 'Aligned'}
                      </Badge>
                    </td>
                  </tr>
                ))
              : topThreeFallback.map((c, i) => {
                  const pct = c.percentage ?? c.probability * 100;
                  return (
                    <tr key={c.crop} className={i === 0 ? 'bg-emerald-50/40' : 'hover:bg-slate-50/70'}>
                      <td className="py-3 px-3.5 font-bold">#{c.rank || i + 1}</td>
                      <td className="py-3 px-3.5 font-bold capitalize">{c.crop}</td>
                      <td className="py-3 px-3.5">
                        <ProgressBar value={pct} showLabel />
                      </td>
                      <td className="py-3 px-3.5 text-slate-500">—</td>
                      <td className="py-3 px-3.5 text-slate-500">—</td>
                      <td className="py-3 px-3.5 text-slate-500">—</td>
                      <td className="py-3 px-3.5">
                        <Badge variant="high">Aligned</Badge>
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
