import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { isAppMode } from "@/lib/app-mode";
import { markSplashShown } from "@/lib/splash-gate";
import { SplashScreen, SPLASH_DURATION_MS, SPLASH_REDUCED_MS } from "@/components/splash-screen";
import { WelcomeLanding } from "@/components/welcome-landing";
import { START } from "@/components/start";

/**
 * The original / entry is now START. A build with VITE_STANDALONE_WELCOME=1
 * (the separate preview deployment) serves the cinematic welcome scene at /welcome.
 */
const standalone = import.meta.env.VITE_STANDALONE_WELCOME === "1";

export const Route = createFileRoute("/")({
  component: START,
});
