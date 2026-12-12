'use client';

import { useId } from 'react';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export interface SliderZone {
  from: number;
  to: number;
  tone: 'leaf' | 'saffron' | 'clay' | 'sky';
  label?: string;
}

const zoneColor = { leaf: 'bg-leaf/35', saffron: 'bg-saffron/40', clay: 'bg-clay/35', sky: 'bg-sky/35' };

export interface SliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  zones?: SliderZone[];
  hint?: string;
  className?: string;
}

/** Range input with a coloured agronomic-zone track and live numeric readout. */
export function Slider({ label, value, onChange, min, max, step = 1, unit, zones, hint, className }: SliderProps) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  const active = zones?.find((z) => value >= z.from && value <= z.to);
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-medium">
          {label}
        </label>
        <output htmlFor={id} className="tabular font-mono text-sm text-ink">
          {formatNumber(value, step < 1 ? 2 : 0)}
          {unit && <span className="ml-1 text-[11px] text-muted">{unit}</span>}
        </output>
      </div>
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-sunken">
          {zones?.map((z, i) => (
            <span
              key={i}
              className={cn('absolute inset-y-0', zoneColor[z.tone])}
              style={{ left: `${((z.from - min) / (max - min)) * 100}%`, width: `${((z.to - z.from) / (max - min)) * 100}%` }}
            />
          ))}
          <span className="absolute inset-y-0 left-0 bg-leaf/70" style={{ width: `${pct}%` }} />
        </div>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-card [&::-moz-range-thumb]:bg-leaf [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-card [&::-webkit-slider-thumb]:bg-leaf [&::-webkit-slider-thumb]:shadow-card focus-visible:[&::-webkit-slider-thumb]:shadow-focus"
        />
      </div>
      <div className="flex justify-between font-mono text-[10px] text-muted">
        <span>{min}</span>
        {active?.label && <span className="text-ink">{active.label}</span>}
        <span>{max}</span>
      </div>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
