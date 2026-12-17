const STORAGE_KEY = "oddvantage.theme";
const THEME_COLOR = { dark: "#0c0e12", light: "#f4f5f7" } as const;

export type Theme = keyof typeof THEME_COLOR;

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // private mode / blocked storage — fall through to the system preference
  }
  return systemTheme();
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLOR[theme]);
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // persistence is a nicety, not a requirement
  }
}

/** Called before the first paint so a stored light theme never flashes dark. */
export function initTheme() {
  applyTheme(readTheme());
}
