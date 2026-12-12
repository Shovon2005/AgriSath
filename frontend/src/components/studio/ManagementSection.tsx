'use client';

import { NumberField, SegmentedControl, SelectField, Slider } from '@/components/ui';
import { GROWTH_STAGE_OPTIONS, WATER_SOURCE_OPTIONS } from '@/lib/constants';
import { sectionStatus, type SectionId } from '@/lib/farm-form';
import { FEATURE_METADATA as m } from '@/types/schemas';
import type { FarmForm } from '@/hooks/useFarmForm';
import { SectionCard } from './SectionCard';

export function ManagementSection({ form, index }: { form: FarmForm; index: number }) {
  const { values: v, set, errorFor } = form;
  const id: SectionId = 'management';
  return (
    <SectionCard id={id} index={index} status={sectionStatus(v, form.errors, id)} description="Current practices and surroundings. They tune irrigation timing, fertilizer need and pest-pressure flags.">
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <SegmentedControl label="Growth stage" value={v.growth_stage} onChange={(x) => set('growth_stage', x)} options={[...GROWTH_STAGE_OPTIONS]} />
          <SelectField label="Water source" value={v.water_source_type} onChange={(x) => set('water_source_type', x)} options={[...WATER_SOURCE_OPTIONS]} />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Slider label="Crop density" unit="%" min={0} max={100} value={v.crop_density ?? 50} onChange={(x) => set('crop_density', x)} />
          <Slider label="Pest pressure" unit="%" min={0} max={100} value={v.pest_pressure ?? 0} onChange={(x) => set('pest_pressure', x)} zones={[{ from: 0, to: 30, tone: 'leaf', label: 'Low' }, { from: 30, to: 60, tone: 'saffron', label: 'Moderate' }, { from: 60, to: 100, tone: 'clay', label: 'Severe' }]} />
          <Slider label="Irrigation frequency" unit="× / week" min={0} max={14} value={v.irrigation_frequency ?? 0} onChange={(x) => set('irrigation_frequency', x)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField label="Fertilizer used" unit="kg/ha" min={m.fertilizer_usage.min} max={m.fertilizer_usage.max} step={10} value={v.fertilizer_usage} onChange={(x) => set('fertilizer_usage', x)} error={errorFor('fertilizer_usage')} />
          <NumberField label="Distance to city" unit="km" min={m.urban_area_proximity.min} max={m.urban_area_proximity.max} value={v.urban_area_proximity} onChange={(x) => set('urban_area_proximity', x)} error={errorFor('urban_area_proximity')} />
          <NumberField label="Water-use efficiency" unit="ratio" min={m.water_usage_efficiency.min} max={m.water_usage_efficiency.max} step={0.1} value={v.water_usage_efficiency} onChange={(x) => set('water_usage_efficiency', x)} error={errorFor('water_usage_efficiency')} />
        </div>
      </div>
    </SectionCard>
  );
}
