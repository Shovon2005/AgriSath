import { AlertOctagon, AlertTriangle, Info, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/cn';

type Kind = 'info' | 'caveat' | 'warning' | 'critical';

const styles: Record<Kind, { box: string; icon: React.ElementType }> = {
  info: { box: 'border-sky/30 bg-sky-soft/60 text-ink [&_svg]:text-sky', icon: Info },
  caveat: { box: 'border-saffron/35 bg-saffron-soft/60 text-ink [&_svg]:text-saffron', icon: Lightbulb },
  warning: { box: 'border-saffron/45 bg-saffron-soft text-ink [&_svg]:text-saffron', icon: AlertTriangle },
  critical: { box: 'border-clay/45 bg-clay-soft text-ink [&_svg]:text-clay', icon: AlertOctagon },
};

export function Callout({
  kind = 'info',
  title,
  children,
  className,
}: {
  kind?: Kind;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const { box, icon: Icon } = styles[kind];
  return (
    <div role={kind === 'critical' ? 'alert' : 'note'} className={cn('flex gap-3 rounded-card border p-4 text-sm', box, className)}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden />
      <div className="min-w-0 space-y-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="text-[13.5px] leading-relaxed text-muted [&_strong]:text-ink">{children}</div>}
      </div>
    </div>
  );
}
