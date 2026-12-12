import { Sprout, Gauge, Layers, Hash } from 'lucide-react';
import { Sparkline, Stat } from '@/components/ui';
import { formatNumber, toPercent } from '@/lib/format';
import type { HistoryRecord, HistoryStats } from '@/types/api';

export function StatsRow({ stats, records }: { stats: HistoryStats | null; records: HistoryRecord[] }) {
  const chronological = [...records].reverse();
  const top = stats?.top_crops[0];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Stat label="Assessments" value={formatNumber(stats?.total ?? 0, 0)} icon={<Hash size={15} />} detail={`${stats?.unique_crops ?? 0} distinct crops`} />
      <Stat label="Avg. confidence" value={formatNumber(stats?.average_confidence ?? 0, 1)} unit="%" icon={<Gauge size={15} />} detail={<Sparkline data={chronological.map((r) => toPercent(r.confidence))} label="Confidence over time" />} />
      <Stat label="Avg. soil score" value={formatNumber(stats?.average_soil_score ?? 0, 0)} unit="/100" icon={<Layers size={15} />} detail={<Sparkline data={chronological.map((r) => r.soil_score)} label="Soil score over time" />} />
      <Stat label="Most recommended" value={<span className="text-2xl capitalize">{top?.crop ?? '—'}</span>} icon={<Sprout size={15} />} detail={top ? `${top.count} time${top.count === 1 ? '' : 's'}` : undefined} />
    </div>
  );
}
