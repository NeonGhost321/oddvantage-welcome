import React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { Search, Star } from "lucide-react";
import { Shell } from "@/components/shell";
import { TeamCrest } from "@/components/match/crest";
import { FIXTURES, type Fixture } from "@/lib/board";
import { FEED } from "@/lib/insights";
import { usePrefs } from "@/lib/prefs";
import { useUI } from "@/lib/ui-store";
import { cn } from "@/lib/cn";
import { getMatchPrediction, formatProb } from "@/lib/ml/prediction-client";
import { edgeOf } from "@/lib/board";

type View = "all" | "live" | "following";

export const Route = createFileRoute("/feed")({
  validateSearch: (search: Record<string, unknown>) => {
    const view = search.view;
    return view === "live" || view === "following" ? { view } : {};
  },
  component: Feed,
});

function statusText(event: Fixture) {
  if (event.status === "live") return { label: event.minute ?? "Live", live: true };
  if (event.status === "finished") return { label: "FT", live: false };
  return { label: format(parseISO(event.kickoff), "HH:mm"), live: false };
}

function MatchRow({ event }: { event: Fixture }) {
  const followed = usePrefs((s) => s.follow.includes(event.id));
  const toggleFollow = usePrefs((s) => s.toggleFollow);
  const status = statusText(event);
  const score = event.score;
  const [prediction, setPrediction] = React.useState<{ probs: [number, number, number]; confidence: number } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    getMatchPrediction(event.id).then((pred) => {
      if (!cancelled) setPrediction({ probs: pred.probs, confidence: pred.confidence });
    });
    return () => { cancelled = true; };
  }, [event.id]);

  const modelProb = prediction?.probs[0] ?? event.model;
  const edge = edgeOf(event.model, event.odds);

  return (
    <div className="flex items-stretch border-b border-border/25 last:border-0">
      <Link
        to="/match/$eventId"
        params={{ eventId: event.id }}
        search={{ tab: "info" }}
        className="tap-row flex min-h-[3.4rem] min-w-0 flex-1 items-center gap-3 py-2 pl-3"
        aria-label={`${event.home} vs ${event.away}, ${status.label}`}
      >
        <span
          className={cn(
            "w-8 shrink-0 text-center font-mono text-[0.62rem] font-semibold",
            status.live ? "text-primary" : "text-muted-foreground",
          )}
        >
          {status.label}
        </span>
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-2">
            <TeamCrest name={event.home} size="sm" />
            <span className="truncate text-[0.8rem] font-medium">{event.home}</span>
          </div>
          <div className="flex items-center gap-2">
            <TeamCrest name={event.away} size="sm" />
            <span className="truncate text-[0.8rem] text-muted-foreground">{event.away}</span>
          </div>
        </div>
        <div className="w-20 shrink-0 space-y-0.5 text-right font-mono text-[0.7rem] font-semibold tabular-nums">
          <div className="flex items-baseline gap-1">
            <p>{score ? score[0] : "–"}</p>
            <p className="text-[0.55rem] text-muted-foreground">{score ? score[1] : "–"}</p>
          </div>
          <div className={`text-[0.62rem] ${edge >= 0.05 ? "text-primary" : "text-muted-foreground"}`}>
            {formatProb(modelProb)}
          </div>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggleFollow(event.id)}
        aria-pressed={followed}
        aria-label={followed ? `Stop following ${event.home} vs ${event.away}` : `Follow ${event.home} vs ${event.away}`}
        className={cn(
          "press grid w-11 shrink-0 place-items-center",
          followed ? "text-primary" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Star className="size-4" fill={followed ? "currentColor" : "none"} />
      </button>
    </div>
  );
}

function CompetitionGroup({ events }: { events: Fixture[] }) {
  const first = events[0];
  return (
    <section className="glass overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-2 bg-surface-2/60 px-3 py-2">
        <p className="truncate font-mono text-[0.58rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {first.country} · {first.competition}
        </p>
        <span className="shrink-0 font-mono text-[0.55rem] text-muted-foreground">
          {events.length} {events.length === 1 ? "match" : "matches"}
        </span>
      </div>
      <div>
        {events.map((event) => (
          <MatchRow key={event.id} event={event} />
        ))}
      </div>
    </section>
  );
}

function Feed() {
  const search = Route.useSearch() as { view?: View };
  const view: View = search.view ?? "all";
  const follow = usePrefs((s) => s.follow);
  const markSeen = useUI((s) => s.markSeen);
  const seen = useUI((s) => s.seen);

  const filtered = FIXTURES.filter((event) =>
    view === "live" ? event.status === "live" : view === "following" ? follow.includes(event.id) : true,
  );

  const order = { live: 0, upcoming: 1, finished: 2 } as const;
  const sorted = [...filtered].sort(
    (a, b) => order[a.status] - order[b.status] || a.kickoff.localeCompare(b.kickoff),
  );

  const groups = new Map<string, Fixture[]>();
  for (const event of sorted) {
    const key = `${event.country}::${event.competition}`;
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }

  const views: { id: View; label: string }[] = [
    { id: "all", label: "All" },
    { id: "live", label: "Live" },
    { id: "following", label: "Following" },
  ];

  return (
    <Shell
      title="Live scores"
      subtitle="Fixtures & match centres"
      action={
        <Link
          to="/browse"
          aria-label="Find a match"
          className="press grid size-9 place-items-center rounded-full border border-border/60 bg-surface-2/40 text-muted-foreground hover-lift hover:bg-surface-2/60"
        >
          <Search className="size-4" />
        </Link>
      }
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.35rem] font-semibold tracking-tight">Today’s board</h1>
          <p className="mt-0.5 text-[0.72rem] text-muted-foreground">
            {sorted.length} fixtures · tap a match for the full centre
          </p>
        </div>
      </div>

      <nav aria-label="Score filters" className="mt-3 flex gap-1 border-b border-border/40">
        {views.map((item) => {
          const active = view === item.id;
          return (
            <Link
              key={item.id}
              to="/feed"
              search={item.id === "all" ? {} : { view: item.id }}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 items-center px-3 text-[0.78rem] font-semibold",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              {item.id === "following" && follow.length > 0 && (
                <span className="ml-1.5 rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[0.55rem] text-primary">
                  {follow.length}
                </span>
              )}
              {active && <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-primary" aria-hidden="true" />}
            </Link>
          );
        })}
      </nav>

      <div className="mt-3 space-y-3">
        {groups.size === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <Star className="mx-auto size-5 text-muted-foreground" />
            <p className="mt-2 text-[0.85rem] font-semibold">
              {view === "following" ? "No followed matches yet" : "Nothing live right now"}
            </p>
            <p className="mx-auto mt-1 max-w-xs text-[0.72rem] leading-relaxed text-muted-foreground">
              {view === "following"
                ? "Tap the star on any fixture to keep it on this list."
                : "Switch to All to see the whole sample slate."}
            </p>
            {view === "following" && (
              <Link
                to="/feed"
                className="press mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-[0.78rem] font-semibold text-primary-foreground"
              >
                Browse all fixtures
              </Link>
            )}
          </div>
        ) : (
          [...groups.values()].map((events) => <CompetitionGroup key={`${events[0].country}-${events[0].competition}`} events={events} />)
        )}
      </div>

      <section className="mt-6">
        <div className="mb-2 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[1rem] font-semibold tracking-tight">Desk releases</h2>
            <p className="mt-0.5 text-[0.68rem] text-muted-foreground">Notes and releases behind the board</p>
          </div>
        </div>
        <div className="space-y-2">
          {FEED.slice(0, 5).map((item) => {
            const isSeen = seen.includes(item.id);
            return (
              <Link
                key={item.id}
                to={item.to ?? "/home"}
                onClick={() => markSeen(item.id)}
                className={cn(
                  "tap-row glass flex items-start gap-3 rounded-2xl p-3",
                  isSeen ? "opacity-70" : "",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full font-mono text-[0.55rem] font-semibold uppercase",
                    item.kind === "release" ? "bg-primary/15 text-primary" :
                    item.kind === "model" ? "bg-accent/15 text-accent" :
                    item.kind === "news" ? "bg-positive/15 text-positive" :
                    "bg-surface-2 text-foreground",
                  )}
                >
                  {item.kind.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
                    {item.kind} · {item.meta}
                  </p>
                  <p className="mt-0.5 text-[0.78rem] font-semibold">{item.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[0.68rem] text-muted-foreground">{item.body}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <p className="mt-5 rounded-xl bg-surface-2/40 px-3 py-2.5 text-[0.6rem] leading-relaxed text-muted-foreground">
        Every fixture, score and event is illustrative sample data from a seeded board — not a live wire, not a tip,
        and not a guarantee.
      </p>
    </Shell>
  );
}
