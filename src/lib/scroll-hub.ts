/**
 * Single passive scroll hub: one window listener + rAF throttle shared by
 * every subscriber (dock shrink, header morph, warp). Replaces the three
 * independent global listeners the app used to have.
 */
type Listener = (y: number) => void;

const listeners = new Set<Listener>();
let started = false;
let raf = 0;
let lastY = 0;

function dispatch() {
  raf = 0;
  const y = window.scrollY;
  for (const fn of listeners) fn(y);
}

function onScroll() {
  if (raf) return;
  raf = window.requestAnimationFrame(dispatch);
}

export function subscribeScrollY(fn: Listener): () => void {
  listeners.add(fn);
  if (!started) {
    started = true;
    lastY = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  fn(window.scrollY);
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && started) {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      started = false;
    }
  };
}

export function scrollDelta(): number {
  const d = window.scrollY - lastY;
  lastY = window.scrollY;
  return d;
}
