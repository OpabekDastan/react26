// Small in-memory cache for GET requests (used by useFetch).
// - fresh data (younger than ttl) is returned without a new request
// - the same request that is already running is shared, not sent twice
// - after a change (create / update / delete) the page calls invalidate("prefix"):
//   cached entries with this prefix are dropped and mounted hooks load again

const DEFAULT_TTL = 60 * 1000;
const entries = new Map(); // key -> { data, time }
const inFlight = new Map(); // key -> Promise
const listeners = new Set(); // (prefixes) => void

export function getCached(key, ttl = DEFAULT_TTL) {
  const entry = entries.get(key);
  if (!entry) return undefined;
  return Date.now() - entry.time < ttl ? entry.data : undefined;
}

export function setCached(key, data) {
  entries.set(key, { data, time: Date.now() });
}

// dedupe: two components asking for the same key at once -> one network request
export function fetchShared(key, fetcher) {
  if (inFlight.has(key)) return inFlight.get(key);
  const controller = new AbortController();
  const promise = fetcher(controller.signal).finally(() => inFlight.delete(key));
  inFlight.set(key, promise);
  return promise;
}

export function invalidate(...prefixes) {
  for (const key of [...entries.keys()]) {
    if (prefixes.some((prefix) => key.startsWith(prefix))) {
      entries.delete(key);
    }
  }
  listeners.forEach((listener) => listener(prefixes));
}

export function clearAll() {
  entries.clear();
  listeners.forEach((listener) => listener([""]));
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
