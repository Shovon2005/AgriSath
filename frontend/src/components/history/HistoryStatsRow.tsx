'use client';

import React from 'react';
import { History, Sprout, Mountain, Droplets } from 'lucide-react';
import { HistoryRecord } from '@/types/api';
import { MetricTile } from '@/components/ui/MetricTile';

export function HistoryStatsRow({ records }: { records: HistoryRecord[] }) {
  const total = records.length;
  const avgSoil = total
    ? (records.reduce((acc, r) => acc + (Number(r.soil_score) || 0), 0) / total).toFixed(1)
    : '—';
  const highIrr = records.filter((r) => r.irrigation_priority === 'High').length;

  const cropCounts: Record<string, number> = {};
  for (const r of records) {
    const key = r.crop || 'Unknown';
    cropCounts[key] = (cropCounts[key] || 0) + 1;
  }
  const topCrop =
    Object.entries(cropCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricTile
        label="Total Assessments"
        value={total}
        sublabel="Stored in SQLite log"
        icon={<History className="w-4 h-4" />}
        tone="neutral"
      />
      <MetricTile
        label="Top Recommended Crop"
        value={topCrop}
        sublabel={topCrop !== '—' ? `${cropCounts[topCrop]} assessment(s)` : 'No records yet'}
        icon={<Sprout className="w-4 h-4 text-emerald-700" />}
        tone="emerald"
      />
      <MetricTile
        label="Avg Soil Score"
        value={avgSoil === '—' ? '—' : `${avgSoil}/100`}
        sublabel="Across filtered records"
        icon={<Mountain className="w-4 h-4 text-amber-700" />}
        tone="amber"
      />
      <MetricTile
        label="High Irrigation Alerts"
        value={highIrr}
        sublabel="Immediate water priority"
        icon={<Droplets className="w-4 h-4 text-sky-700" />}
        tone="sky"
      />
    </div>
  );
}
