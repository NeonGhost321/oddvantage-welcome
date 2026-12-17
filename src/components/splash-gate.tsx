import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { markSplashShown, splashRecentlyShown } from "@/lib/splash-gate";
import { SplashScreen, SPLASH_DURATION_MS, SPLASH_REDUCED_MS } from "@/components/splash-screen";

/** Reverse-playback window at the end of the splash (entrance played backwards). */
const REVERSE_MS = 1200;

/**
 * Full splash replayed on cold load / refresh / revisit of Landing and Home.
 * Phases: Apollo intro -> complete black -> ODDVantage -> reverse playback
 * (8.0s) -> the landing/home page fades in SIMULTANEOUSLY with disassembly,
 * so there's no blank gap between the splash exiting and the page entering.
 * Tap skips straight to the end of the reverse.
 */
export function SplashGate() {
  const navigate = useNavigate();
  const [shouldShow] = useState(() => !splashRecentlyShown());
  const [reversing, setReversing] = useState(false);
  const [gone, setGone] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!shouldShow) return;
    markSplashShown();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? SPLASH_REDUCED_MS : SPLASH_DURATION_MS;
    // Start the reverse (disassembly) at total - REVERSE_MS.
    timers.current.push(
      window.setTimeout(() => setReversing(true), Math.max(0, total - REVERSE_MS)),
    );
    // Begin navigating at the START of reverse so the target page fades in
    // while the splash disassembles — they overlap, no blank gap.
    timers.current.push(
      window.setTimeout(() => {
        navigate({ to: "/home" });
      }, Math.max(0, total - REVERSE_MS)),
    );
    // Fully unmount the splash after reverse completes.
    timers.current.push(window.setTimeout(() => setGone(true), total));
    const stash = timers.current;
    return () => stash.forEach((id) => window.clearTimeout(id));
  }, [shouldShow, navigate]);

  if (!shouldShow || gone) return null;

  const skip = () => {
    if (reversing) return;
    setReversing(true);
    navigate({ to: "/home" });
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
