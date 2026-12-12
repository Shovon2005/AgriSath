import { CheckCircle2 } from 'lucide-react';
import { Badge, Card, CardBody, CardHeader, CardTitle, Stat } from '@/components/ui';
import { formatNumber } from '@/lib/format';
import type { DatasetAuditResponse } from '@/types/api';

export function AuditPanel({ data }: { data: DatasetAuditResponse }) {
  const a = data.audit as Record<string, Record<string, unknown>>;
  const prep = data.preprocessing as Record<string, unknown>;
  const outliers = Object.entries((a.outliers?.iqr_outlier_counts as Record<string, number>) ?? {}).filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1]);
  const maxO = Math.max(...outliers.map(([, n]) => n), 1);
  const rows = Number(a.schema_and_missingness?.n_rows ?? prep.total_records ?? 0);
  const crop = a.target_distributions?.crop as { n_classes: number; class_counts: Record<string, number> } | undefined;
  const counts = Object.values(crop?.class_counts ?? {});
  const balanced = counts.length > 0 && Math.max(...counts) === Math.min(...counts);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Rows" value={formatNumber(rows, 0)} detail={String(a.schema_and_missingness?.dataset_name ?? '')} />
        <Stat label="Exact duplicates" value={String(a.duplicates?.exact_duplicate_rows ?? 0)} detail={`near-duplicates: ${a.duplicates?.near_duplicate_rows ?? 0}`} />
        <Stat label="Missing values" value={String(prep.missing_values_total ?? 0)} />
        <Stat label="IQR outliers" value={String(a.outliers?.total_iqr_outliers ?? 0)} detail="kept — real agronomic extremes" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Leakage-free split</CardTitle></CardHeader>
          <CardBody className="space-y-4 text-sm">
            <div className="flex h-8 overflow-hidden rounded-control text-xs font-medium text-on-accent">
              <span className="grid place-items-center bg-leaf" style={{ width: `${(Number(prep.train_records) / rows) * 100}%` }}>train {String(prep.train_records)}</span>
              <span className="grid place-items-center bg-saffron" style={{ width: `${(Number(prep.test_records) / rows) * 100}%` }}>test {String(prep.test_records)}</span>
            </div>
            <p className="flex items-center gap-2">
              {prep.leakage_free_verified ? <CheckCircle2 size={16} className="text-leaf" /> : null}
              Strategy <Badge>{String(prep.split_strategy)}</Badge> · seed {String(prep.random_state)}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {((prep.notes as string[]) ?? []).filter(Boolean).map((n) => <li key={n}>{n}</li>)}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardHeader><CardTitle>Outliers by feature (IQR rule)</CardTitle></CardHeader>
          <CardBody>
            <ul className="space-y-2.5">
              {outliers.map(([k, n]) => (
                <li key={k} className="grid grid-cols-[7rem_1fr_2.5rem] items-center gap-3 text-[13px]">
                  <span className="font-mono text-xs">{k}</span>
                  <span className="h-3 overflow-hidden rounded-full bg-sunken"><span className="block h-full rounded-full bg-saffron" style={{ width: `${(n / maxO) * 100}%` }} /></span>
                  <span className="tabular text-right font-mono text-xs">{n}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>
      {crop && (
        <Card>
          <CardBody className="text-sm">
            <strong>Crop labels:</strong> {crop.n_classes} classes, {balanced ? `perfectly balanced at ${counts[0]} samples each` : 'imbalanced'}. A perfectly balanced, synthetic-style benchmark is easy to separate — high crop accuracy reflects that, not field performance.
          </CardBody>
        </Card>
      )}
    </div>
  );
}
