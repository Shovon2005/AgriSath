'use client';

import { Badge, NumberField, SegmentedControl, Slider } from '@/components/ui';
import { SOIL_TYPE_OPTIONS } from '@/lib/constants';
import { carbonFromOrganicMatter, organicMatterFromCarbon } from '@/lib/farm-form';
import { FEATURE_METADATA } from '@/types/schemas';
import type { FarmForm } from '@/hooks/useFarmForm';
import { SectionCard } from './SectionCard';
import type { SectionId } from '@/lib/farm-form';
import { sectionStatus } from '@/lib/farm-form';

const m = FEATURE_METADATA;

const PH_STOPS = [
  { from: 0, to: 5.5, color: 'bg-clay/50' },
  { from: 5.5, to: 6.5, color: 'bg-saffron/50' },
  { from: 6.5, to: 7.5, color: 'bg-leaf/50' },
  { from: 7.5, to: 8.5, color: 'bg-saffron/50' },
  { from: 8.5, to: 14, color: 'bg-clay/50' },
];

export function SoilSection({ form, index }: { form: FarmForm; index: number }) {
  const { values: v, derived: d, set, errorFor } = form;
  const phPos = ((v.ph ?? 7) / 14) * 100;
  const id: SectionId = 'soil';

  return (
    <SectionCard id={id} index={index} status={sectionStatus(v, form.errors, id)} description="Laboratory soil-test values. Macronutrients drive crop ranking and the fertilizer plan.">
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <Slider label="Nitrogen (N)" unit="mg/kg" min={0} max={m.N.max} value={v.N ?? 0} onChange={(x) => set('N', x)} zones={[{ from: 0, to: 60, tone: 'clay', label: 'Low' }, { from: 60, to: 140, tone: 'leaf', label: 'Adequate' }, { from: 140, to: 300, tone: 'saffron', label: 'High' }]} />
          <Slider label="Phosphorus (P)" unit="mg/kg" min={0} max={m.P.max} value={v.P ?? 0} onChange={(x) => set('P', x)} zones={[{ from: 0, to: 30, tone: 'clay', label: 'Low' }, { from: 30, to: 90, tone: 'leaf', label: 'Adequate' }, { from: 90, to: 200, tone: 'saffron', label: 'High' }]} />
          <Slider label="Potassium (K)" unit="mg/kg" min={0} max={m.K.max} value={v.K ?? 0} onChange={(x) => set('K', x)} zones={[{ from: 0, to: 40, tone: 'clay', label: 'Low' }, { from: 40, to: 150, tone: 'leaf', label: 'Adequate' }, { from: 150, to: 300, tone: 'saffron', label: 'High' }]} />
        </div>

        <div aria-label="NPK balance" className="space-y-1.5">
          <div className="flex h-2.5 overflow-hidden rounded-full bg-sunken">
            <span className="bg-leaf transition-[width]" style={{ width: `${d.npkShare.N}%` }} />
            <span className="bg-saffron transition-[width]" style={{ width: `${d.npkShare.P}%` }} />
            <span className="bg-sky transition-[width]" style={{ width: `${d.npkShare.K}%` }} />
          </div>
          <p className="font-mono text-[11px] text-muted">
            Balance N {d.npkShare.N}% · P {d.npkShare.P}% · K {d.npkShare.K}% — total {d.npkTotal} mg/kg
          </p>
        </div>

        <hr className="border-line" />

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <Slider label="Soil pH" min={0} max={14} step={0.1} value={v.ph ?? 7} onChange={(x) => set('ph', x)} />
            <div className="relative pt-1">
              <div className="flex h-2 overflow-hidden rounded-full" aria-hidden>
                {PH_STOPS.map((s) => (
                  <span key={s.from} className={s.color} style={{ width: `${((s.to - s.from) / 14) * 100}%` }} />
                ))}
              </div>
              <span className="absolute top-0 h-4 w-0.5 -translate-x-1/2 bg-ink" style={{ left: `${phPos}%` }} aria-hidden />
            </div>
            <Badge tone={d.phClass.tone}>{d.phClass.label}</Badge>
            {errorFor('ph') && <p className="text-xs text-clay">{errorFor('ph')}</p>}
          </div>
          <div className="space-y-5">
            <SegmentedControl label="Soil texture" value={v.soil_type} onChange={(x) => set('soil_type', x)} options={[...SOIL_TYPE_OPTIONS]} />
            <Slider label="Soil moisture" unit="%" min={0} max={100} value={v.soil_moisture ?? 0} onChange={(x) => set('soil_moisture', x)} zones={[{ from: 0, to: 20, tone: 'clay', label: 'Dry' }, { from: 20, to: 60, tone: 'leaf', label: 'Moist' }, { from: 60, to: 100, tone: 'sky', label: 'Wet' }]} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField
            label="Organic carbon"
            unit="%"
            min={m.organic_carbon.min}
            max={m.organic_carbon.max}
            step={0.01}
            value={v.organic_carbon}
            onChange={(x) => {
              set('organic_carbon', x);
              if (x !== undefined) set('organic_matter', organicMatterFromCarbon(x));
            }}
            error={errorFor('organic_carbon')}
            hint="Updates organic matter (×1.724)"
          />
          <NumberField
            label="Organic matter"
            unit="%"
            min={m.organic_matter.min}
            max={m.organic_matter.max}
            step={0.1}
            value={v.organic_matter}
            onChange={(x) => {
              set('organic_matter', x);
              if (x !== undefined) set('organic_carbon', carbonFromOrganicMatter(x));
            }}
            error={errorFor('organic_matter')}
          />
          <div className="space-y-2">
            <NumberField label="Electrical conductivity" unit="dS/m" min={m.electrical_conductivity.min} max={m.electrical_conductivity.max} step={0.01} value={v.electrical_conductivity} onChange={(x) => set('electrical_conductivity', x)} error={errorFor('electrical_conductivity')} />
            <Badge tone={d.ecClass.tone}>{d.ecClass.label}</Badge>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
