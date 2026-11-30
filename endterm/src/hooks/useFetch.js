import { useCallback, useEffect, useRef, useState } from "react";
import { getCached, setCached, subscribe } from "../services/queryCache.js";

/**
 * Data-fetching hook with loading / error / data states.
 *
 * - key: string that describes the request (null = do not load). The same key is not
 *   requested again while its cached copy is fresh -> no duplicate requests.
 * - every new request aborts the previous one, and a request id makes sure that an old
 *   (slow) answer never overwrites a newer one -> no stale / out-of-order results.
 * - invalidate("prefix") from queryCache reloads every mounted hook with that key prefix.
 *
 * @template T
 * @param {string|null} key
 * @param {(signal: AbortSignal) => Promise<T>} fetcher
 * @param {{ ttl?: number, keepPrevious?: boolean }} [options]
 */
export function useFetch(key, fetcher, { ttl = 30 * 1000, keepPrevious = true } = {}) {
  const [state, setState] = useState(() => {
    const cached = key ? getCached(key, ttl) : undefined;
    return { data: cached ?? null, loading: Boolean(key) && cached === undefined, error: null };
  });
  const fetcherRef = useRef(fetcher);
  const requestIdRef = useRef(0);
  const controllerRef = useRef(null);
  const [reloadToken, setReloadToken] = useState(0);
  const handledTokenRef = useRef(0); // the last reloadToken that was already loaded

  // always call the newest fetcher without making it an effect dependency
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (!key) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }

    // a forced reload (refetch / invalidate) skips the cache once
    const forced = reloadToken !== handledTokenRef.current;
    handledTokenRef.current = reloadToken;
    const cached = forced ? undefined : getCached(key, ttl);
    if (cached !== undefined) {
      setState({ data: cached, loading: false, error: null });
      return undefined;
    }

    controllerRef.current?.abort(); // cancel the previous request of this hook
    const controller = new AbortController();
    controllerRef.current = controller;
    const requestId = ++requestIdRef.current;

    setState((previous) => ({
      data: keepPrevious ? previous.data : null,
      loading: true,
      error: null,
    }));

    fetcherRef
      .current(controller.signal)
      .then((data) => {
        if (requestId !== requestIdRef.current) return; // a newer request already started
        if (!data?.__fromCache) setCached(key, data);
        setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (error.name === "AbortError" || requestId !== requestIdRef.current) return;
        setState((previous) => ({ data: previous.data, loading: false, error }));
      });

    return () => controller.abort();
  }, [key, ttl, keepPrevious, reloadToken]);

  // cache invalidation from anywhere in the app
  useEffect(() => {
    if (!key) return undefined;
    return subscribe((prefixes) => {
      if (prefixes.some((prefix) => key.startsWith(prefix))) {
        setReloadToken((token) => token + 1);
      }
    });
  }, [key]);

  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    fromCache: Boolean(state.data?.__fromCache),
    refetch,
  };
}
