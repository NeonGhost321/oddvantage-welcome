import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BrandLockup } from "@/components/logo";
import { usePrefs } from "@/lib/prefs";

export const Route = createFileRoute("/disclaimer")({
  component: Disclaimer,
});

const LINES = [
  "No selection, tier or code is a guarantee. Terms like sure win, fixed or 100% are never used here, because they are not real.",
  "This preview runs on a seeded research board. It is not a live betting feed and it does not place bets.",
  "Betting involves financial risk. Only ever stake what you can afford to lose, and set limits before you start.",
  "You must be of legal age in your jurisdiction, and you are responsible for complying with your local laws.",
];

function Disclaimer() {
  const navigate = useNavigate();
  const accept = usePrefs((s) => s.acceptDisclaimer);
  const [age, setAge] = useState(false);
  const [risk, setRisk] = useState(false);

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-splash px-5 py-10 text-foreground">
      <div className="aurora pointer-events-none absolute inset-0 opacity-70" />
      <div className="relative mx-auto w-full max-w-lg">
        <BrandLockup className="mb-6 w-36" />
        <h1 className="font-display text-3xl font-semibold">Before you enter</h1>
        <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
          {LINES.map((line) => (
            <li key={line} className="glass rounded-xl p-3">{line}</li>
          ))}
        </ul>
        <label className="mt-5 flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} />
          I am 18 or over.
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={risk} onChange={(e) => setRisk(e.target.checked)} />
          I understand these are estimates, not guarantees.
        </label>
        <button
          type="button"
          disabled={!age || !risk}
          onClick={() => {
            accept();
            void navigate({ to: "/home" });
          }}
          className="press mt-4 min-h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-40"
        >
          Continue
        </button>
      </div>
    </main>
  );
}
