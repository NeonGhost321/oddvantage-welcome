import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { edgeOf, pct, upcomingWindow } from "@/lib/board";

export const Route = createFileRoute("/research")({
  component: Research,
});

function Research() {
  const rows = upcomingWindow().slice().sort((a, b) => edgeOf(b.model, b.odds) - edgeOf(a.model, a.odds));
  return (
    <Shell title="Research Gate" subtitle="Why the number moved">
      <p className="mb-5 max-w-2xl text-sm text-muted-foreground">
        Each row is a model probability set next to the market. A positive edge means the price looks generous. It is still an estimate.
      </p>
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          { to: "/models", label: "Model Lab" },
          { to: "/volt-desk", label: "VOLT DESK" },
          { to: "/analysis", label: "Analysis" },
          { to: "/alerts", label: "Alerts" },
          { to: "/selections", label: "Selections" },
        ].map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="press inline-flex min-h-9 items-center rounded-full border border-border bg-surface px-3.5 text-xs font-semibold hover-lift"
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="space-y-3">
        {rows.map((event) => {
          const edge = edgeOf(event.model, event.odds);
          return (
            <Link
              key={event.id}
              to="/match/$eventId"
              params={{ eventId: event.id }}
              className="tap-row glass block rounded-2xl p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">
                  {event.home} vs {event.away}
                </p>
                <p className={edge >= 0 ? "font-mono text-sm text-primary" : "font-mono text-sm text-negative"}>
                  {edge >= 0 ? "+" : ""}
                  {pct(edge, 1)} edge
                </p>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {event.selection} · model {pct(event.model)} · book {pct(1 / event.odds)} implied
              </p>
              <p className="mt-2 text-sm leading-relaxed">{event.why}</p>
            </Link>
          );
        })}
      </div>
    </Shell>
  );
}
