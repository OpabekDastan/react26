// CollabHub Service Worker
// BUILD_VERSION and PRECACHE_FILES are written by vite.config.js after "npm run build".
const BUILD_VERSION = "__BUILD_VERSION__";
const PRECACHE_FILES = "__PRECACHE_FILES__";

const PREFIX = "collabhub-";
const STATIC_CACHE = PREFIX + "static-" + BUILD_VERSION; // app shell: html, js, css, icons
const API_CACHE = PREFIX + "api-v1"; // answers of the Django API (network-first)
const IMAGE_CACHE = PREFIX + "images-v1"; // images (cache-first)
const KNOWN_CACHES = [STATIC_CACHE, API_CACHE, IMAGE_CACHE];

const MAX_API_RESPONSES = 120;
const MAX_IMAGES = 60;

// the page registers "/sw.js?api=<API origin>", so the SW knows which requests are the API
const API_ORIGIN = new URL(self.location.href).searchParams.get("api") || "";

// ---------- install: save the app shell ----------
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_FILES)));
  // no skipWaiting(): a new version waits until the user presses "Update"
});

// ---------- activate: delete caches of old builds ----------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(PREFIX) && !KNOWN_CACHES.includes(name))
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// ---------- messages from the page ----------
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
  // logout: private answers of the previous user must not stay on the device
  if (event.data === "CLEAR_API_CACHE") {
    event.waitUntil(caches.delete(API_CACHE));
  }
});

// ---------- fetch: one strategy per kind of request ----------
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return; // POST / PUT / PATCH / DELETE always go to the network
  }
  const url = new URL(request.url);

  // pages of the SPA -> network first, offline -> cached index.html -> offline.html
  if (request.mode === "navigate" && url.origin === self.location.origin) {
    event.respondWith(pageNetworkFirst(request));
    return;
  }

  // Django API -> network first, offline -> the last saved answer
  if (API_ORIGIN && url.origin === API_ORIGIN && url.pathname.startsWith("/api/")) {
    if (url.pathname.includes("/auth/") || url.pathname.includes("/token/")) {
      return; // auth answers are never cached
    }
    event.respondWith(apiNetworkFirst(request));
    return;
  }

  // images -> cache first
  if (request.destination === "image") {
    event.respondWith(cacheFirst(request, IMAGE_CACHE, MAX_IMAGES));
    return;
  }

  // own js / css / fonts -> precache first, then network
  if (url.origin === self.location.origin) {
    event.respondWith(staticCacheFirst(request));
  }
});

// ---------- strategies ----------
async function pageNetworkFirst(request) {
  try {
    return await fetch(request);
  } catch {
    const shell = await caches.match("/index.html");
    return shell || (await caches.match("/")) || caches.match("/offline.html");
  }
}

// own files: precache first, then network; offline and not cached -> a calm fallback
async function staticCacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch {
    if ((request.headers.get("Accept") || "").includes("text/html")) {
      return (await caches.match("/index.html")) || caches.match("/offline.html");
    }
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

// The cache key includes the Authorization header value hash, so two users on one device
// never see each other's cached answers.
async function apiCacheKey(request) {
  const auth = request.headers.get("Authorization") || "guest";
  const data = new TextEncoder().encode(auth);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hash = Array.from(new Uint8Array(digest).slice(0, 8))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  const url = new URL(request.url);
  url.searchParams.set("__user", auth === "guest" ? "guest" : hash);
  return url.toString();
}

async function apiNetworkFirst(request) {
  const key = await apiCacheKey(request);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await saveToCache(API_CACHE, key, response.clone(), MAX_API_RESPONSES);
    }
    return response;
  } catch {
    const cached = await caches.match(key);
    if (!cached) {
      // no saved copy -> a marked answer, the page shows its offline state
      return new Response(JSON.stringify({ detail: "No connection to the server." }), {
        status: 503,
        headers: { "Content-Type": "application/json", "X-SW-Offline": "1" },
      });
    }
    // mark the answer, so the page can say "you see saved data"
    const headers = new Headers(cached.headers);
    headers.set("X-From-SW-Cache", "1");
    return new Response(await cached.blob(), {
      status: cached.status,
      statusText: cached.statusText,
      headers,
    });
  }
}

async function cacheFirst(request, cacheName, maxEntries) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response.ok) {
      saveToCache(cacheName, request, response.clone(), maxEntries);
    }
    return response;
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

async function saveToCache(cacheName, key, response, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    await cache.put(key, response);
    const keys = await cache.keys();
    for (let i = 0; i < keys.length - maxEntries; i++) {
      await cache.delete(keys[i]); // oldest first
    }
  } catch {
    // storage is full: the app still works without this copy
  }
}
