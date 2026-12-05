// HTTP client for the CollabHub Django API.
// - adds "Authorization: JWT <access>"
// - refreshes the access token once on 401 and repeats the request
// - turns every failure into an ApiError with status / field errors / offline flag
import { tokenStorage } from "../services/storage.js";

export const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, { status = null, fields = null, offline = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status; // 400, 401, 403, 404, 429, 500 ...
    this.fields = fields; // { email: ["..."], password: ["..."] }
    this.offline = offline; // no network and no cached copy
  }
}

// listeners that want to know when the session is over (authSlice logs out)
const sessionListeners = new Set();
export function onSessionExpired(listener) {
  sessionListeners.add(listener);
  return () => sessionListeners.delete(listener);
}

// DRF errors: {"detail": "..."} or {"field": ["..."]} or {"non_field_errors": ["..."]}
function messageFrom(data, status) {
  if (!data) return `Request failed (${status})`;
  if (typeof data === "string") {
    // an HTML error page (Django 500, proxy 502…) is not a message for people
    if (status >= 500 || /^\s*</.test(data)) {
      return status >= 500
        ? "The server had a problem. Please try again in a minute."
        : `Request failed (${status})`;
    }
    return data;
  }
  if (data.detail) return String(data.detail);
  if (data.non_field_errors) return data.non_field_errors.join(" ");
  const first = Object.entries(data)[0];
  if (first) {
    const [field, value] = first;
    const text = Array.isArray(value) ? value.join(" ") : String(value);
    return field === "non_field_errors" ? text : `${field}: ${text}`;
  }
  return `Request failed (${status})`;
}

function buildUrl(path, params) {
  const url = new URL(API_URL + path);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, value);
      }
    });
  }
  return url.toString();
}

// one refresh at a time: parallel 401s wait for the same promise
let refreshPromise = null;
async function refreshAccessToken() {
  const tokens = tokenStorage.get();
  if (!tokens?.refresh) {
    throw new ApiError("Session expired", { status: 401 });
  }
  if (!refreshPromise) {
    refreshPromise = fetch(API_URL + "/api/token/refresh/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: tokens.refresh }),
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new ApiError("Session expired", { status: 401 });
        }
        const data = await response.json();
        tokenStorage.set({ access: data.access, refresh: data.refresh || tokens.refresh });
        return data.access;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function request(path, { method = "GET", params, body, signal, auth = true } = {}) {
  const send = async (access) => {
    // the UI is in English, so the server answers (niches, errors) in English too
    const headers = { Accept: "application/json", "Accept-Language": "en" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (auth && access) headers.Authorization = `JWT ${access}`;
    return fetch(buildUrl(path, params), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  };

  let response;
  try {
    response = await send(tokenStorage.get()?.access);
    if (response.status === 401 && auth && tokenStorage.get()?.refresh) {
      try {
        const access = await refreshAccessToken();
        response = await send(access);
      } catch {
        tokenStorage.clear();
        sessionListeners.forEach((listener) => listener());
        throw new ApiError("Your session has expired. Please log in again.", { status: 401 });
      }
    }
  } catch (error) {
    if (error.name === "AbortError" || error instanceof ApiError) throw error;
    // fetch() itself failed: no network and the Service Worker had no saved copy
    throw new ApiError("No connection to the server.", { offline: true });
  }

  if (response.headers.get("X-SW-Offline") === "1") {
    // the Service Worker answered for the network: offline and nothing saved
    throw new ApiError("No connection to the server.", { offline: true });
  }
  const fromCache = response.headers.get("X-From-SW-Cache") === "1";
  if (response.status === 204) return null;

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const fields = data && typeof data === "object" && !data.detail ? data : null;
    throw new ApiError(messageFrom(data, response.status), { status: response.status, fields });
  }

  // tell the UI that this answer came from the offline cache
  if (fromCache && data && typeof data === "object") {
    Object.defineProperty(data, "__fromCache", { value: true, enumerable: false });
  }
  return data;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) => request(path, { ...options, method: "POST", body: body ?? {} }),
  patch: (path, body, options) => request(path, { ...options, method: "PATCH", body }),
  put: (path, body, options) => request(path, { ...options, method: "PUT", body }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
};
