import { useRouterState } from "@tanstack/react-router";
import { useLayoutEffect, useState } from "react";
import { BrandLockup } from "@/components/logo";

/** Minimal splash-matched load sheet on route changes — never on the
 *  opening splash (/) or the landing page, where it would immediately
 *  replay after the splash gate. */
export function PageLoad() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [on, setOn] = useState(false);
  const [progress, setProgress] = useState(0);
  const [gone, setGone] = useState(true);

  useLayoutEffect(() => {
    // Splash/cinematic routes handle their own intro; skip the load sheet.
    if (pathname === "/" || pathname === "/landing" || pathname === "/welcome") {
      setOn(false);
      setGone(true);
      return;
    }

    setGone(false);
    setOn(true);
    setProgress(6);
    let value = 6;
    let finished = false;

    const tick = window.setInterval(() => {
      const cap = finished ? 100 : 90;
      value = Math.min(cap, value + Math.max(0.8, (cap - value) * 0.14));
      setProgress(value);
    }, 80);

    const finish = () => {
      finished = true;
      value = 100;
      setProgress(100);
      window.setTimeout(() => setOn(false), 140);
      window.setTimeout(() => setGone(true), 420);
    };

    const min = window.setTimeout(finish, 240);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(min);
    };
  }, [pathname]);

  if (gone) return null;

  return (
    <div
      className={on ? "load-sheet is-on" : "load-sheet"}
      style={{ ["--load" as string]: `${progress}%` }}
      role="status"
      aria-live="polite"
      aria-label={`Loading, ${Math.round(progress)} percent`}
    >
      <span className="load-glow" aria-hidden />
      <span className="load-line" aria-hidden />
      <span className="load-core">
        <span className="load-mark">
          <span className="load-ring" aria-hidden />
          <BrandLockup className="w-[7.8rem]" />
        </span>
        <span className="load-track" aria-hidden>
          <span className="load-fill" />
        </span>
        <span className="load-kicker" aria-hidden>
          Sports intelligence
        </span>
      </span>
    </div>
  );
}
