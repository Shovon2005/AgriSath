'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { LayoutGrid, Rows3, Search, SearchX } from 'lucide-react';
import { Badge, Container, DataTable, EmptyState, PageHeader, SegmentedControl, SkeletonCard, type Column } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useDebounce } from '@/hooks/useDebounce';
import { api } from '@/lib/api';
import type { CropProfile } from '@/types/api';
import { CropCard } from './CropCard';

type Row = CropProfile & { id: string };
type Sort = 'name' | 'duration' | 'water';

const waterRank: Record<string, number> = { Low: 0, Medium: 1, High: 2 };

export function CropsClient() {
  const { data, loading, error } = useAsync((s) => api.crops(s), [], 'crops');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [season, setSeason] = useState('All');
  const [sort, setSort] = useState<Sort>('name');
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const dq = useDebounce(q, 150);

  const all: Row[] = useMemo(() => Object.entries(data?.crops ?? {}).map(([id, c]) => ({ id, ...c })), [data]);
  const categories = useMemo(() => ['All', ...Array.from(new Set(all.map((c) => c.category))).sort()], [all]);
  const seasons = useMemo(() => ['All', ...Array.from(new Set(all.map((c) => c.season))).sort()], [all]);

  const rows = useMemo(() => {
    const t = dq.trim().toLowerCase();
    const filtered = all.filter((c) => (category === 'All' || c.category === category) && (season === 'All' || c.season === season) && (!t || `${c.id} ${c.display_name} ${c.description}`.toLowerCase().includes(t)));
    const by: Record<Sort, (a: Row, b: Row) => number> = {
      name: (a, b) => a.id.localeCompare(b.id),
      duration: (a, b) => parseInt(a.duration_days) - parseInt(b.duration_days),
      water: (a, b) => (waterRank[b.water_demand] ?? 1) - (waterRank[a.water_demand] ?? 1),
    };
    return filtered.sort(by[sort]);
  }, [all, dq, category, season, sort]);

  const columns: Column<Row>[] = [
    { key: 'id', header: 'Crop', sortValue: (r) => r.id, render: (r) => <Link href={`/crops/${r.id}`} className="font-medium capitalize text-leaf hover:underline">{r.id}</Link> },
    { key: 'category', header: 'Category', sortValue: (r) => r.category },
    { key: 'season', header: 'Season', sortValue: (r) => r.season },
    { key: 'water', header: 'Water', sortValue: (r) => waterRank[r.water_demand] ?? 1, render: (r) => r.water_demand },
    { key: 'ph', header: 'pH', render: (r) => <span className="font-mono text-xs">{r.min_ph}–{r.max_ph}</span> },
    { key: 'temp', header: 'Temp °C', hideOnMobile: true, render: (r) => <span className="font-mono text-xs">{r.min_temp}–{r.max_temp}</span> },
    { key: 'dur', header: 'Duration', hideOnMobile: true, render: (r) => r.duration_days },
    { key: 'npk', header: 'Target N-P-K', hideOnMobile: true, render: (r) => <span className="font-mono text-xs">{r.opt_n}-{r.opt_p}-{r.opt_k}</span> },
  ];

  return (
    <Container size="xl" className="space-y-8 py-12">
      <PageHeader eyebrow="Crop library" title="Twenty-two agronomic profiles" description="The reference envelopes the advisory engine compares your farm against: pH, temperature, water demand, nutrient targets and season." />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <label className="relative flex-1">
          <span className="sr-only">Search crops</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or description…" className="h-10 w-full rounded-control border border-line bg-card pl-9 pr-3 text-sm outline-none focus:border-leaf focus:shadow-focus" />
        </label>
        <Select label="Category" value={category} onChange={setCategory} options={categories} />
        <Select label="Season" value={season} onChange={setSeason} options={seasons} />
        <Select label="Sort" value={sort} onChange={(v) => setSort(v as Sort)} options={['name', 'duration', 'water']} />
        <SegmentedControl hideLabel label="View" value={view} onChange={setView} options={[{ value: 'grid', label: 'Cards' }, { value: 'table', label: 'Table' }]} className="lg:w-40" />
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        Showing {rows.length} of {all.length} crops
        {(category !== 'All' || season !== 'All' || dq) && (
          <button className="ml-3 text-leaf underline" onClick={() => (setQ(''), setCategory('All'), setSeason('All'))}>
            clear filters
          </button>
        )}
      </p>

      {loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>}
      {error && <EmptyState title="Could not load crops" description={error.message} />}
      {!loading && !error && rows.length === 0 && <EmptyState icon={<SearchX size={22} />} title="No crops match" description="Try a different search or clear the filters." />}
      {rows.length > 0 && view === 'grid' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((c) => (
            <CropCard key={c.id} id={c.id} crop={c} />
          ))}
        </div>
      )}
      {rows.length > 0 && view === 'table' && <DataTable caption="Crop agronomic profiles" columns={columns} rows={rows} rowKey={(r) => r.id} />}
    </Container>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block text-xs text-muted">
      <span className="mb-1 block font-medium">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-control border border-line bg-card px-3 text-sm capitalize text-ink outline-none focus:border-leaf focus:shadow-focus">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
