import { Check } from 'lucide-react';
import { Accordion } from '@/components/ui';
import type { WorkflowStage } from '@/types/api';

export function WorkflowTimeline({ stages }: { stages?: WorkflowStage[] }) {
  if (!stages?.length) return null;
  return (
    <Accordion title="How this result was produced (6-stage workflow)">
      <ol className="space-y-4">
        {stages.map((s) => (
          <li key={s.stage_number} className="flex gap-3">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-leaf text-on-accent">
              <Check size={12} />
            </span>
            <div>
              <p className="text-sm font-medium text-ink">
                {s.stage_number}. {s.stage_name}
              </p>
              <p className="text-[13px]">{s.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </Accordion>
  );
}
