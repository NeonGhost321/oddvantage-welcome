let shownAt = 0;

/** Remember when the splash last played in this tab session (resets on reload). */
export function markSplashShown() {
  shownAt = Date.now();
}

export function splashRecentlyShown(windowMs = 12000) {
  return shownAt > 0 && Date.now() - shownAt < windowMs;
}
