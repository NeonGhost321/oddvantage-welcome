import React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Assistant } from "@/components/assistant";
import { Panel, TierBadge } from "@/components/app-ui";
import { MatchHero } from "@/components/match/hero";
import { InfoTab } from "@/components/match/info-tab";
import { TickerTab } from "@/components/match/ticker-tab";
import { LineupsTab } from "@/components/match/lineups-tab";
import { TableTab } from "@/components/match/table-tab";
import { H2HTab } from "@/components/match/h2h-tab";
import { StatsTab } from "@/components/match/stats-tab";
import { byId, edgeOf, pct } from "@/lib/board";
import { asMatchTab, type MatchTab } from "@/lib/match-tabs";
import { usePrefs } from "@/lib/prefs";
import { getMatchPrediction, formatProb } from "@/lib/ml/prediction-client";

export const Route = createFileRoute("/match/$eventId")({
  validateSearch: (search: Record<string, unknown>) => {
    const tab = asMatchTab(search.tab);
    return tab ? { tab } : {};
  },
  component: MatchPage,
});

function AiTab({ event }: { event: NonNullable<ReturnType<typeof byId>> }) {
  const [prediction, setPrediction] = React.useState<{
    probs: [number, number, number];
    confidence: number;
    source: string;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    getMatchPrediction(event.id).then((pred) => {
      if (!cancelled) {
        setPrediction({
          probs: pred.probs,
          confidence: pred.confidence,
          source: pred.source,
        });
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [event.id]);

  const edge = edgeOf(event.model, event.odds);
  const band =
    edge >= 0.05
      ? { label: "HOLD", body: "The model edge is meaningful against the current price, with the risks below still open." }
      : edge >= 0.02
        ? { label: "TRIM", body: "A lean exists, but it is thin — size it smaller than a hold." }
        : { label: "SCRATCH", body: "The edge is too thin versus the price right now. Pass, or wait for movement." };

  const modelProb = prediction?.probs[0] ?? event.model;
  const drawProb = prediction?.probs[1] ?? (1 - event.model - 0.1);
  const awayProb = prediction?.probs[2] ?? 0.1;

  return (
    <>
      <Panel className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[0.85rem] font-semibold">AI Analysis</h2>
          <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-[0.55rem] font-semibold uppercase tracking-wider text-primary">
            {band.label}
          </span>
          {loading ? (
            <span className="text-[0.6rem] text-muted-foreground">Loading model…</span>
          ) : (
            <span className={`text-[0.6rem] font-mono ${prediction?.source === "server" ? "text-primary" : "text-muted-foreground"}`}>
              {prediction?.source === "server" ? "LIVE MODEL" : "SAMPLE DATA"}
            </span>
          )}
        </div>
        <p className="mt-2 text-[0.78rem] leading-relaxed text-muted-foreground">{event.why}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            ["Model", formatProb(modelProb)],
            ["Implied", pct(1 / event.odds, 1)],
            ["Edge", `${edge >= 0 ? "+" : ""}${pct(edge, 1)}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-surface-2/70 p-2.5">
              <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className="mt-1 font-mono text-[1rem] font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            ["Home", formatProb(modelProb)],
            ["Draw", formatProb(drawProb)],
            ["Away", formatProb(awayProb)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-surface-2/70 p-2.5">
              <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className="mt-1 font-mono text-[1rem] font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[0.75rem] leading-relaxed text-muted-foreground">
          VOLT DESK bands this {band.label}: {band.body}
        </p>
        <h3 className="mt-3 text-[0.75rem] font-semibold">Open risks</h3>
        <ul className="mt-1.5 space-y-1">
          {[...event.risks, ...event.injuries].map((risk) => (
            <li key={risk} className="flex gap-2 text-[0.72rem] leading-relaxed text-muted-foreground">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              {risk}
            </li>
          ))}
        </ul>
        <p className="mt-3 font-mono text-[0.58rem] text-muted-foreground">
          Price path: opened {event.movement[0]?.odds.toFixed(2)} → now {event.odds.toFixed(2)}. Estimates only —
          never a guarantee.
        </p>
      </Panel>
      <section className="mt-3">
        <Assistant
          seed={`Explain the ${event.selection} pick in ${event.home} vs ${event.away}. Model probability ${(modelProb * 100).toFixed(1)}%, odds ${event.odds.toFixed(2)}. Why: ${event.why}`}
        />
      </section>
    </>
  );
}

function MatchPage() {
  const { eventId } = Route.useParams();
  const search = Route.useSearch() as { tab?: MatchTab };
  const tab: MatchTab = search.tab ?? "info";
  const event = byId(eventId);
  const followed = usePrefs((s) => s.follow.includes(eventId));
  const toggleFollow = usePrefs((s) => s.toggleFollow);

  if (!event) {
    return (
      <Shell title="Missing fixture" subtitle="Not on the board">
        <div className="glass rounded-2xl p-6 text-center">
          <p className="text-[0.85rem] font-semibold">That fixture isn’t on the board.</p>
          <p className="mx-auto mt-1 max-w-xs text-[0.75rem] text-muted-foreground">
            The match may have rolled off the sample slate.
          </p>
          <Link
            to="/feed"
            className="press mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-[0.78rem] font-semibold text-primary-foreground"
          >
            Back to live scores
          </Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell
      title={`${event.homeShort} vs ${event.awayShort}`}
      subtitle={`${event.competition} · Match Centre`}
      wide
    >
      <div className="flex flex-col gap-3">
        <MatchHero event={event} tab={tab} followed={followed} onToggleFollow={() => toggleFollow(eventId)} />

        <div className="mx-auto w-full max-w-[46rem]">
          {tab === "info" && <InfoTab event={event} />}
          {tab === "ticker" && <TickerTab event={event} />}
          {tab === "lineups" && <LineupsTab event={event} />}
          {tab === "table" && <TableTab event={event} />}
          {tab === "h2h" && <H2HTab event={event} />}
          {tab === "stats" && <StatsTab event={event} />}
          {tab === "ai" && <AiTab event={event} />}
        </div>

        <div className="mx-auto flex w-full max-w-[46rem] flex-wrap items-center justify-between gap-2 px-1">
          <TierBadge tier={event.tier} />
          <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
            Sample data · not a tip
          </p>
        </div>
      </div>
    </Shell>
  );
}
