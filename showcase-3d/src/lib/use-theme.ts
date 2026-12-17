import { useEffect, useState } from "react";
import { applyTheme, readTheme, saveTheme, type Theme } from "@/lib/theme";

/** Theme state lives in the DOM; the hook only mirrors it for the toggle UI. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document === "undefined" ? "dark" : (document.documentElement.dataset.theme as Theme) || readTheme(),
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      // Only follow the OS while the user has not picked a theme themselves.
      try {
        if (localStorage.getItem("oddvantage.theme")) return;
      } catch {
        return;
      }
      const next = media.matches ? "light" : "dark";
      applyTheme(next);
      setTheme(next);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const select = (next: Theme) => {
    applyTheme(next);
    saveTheme(next);
    setTheme(next);
  };

  return { theme, setTheme: select };
}
