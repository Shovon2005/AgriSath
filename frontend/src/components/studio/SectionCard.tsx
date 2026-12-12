import { Check, AlertCircle } from 'lucide-react';
import { Card, CardBody } from '@/components/ui';
import { cn } from '@/lib/cn';
import { SECTION_LABELS, type SectionId } from '@/lib/farm-form';

export function SectionCard({
  id,
  index,
  status,
  description,
  children,
}: {
  id: SectionId;
  index: number;
  status: 'complete' | 'error' | 'partial';
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      <Card>
        <CardBody className="space-y-6 p-6 sm:p-8">
          <header className="flex items-start gap-4">
            <span
              className={cn(
                'grid h-9 w-9 shrink-0 place-items-center rounded-full font-mono text-sm',
                status === 'complete' && 'bg-leaf text-on-accent',
                status === 'error' && 'bg-clay text-on-accent',
                status === 'partial' && 'bg-sunken text-muted',
              )}
            >
              {status === 'complete' ? <Check size={16} /> : status === 'error' ? <AlertCircle size={16} /> : index}
            </span>
            <div>
              <h2 id={`${id}-title`} className="text-2xl">
                {SECTION_LABELS[id]}
              </h2>
              <p className="mt-1 text-sm text-muted">{description}</p>
            </div>
          </header>
          {children}
        </CardBody>
      </Card>
    </section>
  );
}
