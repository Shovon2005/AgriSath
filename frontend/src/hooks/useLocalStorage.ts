import { useCallback, useEffect, useState } from 'react';

/** Persisted state that is SSR-safe: renders `initial` first, then hydrates. */
export function useLocalStorage<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore corrupt storage */
    }
  }, [key]);

  const set = useCallback(
    (next: T | ((p: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* storage full or blocked */
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, set];
}
