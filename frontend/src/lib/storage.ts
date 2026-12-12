import type { PredictResponse } from '@/types/api';
import type { FarmInputs } from '@/types/schemas';

/** Versioned keys: bump the suffix when the stored shape changes. */
const KEYS = {
  result: 'agrisathi:v2:result',
  inputs: 'agrisathi:v2:inputs',
  draft: 'agrisathi:v2:draft',
  restore: 'agrisathi:v2:restore',
} as const;

function read<T>(storage: Storage | undefined, key: string): T | null {
  try {
    const raw = storage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(storage: Storage | undefined, key: string, value: unknown): void {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    /* quota exceeded or blocked — non-fatal */
  }
}

const session = () => (typeof window === 'undefined' ? undefined : window.sessionStorage);
const local = () => (typeof window === 'undefined' ? undefined : window.localStorage);

export const store = {
  saveResult(response: PredictResponse, inputs: Partial<FarmInputs>) {
    write(session(), KEYS.result, response);
    write(session(), KEYS.inputs, inputs);
  },
  loadResult(): { response: PredictResponse | null; inputs: Partial<FarmInputs> } {
    return {
      response: read<PredictResponse>(session(), KEYS.result),
      inputs: read<Partial<FarmInputs>>(session(), KEYS.inputs) ?? {},
    };
  },
  saveDraft(inputs: Partial<FarmInputs>) {
    write(local(), KEYS.draft, inputs);
  },
  loadDraft(): Partial<FarmInputs> | null {
    return read<Partial<FarmInputs>>(local(), KEYS.draft);
  },
  clearDraft() {
    try {
      local()?.removeItem(KEYS.draft);
    } catch {
      /* ignore */
    }
  },
  /** One-shot hand-off from History/Crops into the Studio. */
  queueRestore(inputs: Partial<FarmInputs>) {
    write(session(), KEYS.restore, inputs);
  },
  consumeRestore(): Partial<FarmInputs> | null {
    const v = read<Partial<FarmInputs>>(session(), KEYS.restore);
    try {
      session()?.removeItem(KEYS.restore);
    } catch {
      /* ignore */
    }
    return v;
  },
};
