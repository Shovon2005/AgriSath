import type { ExperimentsSummaryResponse } from '@/types/api';

export type ModuleKey = 'soil' | 'crop' | 'irrigation' | 'fertilizer';
type Experiments = ExperimentsSummaryResponse['experiments'];

export const MODULE_META: Record<ModuleKey, { title: string; task: string; kind: 'classification' | 'regression'; unit: string; digits: number }> = {
  soil: { title: 'Soil assessment', task: 'Soil checklist score (0-6) mapped to Low / Moderate / Optimal', kind: 'regression', unit: 'score pts', digits: 2 },
  crop: { title: 'Crop recommendation', task: 'Crop label (multi-class)', kind: 'classification', unit: '', digits: 0 },
  irrigation: { title: 'Smart irrigation', task: 'Irrigation frequency mapped to Low / Moderate / High need', kind: 'regression', unit: 'per period', digits: 2 },
  fertilizer: { title: 'Fertilizer planning', task: 'Fertilizer usage regression (kg/ha)', kind: 'regression', unit: 'kg/ha', digits: 1 },
};

export interface Headline {
  model: string;
  /** Primary held-out score, e.g. accuracy or R². */
  value: number;
  metric: 'Accuracy' | 'R²';
  /** 5-fold cross-validated score, comparable to `value`. */
  cv: number | null;
  /** Score of the naive baseline on the same metric. */
  baseline: number | null;
  /** True when the model barely beats (or does not beat) its baseline. */
  weak: boolean;
}

export function headline(exp: Experiments | undefined, key: ModuleKey): Headline | null {
  const mod = exp?.modules?.[key];
  if (!mod) return null;
  const m = mod.metrics as Record<string, number | string>;
  const base = mod.benchmark?.find((b) => b.is_baseline) as Record<string, number> | undefined;
  if (MODULE_META[key].kind === 'regression') {
    const value = Number(m.r2);
    const baseline = base?.test_r2 ?? null;
    return { model: String(m.selected_model), value, metric: 'R²', cv: Number(m.cv_r2_mean), baseline, weak: value < 0.1 };
  }
  const value = Number(m.accuracy);
  const baseline = base?.test_accuracy ?? null;
  return {
    model: String(m.selected_model),
    value,
    metric: 'Accuracy',
    cv: Number(m.cv_accuracy_mean),
    baseline,
    weak: baseline !== null && value - baseline < 0.1,
  };
}
