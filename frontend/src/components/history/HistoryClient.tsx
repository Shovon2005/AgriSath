'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { History as HistoryIcon, Trash2 } from 'lucide-react';
import { Badge, Button, Container, DataTable, EmptyState, PageHeader, SkeletonCard, toneForLevel, useToast, type Column } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { api } from '@/lib/api';
import { formatRelative, toPercent } from '@/lib/format';
import type { HistoryRecord } from '@/types/api';
import { RecordDrawer } from './RecordDrawer';
import { StatsRow } from './StatsRow';

const PAGE = 10;

export function HistoryClient() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const toast = useToast();
  const hist = useAsync((s) => api.history({ limit: 200 }, s), []);
  const stats = useAsync((s) => api.historyStats(s), []);
  const [open, setOpen] = useState<HistoryRecord | null>(null);
  const [page, setPage] = useState(0);
  const [clearing, setClearing] = useState(false);

  const crop = params.get('crop') ?? '';
  const season = params.get('season') ?? '';
  const fertility = params.get('fertility') ?? '';
  const setParam = useCallback((k: string, v: string) => {
    const next = new URLSearchParams(params.toString());
    v ? next.set(k, v) : next.delete(k);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    setPage(0);
  }, [params, pathname, router]);

  const all = useMemo(() => hist.data?.history ?? [], [hist.data]);
  const options = useMemo(() => ({
    crops: Array.from(new Set(all.map((r) => r.crop))).sort(),
    seasons: Array.from(new Set(all.map((r) => r.season))).sort(),
  }), [all]);
  const rows = useMemo(() => all.filter((r) => (!crop || r.crop === crop) && (!season || r.season === season) && (!fertility || r.fertility_class === fertility)), [all, crop, season, fertility]);
  const pageRows = rows.slice(page * PAGE, page * PAGE + PAGE);
  useEffect(() => { if (page > 0 && page * PAGE >= rows.length) setPage(0); }, [rows.length, page]);

  const reload = () => { hist.reload(); stats.reload(); };

  const columns: Column<HistoryRecord>[] = [
    { key: 'id', header: '#', sortValue: (r) => r.id, render: (r) => <span className="font-mono text-xs text-muted">{r.id}</span> },
    { key: 'crop', header: 'Crop', sortValue: (r) => r.crop, render: (r) => <span className="font-medium capitalize">{r.crop}</span> },
    { key: 'confidence', header: 'Confidence', align: 'right', sortValue: (r) => toPercent(r.confidence), render: (r) => `${toPercent(r.confidence).toFixed(0)}%` },
    { key: 'fertility', header: 'Soil', sortValue: (r) => r.soil_score, render: (r) => <Badge tone={toneForLevel(r.fertility_class, true)}>{r.fertility_class} · {r.soil_score}</Badge> },
    { key: 'irrigation', header: 'Irrigation', hideOnMobile: true, render: (r) => <Badge tone={toneForLevel(r.irrigation_priority)}>{r.irrigation_priority}</Badge> },
    { key: 'location', header: 'Location', hideOnMobile: true, sortValue: (r) => r.location, render: (r) => <span className="line-clamp-1 max-w-[14rem]">{r.location}</span> },
    { key: 'season', header: 'Season', hideOnMobile: true, render: (r) => r.season },
    { key: 'when', header: 'When', align: 'right', sortValue: (r) => new Date(r.timestamp).getTime(), render: (r) => <span className="text-muted">{formatRelative(r.timestamp)}</span> },
  ];

  return (
    <Container size="xl" className="space-y-8 py-12">
      <PageHeader
        eyebrow="History"
        title="Past assessments"
        description="Every assessment you run is stored in a local SQLite file. Re-open, export or delete them here."
        actions={all.length > 0 && <Button variant="secondary" leadingIcon={<Trash2 size={15} />} loading={clearing} onClick={async () => { if (!confirm('Delete ALL saved assessments? This cannot be undone.')) return; setClearing(true); await api.clearHistory(); toast.success('History cleared'); setClearing(false); reload(); }}>Clear all</Button>}
      />

      {hist.loading && <SkeletonCard lines={5} />}
      {hist.error && <EmptyState title="Could not load history" description={hist.error.message} action={<Button onClick={hist.reload}>Retry</Button>} />}
      {hist.data && all.length === 0 && <EmptyState icon={<HistoryIcon size={22} />} title="No assessments yet" description="Run your first assessment and it will appear here." action={<Button href="/studio">Open the Studio</Button>} />}

      {all.length > 0 && (
        <>
          <StatsRow stats={stats.data?.stats ?? null} records={all} />
          <div className="flex flex-wrap items-end gap-3">
            <Filter label="Crop" value={crop} onChange={(v) => setParam('crop', v)} options={options.crops} />
            <Filter label="Season" value={season} onChange={(v) => setParam('season', v)} options={options.seasons} />
            <Filter label="Fertility" value={fertility} onChange={(v) => setParam('fertility', v)} options={['High', 'Medium', 'Low']} />
            <p className="ml-auto text-sm text-muted" aria-live="polite">{rows.length} of {all.length}</p>
          </div>
          <DataTable caption="Saved assessments" columns={columns} rows={pageRows} rowKey={(r) => r.id} onRowClick={setOpen} initialSort={undefined} emptyMessage="No assessments match these filters." />
          {rows.length > PAGE && (
            <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
              <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <span className="text-muted">Page {page + 1} of {Math.ceil(rows.length / PAGE)}</span>
              <Button variant="secondary" size="sm" disabled={(page + 1) * PAGE >= rows.length} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </nav>
          )}
        </>
      )}

      <RecordDrawer record={open} onClose={() => setOpen(null)} onDeleted={() => (setOpen(null), reload())} />
    </Container>
  );
}

function Filter({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block text-xs text-muted">
      <span className="mb-1 block font-medium">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-9 min-w-[8rem] rounded-control border border-line bg-card px-3 text-sm capitalize text-ink outline-none focus:border-leaf focus:shadow-focus">
        <option value="">All</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
