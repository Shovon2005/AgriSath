import React from 'react';
import { Info } from 'lucide-react';

interface CaveatCalloutProps {
  title?: string;
  text: string;
}

export function CaveatCallout({
  title = 'Scope & Limitations',
  text,
}: CaveatCalloutProps) {
  return (
    <div className="rounded-lg border border-neutral-200 border-l-4 border-l-amber-500 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-700 flex items-start gap-2">
      <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
      <div>
        <span className="font-semibold text-neutral-900">{title}: </span>
        <span>{text}</span>
      </div>
    </div>
  );
}
