'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PageHeader, SkeletonCard, useToast, Callout } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { useFarmForm } from '@/hooks/useFarmForm';
import { api, ApiError } from '@/lib/api';
import { SECTION_FIELDS, toPayload, type SectionId } from '@/lib/farm-form';
import { store } from '@/lib/storage';
import type { FarmScenario } from '@/types/api';
import { ClimateSection } from './ClimateSection';
import { ContextSection } from './ContextSection';
import { ManagementSection } from './ManagementSection';
import { ScenarioPicker } from './ScenarioPicker';
import { SoilSection } from './SoilSection';
import { SaveScenarioDialog, scenarioKey } from './SaveScenarioDialog';
import { SummaryRail } from './SummaryRail';

export function StudioClient() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const form = useFarmForm();
  const scenarios = useAsync((s) => api.scenarios(s), [], 'scenarios');
  const [active, setActive] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

  const list = Object.values(scenarios.data ?? {});

  const applyScenario = (s: FarmScenario) => {
    form.patch(s.parameters, true);
    setActive(s.key);
    toast.info(`Loaded “${s.title}”`, 'Edit anything, then run the assessment.');
  };

  // Deep link from the landing page / crops: /studio?scenario=rice
  const wanted = params.get('scenario');
  useEffect(() => {
    if (!wanted || !form.hydrated || !scenarios.data) return;
    const s = scenarios.data[wanted];
    if (s && active !== s.key) {
      form.patch(s.parameters, true);
      setActive(s.key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, form.hydrated, scenarios.data]);

  const saveScenario = async (title: string, category: string) => {
    setSaving(true);
    setSaveError(undefined);
    try {
      const key = scenarioKey(title);
      const res = await api.saveScenario({ key, title, category: category || undefined, parameters: toPayload(form.values) });
      scenarios.reload();
      setActive(res.scenario.key);
      setSaveOpen(false);
      toast.success(`Saved “${title}”`, 'It now appears under Saved scenarios.');
    } catch (e) {
      setSaveError(e instanceof ApiError ? e.message : 'Could not save the scenario.');
    } finally {
      setSaving(false);
    }
  };

  const submit = async () => {
    form.touchAll();
    if (!form.valid) {
      const firstBad = (Object.keys(SECTION_FIELDS) as SectionId[]).find((sec) => SECTION_FIELDS[sec].some((f) => form.errors[f]));
      if (firstBad) document.getElementById(firstBad)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast.error('Fix the highlighted fields', `${Object.keys(form.errors).length} value(s) are missing or out of range.`);
      return;
    }
    setSubmitting(true);
    setServerErrors({});
    try {
      const payload = toPayload(form.values);
      const res = await api.predict(payload);
      store.saveResult(res, payload);
      router.push('/result');
    } catch (e) {
      if (e instanceof ApiError) {
        setServerErrors(e.details);
        toast.error(e.offline ? 'Backend unreachable' : 'Assessment failed', e.message);
      } else {
        toast.error('Assessment failed', 'Unexpected error — check the console.');
      }
      setSubmitting(false);
    }
  };

  if (!form.hydrated) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <SkeletonCard lines={2} />
        <SkeletonCard lines={5} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Studio"
        title="Describe the farm"
        description="Your draft is saved in this browser as you type."
        className="mb-10"
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form
          className="min-w-0 space-y-8"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          noValidate
        >
          {(scenarios.loading || list.length > 0) && <ScenarioPicker scenarios={list} loading={scenarios.loading} active={active} onPick={applyScenario} onReset={() => (form.reset(), setActive(undefined))} />}
          {Object.keys(serverErrors).length > 0 && (
            <Callout kind="critical" title="The server rejected some values">
              <ul className="list-disc pl-4">
                {Object.entries(serverErrors).map(([k, msg]) => (
                  <li key={k}>
                    <strong>{k}</strong>: {msg}
                  </li>
                ))}
              </ul>
            </Callout>
          )}
          <SoilSection form={form} index={1} />
          <ContextSection form={form} index={2} />
          <ClimateSection form={form} index={3} />
          <ManagementSection form={form} index={4} />
        </form>
        <SummaryRail form={form} submitting={submitting} onSubmit={submit} onSave={() => setSaveOpen(true)} onReset={() => (form.reset(), setActive(undefined))} />
      </div>
      <SaveScenarioDialog open={saveOpen} saving={saving} error={saveError} onClose={() => setSaveOpen(false)} onSave={saveScenario} />
    </div>
  );
}
