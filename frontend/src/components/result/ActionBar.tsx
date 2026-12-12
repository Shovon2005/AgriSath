'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FileDown, Pencil, Printer } from 'lucide-react';
import { Button, CopyButton, useToast } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { toPercent } from '@/lib/format';
import { store } from '@/lib/storage';
import type { PredictResponse } from '@/types/api';
import type { FarmInputs } from '@/types/schemas';

export function ActionBar({ data, inputs }: { data: PredictResponse; inputs: Partial<FarmInputs> }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { prediction: p, advisory: a } = data;

  const summary = [
    `AgriSathi assessment — ${inputs.location ?? 'farm'}`,
    `Recommended crop: ${p.recommended_crop} (${Math.round(toPercent(p.confidence))}% model confidence)`,
    `Soil: ${a.soil.fertility_class} fertility, score ${a.soil.score}/100`,
    `Irrigation: ${a.irrigation.priority} priority — ${a.irrigation.next_irrigation_time}`,
    `Fertilizer deficits (kg/ha): N ${a.fertilizer.deficits.N}, P ${a.fertilizer.deficits.P}, K ${a.fertilizer.deficits.K}`,
    `Risk level: ${a.risks.overall_risk_level}`,
  ].join('\n');

  const pdf = async () => {
    setBusy(true);
    try {
      await api.downloadReport(inputs as Record<string, unknown>);
      toast.success('PDF report downloaded');
    } catch (e) {
      toast.error('Could not create the PDF', e instanceof ApiError ? e.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="no-print flex flex-wrap gap-2">
      <Button loading={busy} leadingIcon={<FileDown size={16} />} onClick={pdf}>
        Download PDF
      </Button>
      <Button
        variant="secondary"
        leadingIcon={<Pencil size={15} />}
        onClick={() => {
          store.queueRestore(inputs);
          router.push('/studio');
        }}
      >
        Edit inputs
      </Button>
      <CopyButton text={summary} label="Copy summary" />
      <Button variant="ghost" leadingIcon={<Printer size={15} />} onClick={() => window.print()}>
        Print
      </Button>
    </div>
  );
}
