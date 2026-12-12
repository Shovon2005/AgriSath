'use client';

import { useState } from 'react';
import { CloudSun, MapPin } from 'lucide-react';
import { Badge, Button, Field, NumberField, SegmentedControl, useToast } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { AREA_UNIT_OPTIONS, SEASON_OPTIONS } from '@/lib/constants';
import { sectionStatus, type SectionId } from '@/lib/farm-form';
import { FEATURE_METADATA } from '@/types/schemas';
import type { WeatherData } from '@/types/api';
import type { FarmForm } from '@/hooks/useFarmForm';
import { SectionCard } from './SectionCard';

export function ContextSection({ form, index }: { form: FarmForm; index: number }) {
  const { values: v, derived: d, set, patch, errorFor } = form;
  const toast = useToast();
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState<WeatherData | null>(null);
  const id: SectionId = 'context';

  const sync = async () => {
    const location = (v.location ?? '').trim();
    if (!location) {
      toast.info('Enter a location first', 'We look up live weather by place name.');
      return;
    }
    setSyncing(true);
    try {
      const res = await api.weather(location);
      const w = res.weather;
      if (!w) throw new Error(res.error || 'No weather returned');
      patch({ temperature: w.temperature, humidity: w.humidity, wind_speed: w.wind_speed, expected_rainfall_24h: w.expected_rainfall_24h });
      setSynced(w);
      toast.success(`Weather synced for ${w.location}`, `${w.temperature}°C, ${w.humidity}% humidity — source: ${w.source}`);
    } catch (e) {
      toast.error('Could not fetch weather', e instanceof ApiError ? e.message : 'Try again or enter values manually.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <SectionCard id={id} index={index} status={sectionStatus(v, form.errors, id)} description="Where and when you are growing. Live weather can pre-fill the climate section.">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <Field label="Location" hint="Village, district or city — e.g. “Bardhaman, West Bengal”">
            {({ id: fid, describedBy }) => (
              <div className="relative">
                <MapPin size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  id={fid}
                  aria-describedby={describedBy}
                  value={v.location ?? ''}
                  onChange={(e) => set('location', e.target.value)}
                  placeholder="Where is the farm?"
                  className="h-10 w-full rounded-control border border-line bg-sunken/60 pl-9 pr-3 text-sm outline-none focus:border-leaf focus:shadow-focus"
                />
              </div>
            )}
          </Field>
          <Button type="button" variant="secondary" loading={syncing} leadingIcon={<CloudSun size={16} />} onClick={sync}>
            Sync live weather
          </Button>
        </div>
        {synced && (
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Badge tone="sky">Open-Meteo</Badge>
            Filled temperature, humidity, wind and 24 h rainfall for {synced.location}. Review them in the Climate section.
          </p>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <SegmentedControl label="Season" value={v.season} onChange={(x) => set('season', x)} options={[...SEASON_OPTIONS]} />
          <NumberField label="Expected rain, next 24–48 h" unit="mm" min={FEATURE_METADATA.expected_rainfall_24h.min} max={FEATURE_METADATA.expected_rainfall_24h.max} value={v.expected_rainfall_24h} onChange={(x) => set('expected_rainfall_24h', x)} error={errorFor('expected_rainfall_24h')} hint="Suppresses irrigation when rain is imminent" />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_14rem] sm:items-end">
          <NumberField label="Farm area" unit={v.farm_area_unit === 'acre' ? 'ac' : 'ha'} min={0.01} max={10000} step={0.1} value={v.farm_area} onChange={(x) => set('farm_area', x)} error={errorFor('farm_area')} hint={v.farm_area_unit === 'acre' && d.areaHa ? `≈ ${d.areaHa} hectares` : undefined} />
          <SegmentedControl label="Unit" value={v.farm_area_unit} onChange={(x) => set('farm_area_unit', x)} options={[...AREA_UNIT_OPTIONS]} />
        </div>
      </div>
    </SectionCard>
  );
}
