import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type CountEl = HTMLElement & { dataset: DOMStringMap };

function animateCount(el: CountEl) {
  const target = Number(el.dataset.count ?? "0");
  const decimals = Number(el.dataset.decimals ?? "0");
  const prefix = el.dataset.prefix ?? "";
  const suffix = el.dataset.suffix ?? "";
  const duration = 1400;
  const start = performance.now();

  const tick = (now: number) => {
    const t = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * Passive listeners for the whole page: cursor → CSS vars (3D tilt), scroll →
 * progress bar, manifesto fill and reveal. Reveal is scroll-driven rather than
 * IntersectionObserver-driven because instant scroll jumps can skip an
 * observer frame and leave a section permanently invisible.
 */
export function useLandingMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pointerFrame = 0;
    let scrollFrame = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || event.pointerType === "touch") return;
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        const x = event.clientX / window.innerWidth;
        const y = event.clientY / window.innerHeight;
        root.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`);
        root.style.setProperty("--my", `${(y * 100).toFixed(2)}%`);
        root.style.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`);
        root.style.setProperty("--ry", `${((x - 0.5) * 6).toFixed(2)}deg`);
      });
    };

    const pending = new Set(
      document.querySelectorAll<HTMLElement>("[data-reveal], [data-count], [data-meter]"),
    );
    const fills = Array.from(document.querySelectorAll<HTMLElement>("[data-fill]"));

    const onScroll = () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        const vh = window.innerHeight;
        const max = root.scrollHeight - vh;
        root.style.setProperty("--scroll", String(max > 0 ? clamp(window.scrollY / max, 0, 1) : 0));
        root.dataset.scrolled = String(window.scrollY > 24);

        for (const el of pending) {
          const rect = el.getBoundingClientRect();
          // Anything at or above the fold line counts — including elements a
          // dropped frame skipped past, which would otherwise stay invisible.
          if (rect.top < vh * 0.9) {
            pending.delete(el);
            el.classList.add("in");
            if (el.dataset.count !== undefined) animateCount(el as CountEl);
            if (el.hasAttribute("data-meter")) el.dataset.on = "true";
          }
        }

        for (const el of fills) {
          const rect = el.getBoundingClientRect();
          const progress = clamp((vh * 0.88 - rect.top) / (vh * 0.55 + rect.height), 0, 1);
          el.style.setProperty("--fill", `${(progress * 100).toFixed(1)}%`);
        }
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(pointerFrame);
      cancelAnimationFrame(scrollFrame);
    };
  }, []);
}

/** Card-level 3D tilt + specular position, written straight to the node. */
export function useTilt<T extends HTMLElement>(max = 7) {
  const ref = useRef<T>(null);

  const onPointerMove = (event: ReactPointerEvent<T>) => {
    const el = ref.current;
    if (!el || event.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--tx", `${((0.5 - y) * max).toFixed(2)}deg`);
    el.style.setProperty("--ty", `${((x - 0.5) * max * 1.3).toFixed(2)}deg`);
    el.style.setProperty("--lx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--ly", `${(y * 100).toFixed(1)}%`);
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--tx", "0deg");
    el.style.setProperty("--ty", "0deg");
  };

  return { ref, onPointerMove, onPointerLeave };
}

/** Nudges a button toward the cursor. Disabled for touch and reduced motion. */
export function useMagnetic<T extends HTMLElement>(strength = 0.22) {
  const ref = useRef<T>(null);

  const onPointerMove = (event: ReactPointerEvent<T>) => {
    const el = ref.current;
    if (!el || event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
  };

  const onPointerLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return { ref, onPointerMove, onPointerLeave };
}
