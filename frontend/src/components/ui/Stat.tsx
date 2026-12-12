import { cn } from '@/lib/cn';

export function Stat({
  label,
  value,
  unit,
  detail,
  icon,
  className,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  detail?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-card border border-line bg-card p-4', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
        {icon && <span className="text-muted">{icon}</span>}
      </div>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="tabular font-display text-3xl leading-none">{value}</span>
        {unit && <span className="font-mono text-xs text-muted">{unit}</span>}
      </p>
      {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
    </div>
  );
}
