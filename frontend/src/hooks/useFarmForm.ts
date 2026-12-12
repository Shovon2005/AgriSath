import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { completeness, derive, initialValues, validateFarm, type FarmValues } from '@/lib/farm-form';
import { store } from '@/lib/storage';
import type { FarmInputs } from '@/types/schemas';

interface State {
  values: FarmValues;
  touched: Set<keyof FarmInputs>;
  dirty: boolean;
  hydrated: boolean;
}

type Action =
  | { type: 'set'; field: keyof FarmInputs; value: unknown }
  | { type: 'patch'; values: FarmValues; markDirty?: boolean }
  | { type: 'reset' }
  | { type: 'hydrate'; values: FarmValues }
  | { type: 'touchAll' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'set': {
      const touched = new Set(state.touched).add(action.field);
      return { ...state, values: { ...state.values, [action.field]: action.value }, touched, dirty: true };
    }
    case 'patch':
      return { ...state, values: { ...state.values, ...action.values }, dirty: action.markDirty ?? true };
    case 'hydrate':
      return { values: initialValues(action.values), touched: new Set(), dirty: false, hydrated: true };
    case 'reset':
      return { values: initialValues(), touched: new Set(), dirty: false, hydrated: true };
    case 'touchAll':
      return { ...state, touched: new Set(Object.keys(state.values) as (keyof FarmInputs)[]) };
  }
}

/** Form state for the Studio: persisted draft, dirty tracking, validation and derived indices. */
export function useFarmForm() {
  const [state, dispatch] = useReducer(reducer, { values: initialValues(), touched: new Set<keyof FarmInputs>(), dirty: false, hydrated: false } as State);

  // Hydrate once on mount: restore hand-off > saved draft > baseline.
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    dispatch({ type: 'hydrate', values: store.consumeRestore() ?? store.loadDraft() ?? {} });
  }, []);

  // Persist the draft (debounced) once the user has changed something.
  useEffect(() => {
    if (!state.hydrated || !state.dirty) return;
    const id = setTimeout(() => store.saveDraft(state.values), 400);
    return () => clearTimeout(id);
  }, [state.values, state.dirty, state.hydrated]);

  const errors = useMemo(() => validateFarm(state.values), [state.values]);
  const derived = useMemo(() => derive(state.values), [state.values]);
  const progress = useMemo(() => completeness(state.values), [state.values]);

  const set = useCallback(<K extends keyof FarmInputs>(field: K, value: FarmInputs[K] | undefined) => dispatch({ type: 'set', field, value }), []);
  const patch = useCallback((values: FarmValues, markDirty = true) => dispatch({ type: 'patch', values, markDirty }), []);
  const reset = useCallback(() => {
    store.clearDraft();
    dispatch({ type: 'reset' });
  }, []);
  const touchAll = useCallback(() => dispatch({ type: 'touchAll' }), []);

  const errorFor = useCallback((field: keyof FarmInputs) => (state.touched.has(field) ? errors[field] : undefined), [errors, state.touched]);

  return { values: state.values, errors, errorFor, derived, progress, dirty: state.dirty, hydrated: state.hydrated, valid: Object.keys(errors).length === 0, set, patch, reset, touchAll };
}

export type FarmForm = ReturnType<typeof useFarmForm>;
