import { api } from "../api/client.js";
import { tokenStorage } from "./storage.js";

const BASE = "/api/users/v1/auth";

/** @returns {Promise<{id:number,email:string,full_name:string,role:string,dev_code?:string}>} */
export function register({ email, fullName, role, password }) {
  return api.post(`${BASE}/register`, { email, full_name: fullName, role, password }, { auth: false });
}

export async function verifyEmail({ email, code }) {
  const data = await api.post(`${BASE}/verify-email`, { email, code }, { auth: false });
  tokenStorage.set({ access: data.access, refresh: data.refresh });
  return data;
}

export function resendCode(email) {
  return api.post(`${BASE}/resend-code`, { email }, { auth: false });
}

export async function login({ email, password }) {
  const data = await api.post(`${BASE}/login`, { email, password }, { auth: false });
  tokenStorage.set({ access: data.access, refresh: data.refresh });
  return data;
}

/** @returns {Promise<import("./models.js").User>} */
export function fetchMe(signal) {
  return api.get(`${BASE}/me`, { signal });
}

export function updateMe(changes) {
  return api.patch(`${BASE}/me`, changes);
}

export function changeLanguage(language) {
  return api.patch(`${BASE}/me/language`, { preferred_language: language });
}

export async function logout() {
  const refresh = tokenStorage.get()?.refresh;
  try {
    if (refresh) {
      // the server puts the refresh token into the Redis blacklist
      await api.post(`${BASE}/logout`, { refresh });
    }
  } finally {
    tokenStorage.clear();
  }
}

export function hasStoredSession() {
  return Boolean(tokenStorage.get()?.access);
}

export function requestPasswordReset(email) {
  return api.post(`${BASE}/password-reset`, { email }, { auth: false });
}

export function confirmPasswordReset({ email, code, newPassword }) {
  return api.post(
    `${BASE}/password-reset/confirm`,
    { email, code, new_password: newPassword },
    { auth: false },
  );
}
