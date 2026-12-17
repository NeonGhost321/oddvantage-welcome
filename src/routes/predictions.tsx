import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Plus, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { Bar, Chip, DemoTag, Empty, Panel, TierBadge } from "@/components/app-ui";
import { edgeOf, pct, type Fixture } from "@/lib/board";
import { TIERS, TIER_META, tierFixtures, type Tier } from "@/lib/insights";
import { usePrefs } from "@/lib/prefs";
import { useUI } from "@/lib/ui-store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/predictions")({
  component: Predictions,
});

function Predictions() {
  const [filter, setFilter] = useState<"all" | Tier>("all");
  const slip = usePrefs((s) => s.slip);
  const shown = filter === "all" ? TIERS : [filter];

  return (
    <Shell
      title="Prediction centre"
      subtitle="Tiers 1–4 · capped board"
      wide
      action={
        <Link to="/slip" className="press inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold">
          Slip {slip.length > 0 && <span className="font-mono text-primary">{slip.length}</span>}
        </Link>
      }
    >
      <Panel className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
            Four tiers sort selections by conviction and data quality, with a hard
            cap of four per tier. Every card shows the probability, the market
            price and the open risks.
          </p>
          <DemoTag>Sample board</DemoTag>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          <Chip active={filter === "all"} onClick={() => setFilter("all")}>All tiers</Chip>
          {TIERS.map((tier) => (
            <Chip key={tier} active={filter === tier} onClick={() => setFilter(tier)}>
              Tier {tier}
            </Chip>
          ))}
        </div>
      </Panel>

      {shown.map((tier) => {
        const picks = tierFixtures(tier);
        const meta = TIER_META[tier];
        return (
          <section key={tier} className="mt-5">
            <div className="mb-2.5 flex items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <TierBadge tier={tier} />
                  <h2 className="font-display text-lg font-semibold">{meta.title}</h2>
                </div>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">{meta.blurb}</p>
              </div>
              <span className="shrink-0 font-mono text-[0.66rem] text-muted-foreground">{picks.length}/{meta.cap}</span>
            </div>

            {picks.length === 0 ? (
              <Empty
                title="No selections in this tier"
                body="The desk has not released anything here yet. This is an empty state, not a hidden pick."
                action={{ to: "/feed", label: "Check the feed" }}
              />
            ) : (
              <div className="grid gap-2.5 md:grid-cols-2">
                {picks.map((event) => (
                  <PickRow key={event.id} event={event} />
                ))}
              </div>
            )}
          </section>
        );
      })}

      <p className="mt-6 flex items-center gap-1.5 text-[0.68rem] leading-relaxed text-muted-foreground">
        <SlidersHorizontal className="size-3.5 shrink-0 text-primary" />
        Selections are capped, never padded. If a tier has fewer than four, the
        desk did not find four it could defend.
      </p>
    </Shell>
  );
}

function PickRow({ event }: { event: Fixture }) {
  const onSlip = usePrefs((s) => s.slip.includes(event.id));
  const toggleSlip = usePrefs((s) => s.toggleSlip);
  const addXp = useUI((s) => s.addXp);
  const edge = edgeOf(event.model, event.odds);

  function handleAdd() {
    if (!onSlip) addXp(10);
    toggleSlip(event.id);
  }

  return (
    <article className="glass rounded-2xl p-4">
      <div className="flex items-center justify-between gap-2 text-[0.64rem] text-muted-foreground">
        <span className="truncate font-mono uppercase tracking-wider">
          {event.shortName} · {event.competition}
        </span>
        <span className="font-mono">{event.status === "live" ? `LIVE ${event.minute}` : event.kickoff.slice(11, 16)}</span>
      </div>

      <Link to="/match/$eventId" params={{ eventId: event.id }} className="mt-1.5 block">
        <p className="truncate font-display text-lg font-semibold">
          {event.homeShort} <span className="text-muted-foreground">vs</span> {event.awayShort}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {event.market} · <span className="text-foreground">{event.selection}</span>
        </p>
      </Link>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-surface-2 py-1.5">
          <p className="text-[0.58rem] uppercase tracking-wider text-muted-foreground">Model</p>
          <p className="font-mono text-sm text-primary">{pct(event.model)}</p>
        </div>
        <div className="rounded-lg bg-surface-2 py-1.5">
          <p className="text-[0.58rem] uppercase tracking-wider text-muted-foreground">Market</p>
          <p className="font-mono text-sm">{pct(1 / event.odds)}</p>
        </div>
        <div className="rounded-lg bg-surface-2 py-1.5">
          <p className="text-[0.58rem] uppercase tracking-wider text-muted-foreground">Edge</p>
          <p className={cn("font-mono text-sm", edge >= 0 ? "text-primary" : "text-negative")}>
            {edge >= 0 ? "+" : ""}{pct(edge, 1)}
          </p>
        </div>
      </div>

      <div className="mt-3"><Bar value={event.model} /></div>

      <div className="mt-3 flex items-center gap-2">
        <Link
          to="/match/$eventId"
          params={{ eventId: event.id }}
          className="press inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-full border border-border text-xs font-semibold"
        >
          Full read
          <ChevronRight className="size-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleAdd}
          aria-pressed={onSlip}
          className={cn(
            "press inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-full text-xs font-semibold",
            onSlip ? "bg-primary/15 text-primary ring-1 ring-primary/40" : "bg-primary text-primary-foreground",
          )}
        >
          <Plus className={cn("size-3.5 transition-transform", onSlip && "rotate-45")} />
          {onSlip ? "Added" : "Add to slip"}
        </button>
      </div>
    </article>
  );
}
