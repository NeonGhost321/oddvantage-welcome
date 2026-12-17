import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { Shell } from "@/components/shell";
import { DemoTag, Empty, Section, Stat } from "@/components/app-ui";
import { byId, edgeOf, pct, upcomingWindow } from "@/lib/board";
import { usePrefs } from "@/lib/prefs";

export const Route = createFileRoute("/selections")({
  component: Selections,
});

function Selections() {
  const slip = usePrefs((s) => s.slip);
  const toggle = usePrefs((s) => s.toggleSlip);
  const clearSlip = usePrefs((s) => s.clearSlip);
  const held = slip.map((id) => byId(id)).filter(Boolean);
  const combined = held.length ? held.reduce((acc, e) => acc * (e?.model ?? 1), 1) : 0;
  const avgEdge = held.length
    ? held.reduce((acc, e) => acc + (e ? edgeOf(e.model, e.odds) : 0), 0) / held.length
    : 0;
  const suggestions = [...upcomingWindow()]
    .sort((a, b) => edgeOf(b.model, b.odds) - edgeOf(a.model, a.odds))
    .filter((e) => !slip.includes(e.id))
    .slice(0, 3);

  return (
    <Shell title="Selections" subtitle="Manage held predictions" wide>
      <DemoTag>Sample board</DemoTag>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <Stat label="Held" value={String(held.length)} hint="Selections in slip" tone="primary" />
        <Stat label="Combined prob." value={held.length ? pct(combined, 1) : "—"} hint="If every pick lands" tone="accent" />
        <Stat label="Average edge" value={held.length ? `${avgEdge >= 0 ? "+" : ""}${pct(avgEdge, 1)}` : "—"} hint="Model minus market" />
      </div>

      <Section
        title="Held selections"
        hint="Review, remove, or open any pick in its Match Centre."
        action={
          held.length > 0 ? (
            <button type="button" onClick={clearSlip} className="press text-xs font-medium text-negative">
              Clear all
            </button>
          ) : undefined
        }
      >
        {held.length === 0 ? (
          <Empty
            title="No selections held"
            body="Add picks from the tier board or the suggestions below. Held selections are stored on this device only."
            action={{ to: "/predictions", label: "Browse predictions" }}
          />
        ) : (
          <div className="space-y-2.5">
            {held.map((event) =>
              event ? (
                <div key={event.id} className="glass flex items-center gap-3 rounded-2xl p-3.5">
                  <Link to="/match/$eventId" params={{ eventId: event.id }} className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {event.home} <span className="text-muted-foreground">vs</span> {event.away}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {event.selection} · {event.odds.toFixed(2)} · Tier {event.tier}
                    </span>
                  </Link>
                  <span className="shrink-0 text-right">
                    <span className="block font-mono text-sm text-primary">{pct(event.model)}</span>
                    <span className="block font-mono text-[0.66rem] text-muted-foreground">
                      {edgeOf(event.model, event.odds) >= 0 ? "+" : ""}
                      {pct(edgeOf(event.model, event.odds), 1)} edge
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => toggle(event.id)}
                    aria-label={`Remove ${event.home} vs ${event.away} from selections`}
                    className="press grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : null,
            )}
          </div>
        )}
      </Section>

      {suggestions.length > 0 && (
        <Section title="Suggested additions" hint="Deepest current edges not yet held.">
          <div className="space-y-2.5">
            {suggestions.map((event) => (
              <div key={event.id} className="glass flex items-center gap-3 rounded-2xl p-3.5">
                <Link to="/match/$eventId" params={{ eventId: event.id }} className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {event.home} <span className="text-muted-foreground">vs</span> {event.away}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {event.selection} · Tier {event.tier}
                  </span>
                </Link>
                <span className="shrink-0 font-mono text-sm text-primary">
                  {edgeOf(event.model, event.odds) >= 0 ? "+" : ""}
                  {pct(edgeOf(event.model, event.odds), 1)}
                </span>
                <button
                  type="button"
                  onClick={() => toggle(event.id)}
                  aria-label={`Add ${event.home} vs ${event.away} to selections`}
                  className="press grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </Section>
      )}

      <p className="mt-5 text-xs text-muted-foreground">
        Combined probability multiplies every held model % — it falls fast as selections grow. Review correlated picks in{" "}
        <Link to="/volt-desk" className="text-primary">VOLT DESK</Link>.
      </p>
    </Shell>
  );
}
