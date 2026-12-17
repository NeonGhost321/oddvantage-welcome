import { useEffect } from "react";

/** Sets the root type size from the live viewport, including aspect ratio. */
export function TypeScale() {
  useEffect(() => {
    const apply = () => {
      const w = window.visualViewport?.width ?? window.innerWidth;
      const h = window.visualViewport?.height ?? window.innerHeight;
      const aspect = w / Math.max(h, 1);
      const shorter = Math.min(w, h);
      const longer = Math.max(w, h);
      let px = shorter * 0.011 + longer * 0.0065 + 8;
      if (aspect < 0.52) px *= 1.05;
      if (aspect > 1.75) px *= 0.93;
      px = Math.round(Math.min(22, Math.max(15, px)) * 10) / 10;
      document.documentElement.style.fontSize = `${px}px`;
    };
    apply();
    window.addEventListener("resize", apply);
    window.visualViewport?.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      window.visualViewport?.removeEventListener("resize", apply);
    };
  }, []);
  return null;
}
