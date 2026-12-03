import { useCallback, useEffect, useState } from "react";
import { themeStorage } from "../services/storage.js";

export const THEMES = ["system", "light", "dark"];
const BAR_COLOR = { light: "#f9f9f7", dark: "#131413" };

// Color theme: "system" follows the OS, "light" / "dark" are forced with data-theme on <html>.
// The choice is kept on the device (index.html applies it before React starts).
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved = themeStorage.get();
    return THEMES.includes(saved) ? saved : "system";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") delete root.dataset.theme;
    else root.dataset.theme = theme;
    // browser / PWA title bar color
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      const scheme = meta.media.includes("dark") ? "dark" : "light";
      meta.content = BAR_COLOR[theme === "system" ? scheme : theme];
    });
    themeStorage.set(theme);
  }, [theme]);

  const cycle = useCallback(() => {
    setTheme((current) => THEMES[(THEMES.indexOf(current) + 1) % THEMES.length]);
  }, []);

  return { theme, setTheme, cycle };
}
