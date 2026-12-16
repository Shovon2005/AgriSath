import { Badge, DataTable, type Column } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatNumber, formatPercent } from '@/lib/format';
import { MODULE_META, type ModuleKey } from '@/lib/experiments';

type Bench = Record<string, number | string | boolean>;

export function Leaderboard({ module, rows, selected }: { module: ModuleKey; rows: Bench[]; selected: string }) {
  const reg = MODULE_META[module].kind === 'regression';
  // Classification: higher is better. Regression: higher R² is better.
  const score = (r: Bench) => Number(reg ? r.cv_r2_mean : r.cv_accuracy_mean);
  const sorted = [...rows].sort((a, b) => score(b) - score(a));
  const lo = Math.min(...sorted.map(score), 0);
  const hi = Math.max(...sorted.map(score), 0.0001);
  const fmt = (v: number) => (reg ? formatNumber(v, 3) : formatPercent(v, 1));

  const columns: Column<Bench>[] = [
    {
      key: 'model_name',
      header: 'Model',
      render: (r) => (
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{String(r.model_name)}</span>
          {r.is_baseline && <Badge>baseline</Badge>}
          {r.model_name === selected && <Badge tone="leaf">selected</Badge>}
        </span>
      ),
    },
    { key: 'cv', header: reg ? 'CV R²' : 'CV accuracy', align: 'right', sortValue: score, render: (r) => fmt(score(r)) },
    ...(reg
      ? [
          { key: 'mae', header: 'Test MAE', align: 'right' as const, sortValue: (r: Bench) => Number(r.test_mae), render: (r: Bench) => formatNumber(Number(r.test_mae), MODULE_META[module].digits) },
          { key: 'rmse', header: 'Test RMSE', align: 'right' as const, hideOnMobile: true, sortValue: (r: Bench) => Number(r.test_rmse), render: (r: Bench) => formatNumber(Number(r.test_rmse), MODULE_META[module].digits) },
          { key: 'r2', header: 'Test R²', align: 'right' as const, sortValue: (r: Bench) => Number(r.test_r2), render: (r: Bench) => formatNumber(Number(r.test_r2), 3) },
          ...(rows.some((r) => r.test_accuracy != null)
            ? [{ key: 'acc', header: 'Class accuracy', align: 'right' as const, sortValue: (r: Bench) => Number(r.test_accuracy), render: (r: Bench) => formatPercent(Number(r.test_accuracy), 1) }]
            : []),
        ]
      : [
          { key: 'sd', header: 'CV ± sd', align: 'right' as const, hideOnMobile: true, render: (r: Bench) => `± ${formatNumber(Number(r.cv_accuracy_std) * 100, 2)}` },
          { key: 'f1', header: 'Test macro-F1', align: 'right' as const, sortValue: (r: Bench) => Number(r.test_f1_macro), render: (r: Bench) => formatPercent(Number(r.test_f1_macro), 1) },
          { key: 'acc', header: 'Test accuracy', align: 'right' as const, sortValue: (r: Bench) => Number(r.test_accuracy), render: (r: Bench) => formatPercent(Number(r.test_accuracy), 1) },
        ]),
    { key: 'time', header: 'Train s', align: 'right', hideOnMobile: true, sortValue: (r) => Number(r.train_seconds), render: (r) => formatNumber(Number(r.train_seconds), 2) },
  ];

  return (
    <div className="space-y-6">
      <ul className="space-y-2.5 rounded-card border border-line bg-card p-5" aria-label="Cross-validated score by model">
        {sorted.map((r) => {
          const v = score(r);
          const width = Math.max(1.5, ((v - Math.min(lo, 0)) / (hi - Math.min(lo, 0))) * 100);
          return (
            <li key={String(r.model_name)} className="grid grid-cols-[7.5rem_1fr_4rem] sm:grid-cols-[11rem_1fr_4.5rem] items-center gap-3 text-[13px]">
              <span className="truncate">{String(r.model_name)}</span>
              <span className="h-3.5 overflow-hidden rounded-full bg-sunken">
                <span className={cn('block h-full rounded-full', r.is_baseline ? 'bg-muted/50' : r.model_name === selected ? 'bg-leaf' : 'bg-leaf/45')} style={{ width: `${width}%` }} />
              </span>
              <span className="tabular text-right font-mono text-xs">{fmt(v)}</span>
            </li>
          );
        })}
      </ul>
      <DataTable caption={`${MODULE_META[module].title} model benchmark`} columns={columns} rows={sorted} rowKey={(r) => String(r.model_name)} />
    </div>
  );
}
