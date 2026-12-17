/**
 * First-run onboarding after sign-up: a step-by-step personalisation
 * questionnaire that spotlights the area of the screen it is talking about.
 */

import { useLayoutEffect, useMemo, useState } from "react";
import { ArrowRight, Bell, Check, ChevronLeft, Sparkles, X } from "lucide-react";
import { FIXTURES } from "@/lib/board";
import { cn } from "@/lib/cn";

const SPORTS = ["Football", "Basketball", "Tennis", "Golf", "NFL", "Ice hockey", "Cricket", "MMA"];

type Props = {
  name: string;
  onDone: (data: { sport: string; club: string; alerts: boolean }) => void;
};

export function Onboarding({ name, onDone }: Props) {
  const [step, setStep] = useState(0);
  const [sport, setSport] = useState<string | null>(null);
  const [club, setClub] = useState<string | null>(null);
  const [alerts, setAlerts] = useState(true);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const clubs = useMemo(() => {
    const all = Array.from(new Set(FIXTURES.flatMap((f) => [f.home, f.away]))).sort();
    return all.slice(0, 12);
  }, []);

  const steps = [
    {
      key: "welcome",
      title: `Welcome, ${name || "friend"}`,
      body: "Two quick questions and your board is ready. Each step highlights where to look.",
      target: null as string | null,
    },
    {
      key: "sport",
      title: "Which sport do you follow most?",
      body: "Your feed and research gate will lead with this sport.",
      target: "sports",
    },
    {
      key: "club",
      title: "Pick a club to keep an eye on",
      body: "Its matches get pinned to the top of your board.",
      target: "clubs",
    },
    {
      key: "alerts",
      title: "Match alerts",
      body: "Get a nudge when a followed match goes live or a line moves sharply.",
      target: "alerts",
    },
    {
      key: "done",
      title: "All set",
      body: "Your dock sits at the bottom: Feed, Home and Research Gate. Swipe it to move between pages, hold it to summon Vantage.",
      target: "dock",
    },
  ] as const;

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const canAdvance =
    current.key === "sport" ? Boolean(sport) : current.key === "club" ? Boolean(club) : true;

  // Track the highlighted element's position.
  useLayoutEffect(() => {
    if (!current.target) {
      setRect(null);
      return;
    }
    const update = () => {
      const el = document.querySelector(`[data-onboard="${current.target}"]`);
      setRect(el ? el.getBoundingClientRect() : null);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true, capture: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, { capture: true });
    };
  }, [current.target, step]);

  function finish() {
    onDone({ sport: sport ?? "Football", club: club ?? "", alerts });
  }

  return (
    <div className="fixed inset-0 z-[95]" role="dialog" aria-modal="true" aria-label="Onboarding">
      {/* Dimmer with spotlight hole */}
      {rect ? (
        <div
          className="pointer-events-none fixed rounded-2xl border-2 border-primary/80 transition-all duration-300"
          style={{
            top: rect.top - 8,
            left: rect.left - 8,
            width: rect.width + 16,
            height: rect.height + 16,
            boxShadow: "0 0 0 9999px oklch(4% 0.005 260 / 78%)",
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-[oklch(4%_0.005_260_/_78%)]" />
      )}

      {/* Instruction card */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center p-5 pb-28">
        <div className="pointer-events-auto glass-pane-strong w-full max-w-md rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-primary">
              <Sparkles className="size-3.5" />
              Step {step + 1} of {steps.length}
            </span>
            <button
              type="button"
              onClick={finish}
              aria-label="Skip onboarding"
              className="press grid size-8 place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <h2 className="mt-3 font-display text-xl font-semibold">{current.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{current.body}</p>

          {current.key === "sport" && (
            <div data-onboard="sports" className="mt-4 flex flex-wrap gap-2">
              {SPORTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSport(s)}
                  className={cn(
                    "press min-h-9 rounded-full border px-3 text-sm",
                    sport === s
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background/60 text-muted-foreground",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {current.key === "club" && (
            <div data-onboard="clubs" className="mt-4 grid max-h-40 grid-cols-2 gap-2 overflow-auto">
              {clubs.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setClub(c)}
                  className={cn(
                    "press min-h-9 truncate rounded-lg border px-2.5 text-left text-sm",
                    club === c
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-background/60 text-muted-foreground",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {current.key === "alerts" && (
            <button
              type="button"
              data-onboard="alerts"
              role="switch"
              aria-checked={alerts}
              onClick={() => setAlerts((v) => !v)}
              className="mt-4 flex w-full items-center justify-between rounded-xl border border-border bg-background/60 p-3 text-sm"
            >
              <span className="flex items-center gap-2">
                <Bell className="size-4 text-primary" /> Match alerts
              </span>
              <span
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  alerts ? "bg-primary" : "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-5 rounded-full bg-background transition-all",
                    alerts ? "left-[1.4rem]" : "left-0.5",
                  )}
                />
              </span>
            </button>
          )}

          {current.key === "done" && (
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <Check className="size-4 text-positive" /> Sport: {sport ?? "Football"}
              </p>
              <p className="flex items-center gap-2">
                <Check className="size-4 text-positive" /> Club: {club || "None picked"}
              </p>
              <p className="flex items-center gap-2">
                <Check className="size-4 text-positive" /> Alerts: {alerts ? "On" : "Off"}
              </p>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="press flex min-h-10 items-center gap-1 rounded-full px-3 text-sm text-muted-foreground disabled:opacity-30"
            >
              <ChevronLeft className="size-4" /> Back
            </button>
            <div className="flex items-center gap-1.5">
              {steps.map((_, i) => (
                <span
                  key={i}
                  className={cn("h-1.5 rounded-full transition-all", i === step ? "w-5 bg-primary" : "w-1.5 bg-muted")}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => (isLast ? finish() : setStep((s) => s + 1))}
              disabled={!canAdvance}
              className="press flex min-h-10 items-center gap-1 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-40"
            >
              {isLast ? "Enter" : "Next"} <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
