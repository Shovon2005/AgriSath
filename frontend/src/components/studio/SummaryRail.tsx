'use client';

import { Check, AlertCircle, Circle, Play, Save } from 'lucide-react';
import { Badge, Button, Card, CardBody, RadialGauge } from '@/components/ui';
import { cn } from '@/lib/cn';
import { FIELD_COUNT, SECTION_LABELS, sectionStatus, type SectionId } from '@/lib/farm-form';
import type { FarmForm } from '@/hooks/useFarmForm';

const ORDER: SectionId[] = ['soil', 'context', 'climate', 'management'];

export function SummaryRail({ form, submitting, onSubmit, onSave, onReset }: { form: FarmForm; submitting: boolean; onSubmit: () => void; onSave: () => void; onReset: () => void }) {
  const { values: v, derived: d, errors, progress } = form;
  const errorCount = Object.keys(errors).length;

  const warnings: string[] = [];
  if ((v.ph ?? 7) < 5.5) warnings.push('Strongly acidic soil — liming will dominate the plan.');
  if ((v.electrical_conductivity ?? 0) >= 4) warnings.push('Saline soil — salt-tolerant crops only.');
  if ((v.temperature ?? 25) > 38) warnings.push('Heat-stress range for most crops.');
  if ((v.frost_risk ?? 0) > 40) warnings.push('High frost risk will filter out tender crops.');
  if ((v.pest_pressure ?? 0) > 60) warnings.push('Severe pest pressure — expect protection advice.');

  return (
    <aside aria-label="Assessment summary" className="lg:sticky lg:top-24 lg:self-start">
      <Card>
        <CardBody className="space-y-6">
          <div className="flex items-center gap-5">
            <RadialGauge value={progress} size={92} tone={errorCount ? 'clay' : 'leaf'} caption="ready" label="Form completeness" />
            <div>
              <p className="font-display text-lg leading-tight">{errorCount ? `${errorCount} to fix` : 'Ready to run'}</p>
              <p className="mt-1 text-xs text-muted">{progress}% of {FIELD_COUNT} fields filled</p>
            </div>
          </div>

          <nav aria-label="Form sections">
            <ol className="space-y-1">
              {ORDER.map((id) => {
                const s = sectionStatus(v, errors, id);
                return (
                  <li key={id}>
                    <a href={`#${id}`} className="flex items-center gap-3 rounded-control px-2 py-1.5 text-sm hover:bg-sunken">
                      {s === 'complete' ? <Check size={15} className="text-leaf" /> : s === 'error' ? <AlertCircle size={15} className="text-clay" /> : <Circle size={15} className="text-muted" />}
                      <span className={cn(s === 'error' && 'text-clay')}>{SECTION_LABELS[id]}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>

          <dl className="space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Soil reaction</dt>
              <dd><Badge tone={d.phClass.tone}>{d.phClass.label}</Badge></dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Salinity</dt>
              <dd><Badge tone={d.ecClass.tone}>{d.ecClass.label}</Badge></dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Area</dt>
              <dd className="tabular font-mono text-xs">{d.areaHa ?? '—'} ha</dd>
            </div>
          </dl>

          {warnings.length > 0 && (
            <ul className="space-y-1.5 rounded-control bg-saffron-soft/70 p-3 text-xs text-ink" aria-label="Heads-up">
              {warnings.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          )}

          <div className="space-y-2">
            <Button className="w-full" size="lg" loading={submitting} leadingIcon={<Play size={16} />} onClick={onSubmit}>
              {submitting ? 'Analysing…' : 'Run assessment'}
            </Button>
            <Button className="w-full" variant="secondary" size="sm" leadingIcon={<Save size={14} />} onClick={onSave} disabled={!form.dirty}>
              Save as scenario
            </Button>
            <Button className="w-full" variant="ghost" size="sm" onClick={onReset} disabled={!form.dirty}>
              Discard changes
            </Button>
          </div>
        </CardBody>
      </Card>
    </aside>
  );
}
