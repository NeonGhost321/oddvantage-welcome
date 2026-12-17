import { Link } from "@tanstack/react-router";
import { ChevronLeft, Star } from "lucide-react";
import { TeamCrest } from "@/components/match/crest";
import { MATCH_TABS, type MatchTab } from "@/lib/match-tabs";
import { matchMeta } from "@/lib/match-sample";
import type { Fixture } from "@/lib/board";
import { cn } from "@/lib/cn";

export function MatchHero({
  event,
  tab,
  followed,
  onToggleFollow,
}: {
  event: Fixture;
  tab: MatchTab;
  followed: boolean;
  onToggleFollow: () => void;
}) {
  const meta = matchMeta(event);
  const live = event.status === "live";
  const finished = event.status === "finished";

  return (
    <header className="glass overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <Link
          to="/feed"
          aria-label="Back to live scores"
          className="press grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-surface-2/70"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <div className="min-w-0 text-center">
          <p className="truncate font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted-foreground">
            {event.country} · {event.sport}
          </p>
          <p className="truncate font-display text-[0.95rem] font-semibold leading-tight">
            {event.competition}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleFollow}
          aria-pressed={followed}
          aria-label={followed ? `Stop following ${event.home} vs ${event.away}` : `Follow ${event.home} vs ${event.away}`}
          className={cn(
            "press grid size-10 shrink-0 place-items-center rounded-full hover:bg-surface-2/70",
            followed ? "text-primary" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Star className="size-5" fill={followed ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 px-5 pb-4 pt-5">
        <div className="flex min-w-0 flex-col items-center gap-2">
          <TeamCrest name={event.home} size="xl" />
          <p className="max-w-full truncate text-center text-[0.78rem] font-semibold">{event.home}</p>
          <p className="font-mono text-[0.58rem] uppercase tracking-wider text-muted-foreground">{event.formHome}</p>
        </div>

        <div className="px-1 pt-1 text-center">
          <p className="font-display text-[2.15rem] font-semibold leading-none tabular-nums">
            {event.score ? `${event.score[0]}–${event.score[1]}` : meta.kickoffTime}
          </p>
          <p className="mt-1.5 font-mono text-[0.58rem] uppercase tracking-wider text-muted-foreground">
            {live ? "Live" : finished ? "Full time" : meta.kickoffLabel}
          </p>
          {live && (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-live/12 px-2.5 py-1 font-mono text-[0.6rem] font-semibold text-live">
              <i className="live-dot size-1.5 rounded-full bg-live" />
              {event.minute}
            </span>
          )}
          {!live && !finished && (
            <p className="mt-2 font-mono text-[0.58rem] text-muted-foreground">{meta.venue}</p>
          )}
        </div>

        <div className="flex min-w-0 flex-col items-center gap-2">
          <TeamCrest name={event.away} size="xl" />
          <p className="max-w-full truncate text-center text-[0.78rem] font-semibold">{event.away}</p>
          <p className="font-mono text-[0.58rem] uppercase tracking-wider text-muted-foreground">{event.formAway}</p>
        </div>
      </div>

      <nav aria-label="Match Centre sections" className="flex gap-1 overflow-x-auto border-t border-border/40 px-2">
        {MATCH_TABS.map((item) => {
          const active = item.id === tab;
          return (
            <Link
              key={item.id}
              to="/match/$eventId"
              params={{ eventId: event.id }}
              search={{ tab: item.id }}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 shrink-0 items-center px-3 text-[0.76rem] font-semibold transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              {active && (
                <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-primary" aria-hidden="true" />
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
