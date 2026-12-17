import { useLayoutEffect } from "react";

/**
 * Device profile from the live frame: root type size (existing behaviour),
 * plus CSS variables and an aspect bucket on <html> that the design system
 * uses to size the navbar, header, hero and pop-ups per display.
 * Debounced, and height-only visualViewport jitter (mobile address-bar
 * show/hide during scroll) is ignored so type does not thrash mid-scroll.
 */
export function TypeFit() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    let lastW = 0;
    let lastH = 0;
    let timer = 0;

    const apply = () => {
      const view = window.visualViewport;
      const w = Math.max(view?.width ?? window.innerWidth, 1);
      const h = Math.max(view?.height ?? window.innerHeight, 1);
      // Ignore pure height jitter from scroll-driven URL-bar changes.
      if (w === lastW && Math.abs(h - lastH) > 0 && Math.abs(h - lastH) < 180 && lastW > 0) {
        return;
      }
      lastW = w;
      lastH = h;
      const aspect = w / h;
      const content = Math.max(w - 48, 240);
      let px = content / 19;
      if (aspect < 0.56) px *= 1.06;
      else if (aspect < 0.75) px *= 1.02;
      else if (aspect > 1.7) px *= 0.86;
      else if (aspect > 1.25) px *= 0.92;
      if (h < 680) px *= 0.94;
      const cap = aspect < 0.7 ? 26 : aspect < 1.2 ? 20 : 18;
      px = Math.min(cap, Math.max(15, px)) * 0.75;
      root.style.fontSize = `${px.toFixed(2)}px`;

      // Device profile tokens for adaptive layout.
      root.style.setProperty("--app-w", `${Math.round(w)}px`);
      root.style.setProperty("--app-h", `${Math.round(h)}px`);
      root.style.setProperty("--aspect", aspect.toFixed(3));
      const bucket =
        aspect < 0.56
          ? "portrait"
          : aspect < 0.75
            ? "phone"
            : aspect < 1.2
              ? "tablet"
              : aspect < 1.7
                ? "landscape"
                : "wide";
      if (root.dataset.aspect !== bucket) root.dataset.aspect = bucket;
      root.dataset.pointer = window.matchMedia("(pointer: coarse)").matches
        ? "coarse"
        : "fine";
      root.dataset.shortHeight = h <= 500 ? "1" : "0";
    };

    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(apply, 90);
    };
    apply();
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
    };
  }, []);
  return null;
}
