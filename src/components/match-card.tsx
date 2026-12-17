import { Link } from "@tanstack/react-router";
import { format, parseISO } from "date-fns";
import { ScrollReveal } from "@/components/scroll-reveal";
import { edgeOf, pct, type Fixture } from "@/lib/board";
import { cn } from "@/lib/cn";

const TIER: Record<Fixture["tier"], string> = {
  1: "bg-primary/15 text-primary",
  2: "bg-positive/15 text-positive",
  3: "bg-accent/15 text-accent",
  4: "bg-muted text-muted-foreground",
};

export function MatchCard({ event, index = 0 }: { event: Fixture; index?: number }) {
  const edge = edgeOf(event.model, event.odds);
  const when =
    event.status === "live"
      ? event.minute
      : event.status === "finished"
        ? "Full time"
        : format(parseISO(event.kickoff), "EEE HH:mm");

  return (
    <ScrollReveal delay={index * 40}>
    <Link
      to="/match/$eventId"
      params={{ eventId: event.id }}
      className="tap-row glass block rounded-2xl p-4"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="truncate font-mono uppercase tracking-wider">
          {event.shortName} · {event.country}
        </span>
        <span className="flex items-center gap-1.5 font-mono">
          {event.status === "live" && <i className="live-dot size-1.5 rounded-full bg-live" />}
          {when}
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold">
            {event.homeShort}
            <span className="mx-2 text-muted-foreground">
              {event.score ? `${event.score[0]}–${event.score[1]}` : "vs"}
            </span>
            {event.awayShort}
          </p>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {event.market} · {event.selection}
          </p>
        </div>
        <div className="text-right">
          <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", TIER[event.tier])}>
            Tier {event.tier}
          </span>
          <p className="mt-1 font-mono text-sm">{pct(event.model)}</p>
        </div>
      </div>
      <div className="edge-bar mt-3">
        <span style={{ width: `${Math.min(100, event.model * 100)}%` }} />
      </div>
      <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
        <span>Odds {event.odds.toFixed(2)}</span>
        <span className={edge >= 0 ? "text-primary" : "text-negative"}>
          Edge {edge >= 0 ? "+" : ""}
          {pct(edge, 1)}
        </span>
      </div>
    </Link>
    </ScrollReveal>
  );
}
