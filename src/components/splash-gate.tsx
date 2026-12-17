import { useEffect, useRef, useState } from "react";
import { markSplashShown, splashRecentlyShown } from "@/lib/splash-gate";
import { SplashScreen, SPLASH_DURATION_MS, SPLASH_REDUCED_MS } from "@/components/splash-screen";

/** Reverse-playback window at the end of the splash (entrance played backwards). */
const REVERSE_MS = 1200;

/**
 * Full splash replayed on cold load / refresh / revisit of Landing and Home.
 * Phases: Apollo intro -> complete black -> ODDVantage -> reverse playback
 * (8.0s) -> unmounts at 9.2s so the landing/home page displays right after.
 * Tap skips straight to the end of the reverse.
 */
export function SplashGate() {
  const [shouldShow] = useState(() => !splashRecentlyShown());
  const [reversing, setReversing] = useState(false);
  const [gone, setGone] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!shouldShow) return;
    markSplashShown();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? SPLASH_REDUCED_MS : SPLASH_DURATION_MS;
    timers.current.push(
      window.setTimeout(() => setReversing(true), Math.max(0, total - REVERSE_MS)),
    );
    timers.current.push(window.setTimeout(() => setGone(true), total));
    const stash = timers.current;
    return () => stash.forEach((id) => window.clearTimeout(id));
  }, [shouldShow]);

  if (!shouldShow || gone) return null;

  const skip = () => {
    if (reversing) return;
    setReversing(true);
    timers.current.push(window.setTimeout(() => setGone(true), 300));
  };

  return (
    <button
      type="button"
      className={`splash-cine fixed inset-0 z-[90] flex min-h-screen w-full items-center justify-center overflow-hidden ${reversing ? "is-reversing" : ""}`}
      aria-label="ODD Vantage is opening. Skip"
      onClick={skip}
    >
      <SplashScreen />
    </button>
  );
}
