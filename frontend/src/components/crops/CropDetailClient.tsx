'use client';

import { useRouter } from 'next/navigation';
import { Droplets, Snowflake, Sprout } from 'lucide-react';
import { Badge, Breadcrumbs, Button, Card, CardBody, CardHeader, CardTitle, Container, EmptyState, RangeBar, Skeleton, Stat } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { api, ApiError } from '@/lib/api';
import { BASELINE_INPUTS } from '@/lib/constants';
import { store } from '@/lib/storage';
import { titleCase } from '@/lib/utils';

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const SEASON_MONTHS: Record<string, number[]> = { Kharif: [5, 6, 7, 8, 9], Rabi: [10, 11, 0, 1, 2], Zaid: [2, 3, 4, 5], 'Whole Year': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };

export function CropDetailClient({ name }: { name: string }) {
  const router = useRouter();
  const { data, loading, error } = useAsync((s) => api.crop(name, s), [name]);
  const crop = data?.profile;

  if (error) {
    return (
      <Container className="py-20">
        <EmptyState title={error instanceof ApiError && error.status === 404 ? 'Crop not found' : 'Could not load crop'} description={error.message} action={<Button href="/crops">Back to the library</Button>} />
      </Container>
    );
  }
  if (loading || !crop) {
    return (
      <Container className="space-y-4 py-12">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40" />
      </Container>
    );
  }

  const active = new Set(SEASON_MONTHS[crop.season] ?? []);
  const tryIt = () => {
    store.queueRestore({ ...BASELINE_INPUTS, temperature: Math.round((crop.min_temp + crop.max_temp) / 2), ph: Number(((crop.min_ph + crop.max_ph) / 2).toFixed(1)), N: crop.opt_n, P: crop.opt_p, K: crop.opt_k, season: (crop.season as typeof BASELINE_INPUTS.season) });
    router.push('/studio');
  };

  return (
    <Container size="lg" className="space-y-10 py-12">
      <Breadcrumbs items={[{ label: 'Crops', href: '/crops' }, { label: titleCase(name) }]} />
      <header className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge tone="leaf">{crop.category}</Badge>
            <Badge tone="saffron">{crop.season}</Badge>
            <Badge tone="sky"><Droplets size={11} /> {crop.water_demand} water demand</Badge>
            {crop.frost_sensitive && <Badge tone="clay"><Snowflake size={11} /> Frost-sensitive</Badge>}
          </div>
          <h1 className="text-display-xl capitalize">{name}</h1>
          <p className="font-display text-lg italic text-muted">{crop.display_name}</p>
          <p className="prose-note text-base">{crop.description}</p>
        </div>
        <Button size="lg" leadingIcon={<Sprout size={18} />} onClick={tryIt}>Test conditions for {titleCase(name)}</Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Duration" value={crop.duration_days.replace(' days', '')} unit="days" />
        <Stat label="Yield potential" value={<span className="text-2xl">{crop.yield_potential.replace(' t/ha', '')}</span>} unit="t/ha" />
        <Stat label="Mid-season Kc" value={crop.kc_mid} detail="Crop coefficient for evapotranspiration" />
        <Stat label="Ideal soils" value={<span className="text-2xl">{crop.ideal_soil.join(' · ')}</span>} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Environmental envelope</CardTitle></CardHeader>
          <CardBody className="space-y-5">
            <RangeBar label="Soil pH" scaleMin={3.5} scaleMax={9.5} low={crop.min_ph} high={crop.max_ph} />
            <RangeBar label="Temperature" unit="°C" scaleMin={0} scaleMax={45} low={crop.min_temp} high={crop.max_temp} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Target nutrient supply</CardTitle></CardHeader>
          <CardBody className="space-y-3">
            {([['N', crop.opt_n, 'bg-leaf'], ['P', crop.opt_p, 'bg-saffron'], ['K', crop.opt_k, 'bg-sky']] as const).map(([k, v, color]) => (
              <div key={k} className="grid grid-cols-[1.5rem_1fr_4.5rem] items-center gap-3 text-sm">
                <span className="font-display text-lg">{k}</span>
                <span className="h-3 overflow-hidden rounded-full bg-sunken"><span className={`block h-full rounded-full ${color}`} style={{ width: `${Math.min(100, (v / 160) * 100)}%` }} /></span>
                <span className="tabular text-right font-mono text-xs">{v} mg/kg</span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Growing season</CardTitle></CardHeader>
        <CardBody>
          <ol className="grid grid-cols-12 gap-1.5" aria-label={`${crop.season} season months`}>
            {MONTHS.map((m, i) => (
              <li key={i} className={`grid h-10 place-items-center rounded-control font-mono text-xs ${active.has(i) ? 'bg-leaf text-on-accent' : 'bg-sunken text-muted'}`}>{m}</li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-muted">Indicative Indian-subcontinent calendar for the {crop.season} season, starting January.</p>
        </CardBody>
      </Card>
    </Container>
  );
}
