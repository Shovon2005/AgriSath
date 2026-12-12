import { useCallback, useEffect, useRef, useState } from 'react';

export interface AsyncState<T> {
  data: T | null;
  error: Error | null;
  loading: boolean;
  reload: () => void;
}

const cache = new Map<string, unknown>();

/**
 * Minimal data hook: abortable, with an optional in-memory cache keyed by `cacheKey`.
 * The fetcher receives an AbortSignal and should pass it to fetch().
 */
export function useAsync<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: ReadonlyArray<unknown> = [],
  cacheKey?: string,
): AsyncState<T> {
  const [data, setData] = useState<T | null>(() => (cacheKey && cache.has(cacheKey) ? (cache.get(cacheKey) as T) : null));
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState<boolean>(!(cacheKey && cache.has(cacheKey)));
  const [tick, setTick] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetcherRef
      .current(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (cacheKey) cache.set(cacheKey, result);
        setData(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err : new Error(String(err)));
        setLoading(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, cacheKey]);

  const reload = useCallback(() => {
    if (cacheKey) cache.delete(cacheKey);
    setTick((t) => t + 1);
  }, [cacheKey]);

  return { data, error, loading, reload };
}
