import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Assistant } from "@/components/assistant";
import { byId, edgeOf, pct, SPORTS } from "@/lib/board";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/profile")({
  component: Profile,
});

function Profile() {
  const { name, sports, slip, toggleSport, toggleSlip, clearSlip } = usePrefs();
  const picks = slip.map((id) => byId(id)).filter((f) => f != null);
  const shared = new Set<string>();
  for (let i = 0; i < picks.length; i++) {
    for (let j = i + 1; j < picks.length; j++) {
      if (picks[i].sport === picks[j].sport && picks[i].competition === picks[j].competition) {
        shared.add(picks[i].competition);
      }
    }
  }

  return (
    <Shell title={name ? name : "Profile"} subtitle="Your desk">
      <section className="glass rounded-2xl p-5">
        <h2 className="font-semibold">Favourite sports</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SPORTS.map((sport) => (
            <button
              key={sport}
              type="button"
              onClick={() => toggleSport(sport)}
              className={cn(
                "press min-h-11 rounded-full border px-4 text-sm",
                sports.includes(sport) ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground",
              )}
            >
              {sport}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-4 glass rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Slip</h2>
          {picks.length > 0 && (
            <button type="button" onClick={clearSlip} className="text-xs text-muted-foreground">
              Clear
            </button>
          )}
        </div>
        {picks.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Add picks from a match. <Link to="/browse" className="text-primary">Browse the board.</Link>
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {picks.map((pick) => (
              <li key={pick.id} className="flex items-center justify-between gap-3 text-sm">
                <span>
                  {pick.homeShort}–{pick.awayShort} · {pick.selection}
                </span>
                <button type="button" className="text-xs text-muted-foreground" onClick={() => toggleSlip(pick.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        {picks.length > 1 && (
          <div className="mt-4 rounded-xl bg-surface-2 p-3 text-sm">
            <p className="font-semibold">Shared risk</p>
            {shared.size === 0 ? (
              <p className="mt-1 text-muted-foreground">These picks don’t share a competition. Still not independent — variance stacks.</p>
            ) : (
              <p className="mt-1 text-accent">
                {picks.length} picks lean on {[...shared].join(", ")}. One result can sink more than one line.
              </p>
            )}
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              Combined model {pct(picks.reduce((a, p) => a * p.model, 1), 1)} · listed edge{" "}
              {pct(picks.reduce((a, p) => a + edgeOf(p.model, p.odds), 0) / picks.length, 1)} average
            </p>
          </div>
        )}
      </section>

      <section className="mt-4">
        <Assistant seed={picks.length ? `Review this slip: ${picks.map((p) => `${p.selection} (${p.home} vs ${p.away})`).join(", ")}. What risks do they share?` : ""} />
      </section>
      <p className="mt-6 flex gap-4 text-sm">
        <Link to="/history" className="text-primary">
          Settled history
        </Link>
        <Link to="/how-to-use" className="text-primary">
          How to use
        </Link>
      </p>
    </Shell>
  );
}
