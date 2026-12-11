import React from 'react';
import { Info } from 'lucide-react';

interface CaveatCalloutProps {
  title?: string;
  text: string;
}

export function CaveatCallout({
  title = 'Methodological Scope & Caveat',
  text,
}: CaveatCalloutProps) {
  return (
    <div className="rounded-xl border border-amber-200/90 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2">
      <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
      <div>
        <span className="font-bold">{title}: </span>
        <span className="text-amber-800">{text}</span>
      </div>
    </div>
  );
}
