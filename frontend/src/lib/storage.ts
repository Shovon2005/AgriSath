import { PredictResponse } from '@/types/api';
import { FarmInputs } from '@/types/schemas';

const KEY_LATEST_PREDICTION = 'agrisathi_latest_prediction';
const KEY_LATEST_INPUTS = 'agrisathi_latest_inputs';
const KEY_RESTORE_INPUTS = 'agrisathi_restore_inputs';

export function saveLatestPrediction(response: PredictResponse, inputs: Record<string, any>): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(KEY_LATEST_PREDICTION, JSON.stringify(response));
    sessionStorage.setItem(KEY_LATEST_INPUTS, JSON.stringify(inputs));
  } catch (e) {
    console.warn('Could not persist prediction to sessionStorage:', e);
  }
}

export function loadLatestPrediction(): {
  prediction: PredictResponse | null;
  inputs: Record<string, any>;
} {
  if (typeof window === 'undefined') return { prediction: null, inputs: {} };
  try {
    const rawPred = sessionStorage.getItem(KEY_LATEST_PREDICTION);
    const rawInputs = sessionStorage.getItem(KEY_LATEST_INPUTS);
    return {
      prediction: rawPred ? (JSON.parse(rawPred) as PredictResponse) : null,
      inputs: rawInputs ? (JSON.parse(rawInputs) as Record<string, any>) : {},
    };
  } catch {
    return { prediction: null, inputs: {} };
  }
}

export function saveRestoreInputs(inputs: Partial<FarmInputs> | Record<string, any>): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(KEY_RESTORE_INPUTS, JSON.stringify(inputs));
  } catch (e) {
    console.warn('Could not save restore inputs:', e);
  }
}

export function consumeRestoreInputs(): Partial<FarmInputs> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(KEY_RESTORE_INPUTS);
    if (!raw) return null;
    sessionStorage.removeItem(KEY_RESTORE_INPUTS);
    return JSON.parse(raw) as Partial<FarmInputs>;
  } catch {
    return null;
  }
}
