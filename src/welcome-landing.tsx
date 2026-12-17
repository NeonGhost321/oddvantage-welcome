import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SplashScreen, SPLASH_DURATION_MS, SPLASH_REDUCED_MS } from "@/components/splash-screen";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";
import { subscribeScrollY } from "@/lib/scroll-hub";

/**
 * STANDALONE preview landing (separate from the original / entry).
 * Sequence: ApolloT3ch.inc -> pure black -> ODDVantage splash assembles
 * -> reverse to black -> minimal landing (greymac-style).
 * Route: /welcome
 *
 * Mobile notch behavior:
 *  - Notch width reduced by 15% on both left/right edges in mobile view.
 *  - Scroll down: notch shrinks inwards toward the middle, retracts toward
 *    the top edge of the screen until it disappears.
 *  - Scroll up: notch re-expands back out and reappears.
 *  - Driven by the shared scroll hub (rAF-throttled, single listener).
 */
export function WelcomeLanding() {
  const [phase, setPhase] = useState<"splash" | "reversing" | "landing">("splash");
  const [notchHidden, setNotchHidden] = useState(false);
  const [notchRetracted, setNotchRetracted] = useState(false);
  const [notchWidthScale, setNotchWidthScale] = useState(1);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? SPLASH_REDUCED_MS : SPLASH_DURATION_MS;
    const t1 = window.setTimeout(() => setPhase("reversing"), Math.max(0, total - 1200));
    const t2 = window.setTimeout(() => setPhase("landing"), total);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  // Notch autohide/expand driven by shared scroll hub.
  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 640px)").matches;
    let lastY = 0;
    return subscribeScrollY((y) => {
      if (!isMobile) {
        setNotchHidden(false);
        setNotchRetracted(false);
        setNotchWidthScale(1);
        lastY = y;
        return;
      }
      const movingDown = y > lastY + 4;
      const movingUp = y < lastY - 4;
      lastY = y;

      // Reduce width by 15% on both ends (scale 0.85 total on mobile).
      setNotchWidthScale(0.85);

      if (movingDown && y > 60) {
        setNotchHidden(false);
        setNotchRetracted(true); // retract toward top, disappear
      } else if (movingUp) {
        setNotchRetracted(false); // re-expand
        if (y <= 60) setNotchHidden(false);
      }
    });
  }, []);

  if (phase !== "landing") {
    return (
      <button
        type="button"
        className={cn(
          "splash-cine fixed inset-0 z-[90] flex min-h-screen w-full items-center justify-center overflow-hidden",
          phase === "reversing" && "is-reversing",
        )}
        aria-label="ODD Vantage is opening. Skip to landing"
        onClick={() => setPhase("landing")}
      >
        <SplashScreen />
      </button>
    );
  }

  return <LandingScene notchHidden={notchHidden} notchRetracted={notchRetracted} notchWidthScale={notchWidthScale} />;
}

function LandingScene({
  notchHidden,
  notchRetracted,
  notchWidthScale,
}: {
  notchHidden: boolean;
  notchRetracted: boolean;
  notchWidthScale: number;
}) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date()),
      );
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <main className="wl">
      <div className="wl-aurora" aria-hidden="true" />
      <div className="wl-grain" aria-hidden="true" />
      <div className="wl-vignette" aria-hidden="true" />

      <nav
        className={cn(
          "wl-notch",
          notchRetracted && "wl-notch--retracted",
          notchHidden && "wl-notch--hidden",
          `wl-notch--scale-${notchWidthScale}`,
        )}
        aria-label="Welcome preview"
      >
        <span className="wl-notch-links">
          <Link to="/feed">Feed</Link>
          <Link to="/research">Research</Link>
          <Link to="/models">Models</Link>
        </span>
        <img src={asset("odd-only.png")} alt="ODD" className="wl-monogram" />
        <span className="wl-notch-links wl-notch-links--right">
          <Link to="/about">About</Link>
          <Link to="/auth" className="wl-notch-contact">
            Sign in{time ? <span className="wl-notch-time">{time}</span> : null}
          </Link>
        </span>
      </nav>

      <section className="wl-center">
        <p className="wl-hairline" aria-label="ODDVantage, Sports intelligence">
          <span className="wl-name">ODDVANTAGE</span>
          <span className="wl-rule" aria-hidden="true" />
          <span className="wl-role">Sports intelligence</span>
        </p>
        <p className="wl-sub">Model probability. Read the market. Find the edge.</p>
        <Link to="/home" className="wl-enter press">
          Enter the desk
          <span aria-hidden="true">→</span>
        </Link>
      </section>

      <footer className="wl-foot">
        <p className="wl-foot-left">
          Research-driven prediction across 65,000+ matches
          <br />
          and 18 leagues — built by ApolloT3ch.
        </p>
        <p className="wl-foot-right">
          © 2026 OddVantage
          <br />
          {time ? <span className="wl-foot-time">{time}</span> : <span>Live preview</span>}
        </p>
      </footer>
    </main>
  );
}
