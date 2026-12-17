/**
 * Resolve a public asset against the deployment base path.
 *
 * On the root domain (Vercel, dev) BASE_URL is "/", so this is a no-op.
 * On GitHub Pages the app is served from "/oddvantage-live/", where a plain
 * "/odd-mark.png" would resolve to the domain root and 404.
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}
