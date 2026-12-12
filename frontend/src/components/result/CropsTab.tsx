import { Badge, DataTable, ProgressBar, toneForLevel, type Column } from '@/components/ui';
import { toPercent } from '@/lib/format';
import type { CropComparisonMatrix, CropComparisonRow } from '@/types/api';

export function CropsTab({ comparison }: { comparison?: CropComparisonMatrix }) {
  const rows = comparison?.items ?? [];
  const columns: Column<CropComparisonRow>[] = [
    { key: 'rank', header: '#', render: (r) => <span className="font-display text-xl">{r.rank}</span> },
    {
      key: 'crop',
      header: 'Crop',
      render: (r) => (
        <div>
          <p className="font-medium">{r.crop}</p>
          <p className="text-xs text-muted">{r.category}</p>
        </div>
      ),
    },
    { key: 'confidence', header: 'Confidence', sortValue: (r) => r.confidence, render: (r) => <ProgressBar className="w-32" value={toPercent(r.confidence)} label={undefined} showValue /> },
    { key: 'season_fit', header: 'Season', hideOnMobile: true, render: (r) => <Fit label={r.season_fit} detail={r.season} /> },
    { key: 'soil_fit', header: 'Soil', hideOnMobile: true, render: (r) => <Fit label={r.soil_fit} detail={r.ideal_soils} /> },
    { key: 'ph_fit', header: 'pH', hideOnMobile: true, render: (r) => <Fit label={r.ph_fit?.split(' ')[0]} detail={r.ph_range} /> },
    { key: 'thermal_fit', header: 'Temperature', hideOnMobile: true, render: (r) => <Fit label={r.thermal_fit} detail={r.temp_range} /> },
    { key: 'water_demand', header: 'Water', hideOnMobile: true, render: (r) => r.water_demand },
    { key: 'yield_potential', header: 'Yield', hideOnMobile: true, render: (r) => <span className="font-mono text-xs">{r.yield_potential}</span> },
  ];
  return (
    <div className="space-y-5">
      {comparison?.summary && <p className="prose-note text-base">{comparison.summary}</p>}
      <DataTable caption="Top three crop candidates compared" columns={columns} rows={rows} rowKey={(r) => r.crop} />
      <ul className="grid gap-3 md:grid-cols-3">
        {rows.map((r) => (
          <li key={r.crop} className="rounded-card border border-line bg-card p-4 text-sm">
            <p className="font-medium">
              #{r.rank} {r.crop}
            </p>
            <p className="mt-1 text-muted">{r.key_advantage}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fit({ label, detail }: { label?: string; detail?: string }) {
  return (
    <div className="space-y-0.5">
      <Badge tone={toneForLevel(label, true)}>{label ?? '—'}</Badge>
      {detail && <p className="text-[11px] text-muted">{detail}</p>}
    </div>
  );
}
