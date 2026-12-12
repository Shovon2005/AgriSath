import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Disclosure built on <details> so it works without JS and is natively accessible. */
export function Accordion({ title, children, defaultOpen, className }: { title: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean; className?: string }) {
  return (
    <details open={defaultOpen} className={cn('group rounded-card border border-line bg-card', className)}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-line px-5 py-4 text-sm text-muted">{children}</div>
    </details>
  );
}
