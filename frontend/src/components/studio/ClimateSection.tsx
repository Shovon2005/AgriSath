'use client';

import { NumberField, Slider } from '@/components/ui';
import { sectionStatus, type SectionId } from '@/lib/farm-form';
import { FEATURE_METADATA as m } from '@/types/schemas';
import type { FarmForm } from '@/hooks/useFarmForm';
import { SectionCard } from './SectionCard';

export function ClimateSection({ form, index }: { form: FarmForm; index: number }) {
  const { values: v, set, errorFor } = form;
  const id: SectionId = 'climate';
  return (
    <SectionCard id={id} index={index} status={sectionStatus(v, form.errors, id)} description="Growing-season climate. These drive crop suitability, evapotranspiration and hazard flags.">
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <Slider label="Temperature" unit="°C" min={m.temperature.min} max={m.temperature.max} step={0.5} value={v.temperature ?? 25} onChange={(x) => set('temperature', x)} zones={[{ from: -10, to: 10, tone: 'sky', label: 'Cold' }, { from: 10, to: 35, tone: 'leaf', label: 'Temperate' }, { from: 35, to: 60, tone: 'clay', label: 'Heat stress' }]} />
          <Slider label="Humidity" unit="%" min={0} max={100} value={v.humidity ?? 60} onChange={(x) => set('humidity', x)} zones={[{ from: 0, to: 35, tone: 'saffron', label: 'Dry air' }, { from: 35, to: 80, tone: 'leaf', label: 'Comfortable' }, { from: 80, to: 100, tone: 'sky', label: 'Humid' }]} />
          <Slider label="Rainfall" unit="mm" min={0} max={400} value={v.rainfall ?? 100} onChange={(x) => set('rainfall', x)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField label="Sunlight" unit="h/day" min={m.sunlight_exposure.min} max={m.sunlight_exposure.max} step={0.5} value={v.sunlight_exposure} onChange={(x) => set('sunlight_exposure', x)} error={errorFor('sunlight_exposure')} />
          <NumberField label="Wind speed" unit="m/s" min={m.wind_speed.min} max={m.wind_speed.max} step={0.5} value={v.wind_speed} onChange={(x) => set('wind_speed', x)} error={errorFor('wind_speed')} />
          <NumberField label="CO₂" unit="ppm" min={m.co2_concentration.min} max={m.co2_concentration.max} step={10} value={v.co2_concentration} onChange={(x) => set('co2_concentration', x)} error={errorFor('co2_concentration')} />
          <NumberField label="Frost risk" unit="%" min={0} max={100} value={v.frost_risk} onChange={(x) => set('frost_risk', x)} error={errorFor('frost_risk')} />
        </div>
      </div>
    </SectionCard>
  );
}
