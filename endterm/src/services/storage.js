// The only place where the app touches localStorage.
// UI components never read localStorage directly: they use these helpers via hooks and slices.

const KEYS = {
  tokens: "collabhub.tokens",
  guestSaved: "collabhub.guest.saved",
  guestPrefs: "collabhub.guest.prefs",
  theme: "collabhub.theme", // also read by the boot script in index.html
};

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback; // private mode or broken JSON
  }
}

function write(key, value) {
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // storage is full or blocked: the app keeps working in memory
  }
}

// ---------- JWT tokens (persistent session) ----------
export const tokenStorage = {
  get: () => read(KEYS.tokens, null), // { access, refresh } | null
  set: (tokens) => write(KEYS.tokens, tokens),
  clear: () => write(KEYS.tokens, null),
};

// ---------- guest favorites: campaign cards saved before login ----------
export const guestSavedStorage = {
  get: () => read(KEYS.guestSaved, []),
  set: (items) => write(KEYS.guestSaved, items),
  clear: () => write(KEYS.guestSaved, null),
};

// ---------- guest preferences (last list view settings) ----------
export const guestPrefsStorage = {
  get: () => read(KEYS.guestPrefs, { pageSize: 12 }),
  set: (prefs) => write(KEYS.guestPrefs, prefs),
};

// ---------- color theme: "system" | "light" | "dark" ----------
export const themeStorage = {
  get: () => read(KEYS.theme, "system"),
  set: (theme) => write(KEYS.theme, theme === "system" ? null : theme),
};
