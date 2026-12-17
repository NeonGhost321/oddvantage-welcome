import { useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * Direction-aware page transition: forward navigation fades/slides in,
 * going back settles in from the other direction. The wrapper is never
 * key-remounted (class toggles only), and the scroll-velocity water warp
 * is throttled: no decay loop, attributes written at most every 3rd frame,
 * and `data-warping` gates the caustic layer animation in CSS.
 */
export function PageShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const stack = useRef<string[]>([]);
  const [dir, setDir] = useState("");

  useLayoutEffect(() => {
    const trail = stack.current;
    if (trail[trail.length - 1] === pathname) return;
    if (trail.length >= 2 && trail[trail.length - 2] === pathname) {
      trail.pop();
      setDir("page-in-back");
    } else {
      trail.push(pathname);
      setDir("page-in-forward");
    }
  }, [pathname]);

  // Scroll-velocity water warp (Chromium refraction on header/dock only —
  // see the @supports block in styles.css). Throttled, no decay loop.
  useEffect(() => {
    const map = document.getElementById("warp-map");
    if (!map || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    let lastY = window.scrollY;
    let raf = 0;
    let frames = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        frames++;
        const velocity = Math.abs(window.scrollY - lastY);
        lastY = window.scrollY;
        if (velocity < 2) {
          root.style.setProperty("--warp-o", "0");
          root.dataset.warping = "0";
          return;
        }
        root.dataset.warping = "1";
        if (frames % 3 !== 0) return;
        map.setAttribute("scale", String(Math.min(12, 4 + velocity * 0.25)));
        root.style.setProperty(
          "--warp-o",
          Math.min(0.45, 0.08 + velocity * 0.01).toFixed(3),
        );
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
      root.dataset.warping = "0";
      root.style.setProperty("--warp-o", "0");
    };
  }, []);

  return (
    <div className={dir || undefined} onAnimationEnd={() => setDir("")}>
      {children}
    </div>
  );
}
