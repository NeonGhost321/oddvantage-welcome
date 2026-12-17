import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { isAppMode } from "@/lib/app-mode";
import { markSplashShown } from "@/lib/splash-gate";
import { SplashScreen, SPLASH_DURATION_MS, SPLASH_REDUCED_MS } from "@/components/splash-screen";
import { WelcomeLanding } from "@/components/welcome-landing";

/**
 * The original / entry stays as-is. A build with VITE_STANDALONE_WELCOME=1
 * (the separate preview deployment) serves the cinematic welcome scene at /.
 */
const standalone = import.meta.env.VITE_STANDALONE_WELCOME === "1";

export const Route = createFileRoute("/")({
  component: standalone ? WelcomeLanding : Splash,
});

function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const next = isAppMode() ? "/home" : "/landing";
    const seen = sessionStorage.getItem("odd-splash");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = seen
      ? 500
      : reduced
        ? SPLASH_REDUCED_MS
        : SPLASH_DURATION_MS;
    // Play the full splash (Apollo -> black -> ODD -> disassembly).
    // Navigate at the START of reverse/disassembly so the target page
    // fades in simultaneously with the splash exiting — no blank gap.
    const id = window.setTimeout(() => {
      sessionStorage.setItem("odd-splash", "1");
      markSplashShown();
      void navigate({ to: next });
    }, delay);
    return () => window.clearTimeout(id);
  }, [navigate]);

  return (
    <button
      type="button"
      className="splash-cine fixed inset-0 z-[90] flex min-h-screen w-full items-center justify-center overflow-hidden"
      aria-label="ODD Vantage is opening. Skip"
      onClick={() => {
        sessionStorage.setItem("odd-splash", "1");
        markSplashShown();
        void navigate({ to: isAppMode() ? "/home" : "/landing" });
      }}
    >
      <SplashScreen />
    </button>
  );
}
