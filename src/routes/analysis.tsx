import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BrainCircuit, TrendingUp } from "lucide-react";
import { Shell } from "@/components/shell";
import { Bar, DemoTag, Panel, Section, Stat } from "@/components/app-ui";
import { edgeOf, pct, upcomingWindow } from "@/lib/board";

export const Route = createFileRoute("/analysis")({
  component: Analysis,
});

function Analysis() {
  const board = upcomingWindow();
  const ranked = [...board].sort((a, b) => edgeOf(b.model, b.odds) - edgeOf(a.model, a.odds));
  const featured = ranked[0];
  const avgEdge = board.length ? board.reduce((s, e) => s + edgeOf(e.model, e.odds), 0) / board.length : 0;
  const liveCount = board.filter((e) => e.status === "live").length;
  const tierOne = board.filter((e) => e.tier === 1).length;

  return (
    <Shell title="Analysis" subtitle="AI match & performance analysis" wide>
      <DemoTag>Sample board</DemoTag>

      {featured && (
        <Panel className="mt-4">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-primary">Deepest read right now</p>
          <h2 className="mt-1.5 font-display text-xl font-semibold leading-tight">
            {featured.home} vs {featured.away}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {featured.competition} · {featured.selection} · Tier {featured.tier}
          </p>
          <div className="mt-4 space-y-3">
            <div>
              <div className="flex items-baseline justify-between text-xs text-muted-foreground">
                <span>Model probability</span>
                <span className="font-mono text-foreground">{pct(featured.model, 1)}</span>
              </div>
              <Bar value={featured.model} />
            </div>
            <div>
              <div className="flex items-baseline justify-between text-xs text-muted-foreground">
                <span>Market implied</span>
                <span className="font-mono text-foreground">{pct(1 / featured.odds, 1)}</span>
              </div>
              <Bar value={1 / featured.odds} tone="accent" />
            </div>
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <TrendingUp className="size-4 text-primary" />
            <span className="font-mono font-semibold text-primary">
              {edgeOf(featured.model, featured.odds) >= 0 ? "+" : ""}
              {pct(edgeOf(featured.model, featured.odds), 1)} edge
            </span>
            <span className="text-muted-foreground">— model minus market. An estimate, never a certainty.</span>
          </p>
          <Link
            to="/match/$eventId"
            params={{ eventId: featured.id }}
            className="press mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Open Match Centre <ArrowRight className="size-4" />
          </Link>
        </Panel>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Fixtures analysed" value={String(board.length)} hint="On the current board" />
        <Stat label="Average edge" value={`${avgEdge >= 0 ? "+" : ""}${pct(avgEdge, 1)}`} hint="Model minus market" tone="primary" />
        <Stat label="Live now" value={String(liveCount)} hint="In-play reads" tone="live" />
        <Stat label="Tier 1" value={String(tierOne)} hint="Strongest agreement" tone="primary" />
      </div>

      <Section title="Model vs market, ranked" hint="Deepest positive edges first.">
        <div className="space-y-2.5">
          {ranked.slice(0, 5).map((event) => (
            <Link
              key={event.id}
              to="/match/$eventId"
              params={{ eventId: event.id }}
              className="tap-row glass block rounded-2xl p-3.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">
                  {event.home} <span className="text-muted-foreground">vs</span> {event.away}
                </p>
                <p className="font-mono text-sm text-primary">
                  {edgeOf(event.model, event.odds) >= 0 ? "+" : ""}
                  {pct(edgeOf(event.model, event.odds), 1)}
                </p>
              </div>
              <div className="mt-2">
                <Bar value={event.model} />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {event.selection} · model {pct(event.model)} · book {pct(1 / event.odds)} implied · Tier {event.tier}
              </p>
            </Link>
          ))}
        </div>
      </Section>

      {featured && (
        <Section title="What drives the featured read" hint="Form, availability, price movement and risk — from the same match data.">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Panel className="p-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <BrainCircuit className="size-4 text-primary" /> Form
              </p>
              <p className="mt-2 font-mono text-sm">
                {featured.homeShort} <span className="text-muted-foreground">{featured.formHome}</span>
              </p>
              <p className="mt-1 font-mono text-sm">
                {featured.awayShort} <span className="text-muted-foreground">{featured.formAway}</span>
              </p>
            </Panel>
            <Panel className="p-4">
              <p className="text-sm font-semibold">Availability</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                {featured.injuries.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </Panel>
            <Panel className="p-4">
              <p className="text-sm font-semibold">Price movement</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Opened {featured.movement[0]?.odds.toFixed(2)} → now {featured.odds.toFixed(2)}.{" "}
                {featured.movement.length > 1 && featured.odds >= (featured.movement[0]?.odds ?? featured.odds)
                  ? "Drifting against the selection."
                  : "Firming toward the selection."}
              </p>
            </Panel>
            <Panel className="p-4">
              <p className="text-sm font-semibold">Open risks</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                {featured.risks.map((risk) => (
                  <li key={risk}>{risk}</li>
                ))}
              </ul>
            </Panel>
          </div>
        </Section>
      )}
    </Shell>
  );
}
