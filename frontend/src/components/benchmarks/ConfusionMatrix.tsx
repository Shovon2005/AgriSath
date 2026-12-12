import { cn } from '@/lib/cn';

export function ConfusionMatrix({ classes, matrix }: { classes: string[]; matrix: number[][] }) {
  const max = Math.max(...matrix.flat(), 1);
  return (
    <figure className="space-y-2">
      <div className="overflow-x-auto">
        <table className="mx-auto border-separate border-spacing-1 text-center text-sm" aria-label="Confusion matrix, rows are true classes and columns are predicted classes">
          <thead>
            <tr>
              <th />
              {classes.map((c) => (
                <th key={c} scope="col" className="px-2 font-mono text-[11px] font-normal text-muted">pred {c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                <th scope="row" className="pr-2 text-right font-mono text-[11px] font-normal text-muted">true {classes[i]}</th>
                {row.map((v, j) => (
                  <td key={j} className={cn('h-12 w-20 rounded-control font-mono tabular', i === j ? 'text-on-accent' : 'text-ink')} style={{ background: i === j ? `rgb(var(--leaf) / ${0.25 + (v / max) * 0.75})` : `rgb(var(--clay) / ${(v / max) * 0.6})` }}>
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="text-center text-xs text-muted">Green diagonal = correct. Red = confusions. Evaluated on the held-out 20% test split.</figcaption>
    </figure>
  );
}
