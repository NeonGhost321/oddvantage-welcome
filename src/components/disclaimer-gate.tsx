/**
 * Detailed disclaimer shown every time the app home loads in a browser that
 * has not accepted it yet (a new browser has no persisted acceptance).
 */

import { useState } from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { BrandLockup } from "@/components/logo";
import { usePrefs } from "@/lib/prefs";

const SECTIONS = [
  {
    title: "Estimates, never guarantees",
    body: "Model probabilities, edges, tiers and codes are estimates produced from historical data. No outcome is certain. Terms like sure win, fixed or 100% are never used here, because they are not real.",
  },
  {
    title: "Research preview, not a betting service",
    body: "This app runs on a seeded research board. It is not a live betting feed, it does not place bets, and it does not hold or transfer money. Prices shown may differ from any bookmaker.",
  },
  {
    title: "Financial risk & limits",
    body: "Betting involves real financial risk. Only stake what you can afford to lose, set deposit and time limits before you start, and never chase losses. If gambling stops being fun, seek local support services.",
  },
  {
    title: "Age & local law",
    body: "You must be of legal age for any gambling-related content in your jurisdiction, and you alone are responsible for complying with your local laws and taxes.",
  },
  {
    title: "Accounts & data on this device",
    body: "Accounts, preferences and session data are stored locally in this browser, not on a central server. Clearing site data removes them. Passwords are hashed before storage, but this is a demo account system.",
  },
  {
    title: "Sample data",
    body: "Fixtures, scores, odds and statistics are illustrative sample data from a seeded board, not a live wire. Model metrics are published honestly, including where the model trails the market.",
  },
];

export function DisclaimerGate() {
  const accepted = usePrefs((s) => s.disclaimer);
  const accept = usePrefs((s) => s.acceptDisclaimer);
  const [age, setAge] = useState(false);
  const [risk, setRisk] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (accepted) return null;

  const ready = age && risk;

  return (
    <div className="fixed inset-0 z-[92] grid place-items-center overflow-y-auto bg-[oklch(4%_0.005_260_/_84%)] p-5" role="dialog" aria-modal="true" aria-label="Disclaimer">
      <div className="glass-pane-strong my-auto w-full max-w-lg rounded-2xl p-6">
        <div className="flex flex-col items-center text-center">
          <BrandLockup className="w-32" />
          <span className="mt-4 flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-accent">
            <AlertTriangle className="size-3.5" /> Before you continue
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold">Read this first</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Shown once per browser. You will see it again whenever the app opens somewhere new.
          </p>
        </div>

        <div className={expanded ? "mt-5 space-y-3" : "mt-5 max-h-44 space-y-3 overflow-hidden"}>
          {SECTIONS.map((s) => (
            <div key={s.title} className="rounded-xl border border-border bg-background/50 p-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-primary" />
                {s.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="press mt-2 w-full rounded-lg py-1 text-xs text-primary"
        >
          {expanded ? "Show less" : "Read the full disclaimer"}
        </button>

        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} className="size-4 accent-[var(--color-primary)]" />
          I am of legal age in my jurisdiction.
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={risk} onChange={(e) => setRisk(e.target.checked)} className="size-4 accent-[var(--color-primary)]" />
          I understand these are estimates, not guarantees, and that betting carries financial risk.
        </label>

        <button
          type="button"
          disabled={!ready}
          onClick={accept}
          className="press mt-4 min-h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-40"
        >
          I understand, continue
        </button>
        <p className="mt-3 text-center text-[0.65rem] text-muted-foreground">
          Research data only · not a tip · no bets are placed by this app
        </p>
      </div>
    </div>
  );
}
