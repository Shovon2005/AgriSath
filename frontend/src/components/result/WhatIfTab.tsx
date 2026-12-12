'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Badge, Button, Callout, Card, CardBody, CardHeader, CardTitle, Slider, Spinner } from '@/components/ui';
import { useDebounce } from '@/hooks/useDebounce';
import { api, ApiError } from '@/lib/api';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import type { WhatIfSimulationResult } from '@/types/api';
import type { FarmInputs } from '@/types/schemas';

const KNOBS: { key: keyof FarmInputs; label: string; unit: string; min: number; max: number; step: number }[] = [
  { key: 'rainfall', label: 'Rainfall', unit: 'mm', min: 0, max: 400, step: 5 },
  { key: 'temperature', label: 'Temperature', unit: '°C', min: 0, max: 45, step: 0.5 },
  { key: 'humidity', label: 'Humidity', unit: '%', min: 0, max: 100, step: 1 },
  { key: 'N', label: 'Nitrogen', unit: 'mg/kg', min: 0, max: 200, step: 1 },
  { key: 'P', label: 'Phosphorus', unit: 'mg/kg', min: 0, max: 150, step: 1 },
  { key: 'K', label: 'Potassium', unit: 'mg/kg', min: 0, max: 250, step: 1 },
  { key: 'ph', label: 'Soil pH', unit: '', min: 3.5, max: 9.5, step: 0.1 },
];

export function WhatIfTab({ baseline }: { baseline: Partial<FarmInputs> }) {
  const initial = Object.fromEntries(KNOBS.map((k) => [k.key, Number(baseline[k.key] ?? 0)])) as Record<string, number>;
  const [values, setValues] = useState(initial);
  const [sim, setSim] = useState<WhatIfSimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounced = useDebounce(values, 450);

  const adjustments = Object.fromEntries(Object.entries(debounced).filter(([k, v]) => v !== initial[k]));
  const changed = Object.keys(adjustments).length;

  useEffect(() => {
    if (changed === 0) {
      setSim(null);
      setError(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    api
      .whatIf(baseline as Record<string, unknown>, adjustments, controller.signal)
      .then((r) => {
        setSim(r.simulation);
        setError(null);
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        setError(e instanceof ApiError ? e.message : 'Simulation failed');
      })
      .finally(() => !controller.signal.aborted && setLoading(false));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const shifts = (sim?.probability_shifts ?? []).slice(0, 6);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Change a condition</CardTitle>
          <Button size="sm" variant="ghost" leadingIcon={<RotateCcw size={13} />} onClick={() => setValues(initial)} disabled={changed === 0}>
            Reset
          </Button>
        </CardHeader>
        <CardBody className="space-y-6">
          {KNOBS.map((k) => (
            <div key={k.key} className="space-y-1">
              <Slider label={k.label} unit={k.unit} min={k.min} max={k.max} step={k.step} value={values[k.key]} onChange={(v) => setValues((s) => ({ ...s, [k.key]: v }))} />
              {values[k.key] !== initial[k.key] && (
                <p className="font-mono text-[11px] text-saffron">
                  was {formatNumber(initial[k.key], 1)} → now {formatNumber(values[k.key], 1)}
                </p>
              )}
            </div>
          ))}
        </CardBody>
      </Card>

      <div className="space-y-4" aria-live="polite">
        {changed === 0 && <Callout kind="info" title="Nothing changed yet">Move any slider to re-run the crop model on the modified farm. The original assessment is never overwritten.</Callout>}
        {error && <Callout kind="critical" title="Simulation failed">{error}</Callout>}
        {sim && (
          <>
            <Card className={cn(loading && 'opacity-60 transition-opacity')}>
              <CardBody className="space-y-4">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Baseline</p>
                    <p className="font-display text-2xl capitalize">{sim.baseline_crop}</p>
                  </div>
                  <ArrowRight className="text-muted" />
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Simulated</p>
                    <p className={cn('font-display text-2xl capitalize', sim.recommendation_changed && 'text-saffron')}>{sim.simulated_crop}</p>
                  </div>
                  <div className="ml-auto">
                    <Badge tone={sim.recommendation_changed ? 'saffron' : 'leaf'}>{sim.recommendation_changed ? 'Recommendation changed' : 'Same recommendation'}</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted">{sim.insight_summary}</p>
              </CardBody>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Probability shifts</CardTitle>
                {loading && <Spinner />}
              </CardHeader>
              <CardBody>
                <ul className="space-y-2.5">
                  {shifts.map((s) => (
                    <li key={s.crop} className="grid grid-cols-[6rem_1fr_6.5rem] items-center gap-3 text-[13px]">
                      <span className="truncate capitalize">{s.crop}</span>
                      <span className="relative h-3 overflow-hidden rounded-full bg-sunken">
                        <span className="absolute inset-y-0 left-0 rounded-full bg-muted/40" style={{ width: `${s.baseline_percentage}%` }} />
                        <span className="absolute inset-y-1 left-0 rounded-full bg-leaf" style={{ width: `${s.simulated_percentage}%` }} />
                      </span>
                      <span className={cn('tabular text-right font-mono text-xs', s.shift_percentage > 0 ? 'text-leaf' : s.shift_percentage < 0 ? 'text-clay' : 'text-muted')}>
                        {s.shift_percentage > 0 ? '+' : ''}
                        {s.shift_percentage.toFixed(1)} pts
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted">Grey = baseline probability, green = simulated.</p>
              </CardBody>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
