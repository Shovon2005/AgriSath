import { CopyButton } from '@/components/ui';

const STEPS = [
  { label: 'Install everything', cmd: 'make setup' },
  { label: 'Audit the dataset', cmd: 'make audit' },
  { label: 'Train all four models', cmd: 'make train' },
  { label: 'Re-run benchmarks and XAI checks', cmd: 'make experiments' },
  { label: 'Run the backend tests', cmd: 'make test' },
  { label: 'Start API (5001) and UI (3000)', cmd: 'make run-backend\nmake run-frontend' },
];

export function Reproduce() {
  return (
    <ol className="space-y-3">
      {STEPS.map((s, i) => (
        <li key={s.cmd} className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-card p-4">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-leaf-soft font-mono text-xs text-leaf-deep">{i + 1}</span>
          <span className="min-w-[12rem] flex-1 text-sm">{s.label}</span>
          <code className="whitespace-pre rounded-control bg-sunken px-3 py-1.5 font-mono text-xs">{s.cmd}</code>
          <CopyButton text={s.cmd} />
        </li>
      ))}
    </ol>
  );
}
