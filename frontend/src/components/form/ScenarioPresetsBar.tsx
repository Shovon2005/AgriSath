import React from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export interface ScenarioItem {
  key: string;
  title: string;
  description?: string;
  parameters: Record<string, any>;
}

interface ScenarioPresetsBarProps {
  scenarios: Record<string, ScenarioItem>;
  activePreset: string | null;
  onSelectPreset: (scenario: ScenarioItem) => void;
  onFillBaseline: () => void;
  onReset: () => void;
}

export function ScenarioPresetsBar({
  scenarios,
  activePreset,
  onSelectPreset,
  onFillBaseline,
  onReset,
}: ScenarioPresetsBarProps) {
  const scenarioList = Object.entries(scenarios).map(([key, item]) => ({
    ...item,
    key,
  }));

  return (
    <div id="presets" className="surface-card p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-200/70">
        <div>
          <div className="text-sm font-semibold text-neutral-900">
            Field Presets
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            Load a reference profile or start with the rice baseline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onFillBaseline}
          >
            Load Rice Baseline
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            onClick={onReset}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        {scenarioList.map((sc) => {
          const isActive = activePreset === sc.key;
          const isAlert = sc.key.includes('alert') || sc.key.includes('stress');

          return (
            <button
              key={sc.key}
              type="button"
              onClick={() => onSelectPreset(sc)}
              className={cn(
                'inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer select-none',
                isActive
                  ? isAlert
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-agri-700 text-white border-agri-700'
                  : isAlert
                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100 hover:text-neutral-900'
              )}
            >
              <span>{sc.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
