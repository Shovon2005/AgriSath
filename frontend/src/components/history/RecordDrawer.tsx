'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FileDown, Pencil, PlayCircle, Trash2 } from 'lucide-react';
import { Badge, Button, Dialog, toneForLevel, useToast } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { formatDate, formatLitres, toPercent } from '@/lib/format';
import { store } from '@/lib/storage';
import type { HistoryRecord } from '@/types/api';

export function RecordDrawer({ record, onClose, onDeleted }: { record: HistoryRecord | null; onClose: () => void; onDeleted: (id: number) => void }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const inputs = (record?.inputs ?? {}) as Record<string, unknown>;
  const s = record?.advisory_summary;

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } catch (e) {
      toast.error('That did not work', e instanceof ApiError ? e.message : undefined);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Dialog
      open={!!record}
      onClose={() => (setConfirm(false), onClose())}
      variant="drawer"
      title={record ? `Assessment #${record.id}` : ''}
      description={record ? `${record.crop} · ${record.location} · ${formatDate(record.timestamp, true)}` : undefined}
      footer={
        record && (
          <>
            <Button variant="ghost" size="sm" className="mr-auto text-clay" leadingIcon={<Trash2 size={14} />} loading={busy === 'del'} onClick={() => (confirm ? run('del', async () => { await api.deleteHistoryRecord(record.id); toast.success(`Deleted #${record.id}`); onDeleted(record.id); setConfirm(false); }) : setConfirm(true))}>
              {confirm ? 'Click again to delete' : 'Delete'}
            </Button>
            <Button variant="secondary" size="sm" leadingIcon={<FileDown size={14} />} loading={busy === 'pdf'} onClick={() => run('pdf', () => api.downloadReport(inputs, `agrisathi-${record.id}.pdf`))}>PDF</Button>
            <Button variant="secondary" size="sm" leadingIcon={<Pencil size={14} />} onClick={() => (store.queueRestore(inputs), router.push('/studio'))}>Edit in Studio</Button>
            <Button size="sm" leadingIcon={<PlayCircle size={14} />} loading={busy === 'open'} onClick={() => run('open', async () => { const res = await api.predict(inputs); store.saveResult(res, inputs); router.push('/result'); })}>Open full result</Button>
          </>
        )
      }
    >
      {record && (
        <div className="space-y-6 text-sm">
          <div className="flex flex-wrap gap-2">
            <Badge tone="leaf" className="capitalize">{record.crop}</Badge>
            <Badge>{Math.round(toPercent(record.confidence))}% confidence</Badge>
            <Badge tone={toneForLevel(record.fertility_class, true)}>{record.fertility_class} fertility</Badge>
            <Badge tone={toneForLevel(record.irrigation_priority)}>{record.irrigation_priority} irrigation</Badge>
            <Badge>{record.season}</Badge>
          </div>
          <Block title="Soil">
            <p>Score {record.soil_score}/100 · pH {s?.soil_details?.ph ?? '—'} · {s?.soil_details?.soil_texture ?? '—'}</p>
            {s?.soil_details?.deficiencies?.map((d) => <p key={d} className="text-clay">Deficiency: {d}</p>)}
            {s?.soil_details?.corrective_actions?.map((d) => <p key={d} className="text-muted">→ {d}</p>)}
          </Block>
          <Block title="Irrigation">
            <p>{s?.irrigation_details?.next_irrigation_time} · {formatLitres(s?.irrigation_details?.water_quantity_litres)}</p>
            {s?.irrigation_details?.recommended_actions?.map((d) => <p key={d} className="text-muted">→ {d}</p>)}
          </Block>
          <Block title="Fertilizer">
            {s?.fertilizer?.map((d) => <p key={d}>• {d}</p>)}
          </Block>
          {!!s?.risks?.length && (
            <Block title="Hazards">
              {s.risks.map((d) => <p key={d}>• {d}</p>)}
            </Block>
          )}
          <Block title="Farm">
            <p>{record.farm_area} ha · {record.location}</p>
          </Block>
        </div>
      )}
    </Dialog>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1.5">
      <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted">{title}</h3>
      {children}
    </section>
  );
}
