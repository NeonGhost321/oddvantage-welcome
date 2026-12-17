import { Link } from "@tanstack/react-router";
import { Clock, CloudSun, MapPin, User, X } from "lucide-react";
import { TeamCrest } from "@/components/match/crest";
import { IntelGrid } from "@/components/match/intel";
import { weatherFor } from "@/lib/match-detail";
import { StandingsTable, tablePositions } from "@/components/match/standings-table";
import {
  h2hFor,
  h2hSummary,
  matchMeta,
  pollFor,
  tableFor,
} from "@/lib/match-sample";
import { edgeOf, pct, type Fixture } from "@/lib/board";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/cn";

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("glass rounded-2xl p-4", className)}>{children}</section>;
}

function WinPoll({ event }: { event: Fixture }) {
  const base = pollFor(event);
  const myVote = usePrefs((s) => s.votes[event.id]);
  const vote = usePrefs((s) => s.vote);
  const counts = {
    home: base.home + (myVote === "home" ? 1 : 0),
    draw: base.draw + (myVote === "draw" ? 1 : 0),
    away: base.away + (myVote === "away" ? 1 : 0),
  };
  const total = counts.home + counts.draw + counts.away;

  const options = [
    { id: "home" as const, label: event.homeShort, name: event.home },
    { id: "draw" as const, label: "Draw", name: "Draw" },
    { id: "away" as const, label: event.awayShort, name: event.away },
  ];

  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[0.85rem] font-semibold">Who will win?</h2>
        <span className="font-mono text-[0.6rem] text-muted-foreground">{base.total.toLocaleString()} votes</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {options.map((opt) => {
          const active = myVote === opt.id;
          const share = Math.round((counts[opt.id] / total) * 100);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => vote(event.id, opt.id)}
              aria-pressed={active}
              className={cn(
                "press flex min-h-[6rem] flex-col items-center justify-center gap-2 rounded-2xl border px-1 py-3 transition-colors",
                active
                  ? "border-primary/60 bg-primary/[0.08]"
                  : "border-transparent hover:border-border/60 hover:bg-surface-2/50",
              )}
            >
              {opt.id === "draw" ? (
                <span className="grid size-12 place-items-center rounded-full bg-surface-2 text-muted-foreground">
                  <X className="size-4" />
                </span>
              ) : (
                <TeamCrest name={opt.name} size="lg" />
              )}
              <span className="max-w-full truncate text-[0.7rem] font-semibold">{opt.label}</span>
              <span className="font-mono text-[0.62rem] text-muted-foreground">{share}%</span>
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-center font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
        {myVote ? "Your vote is saved on this device" : "Sample poll · one vote per device"}
      </p>
    </Card>
  );
}

function Facts({ event }: { event: Fixture }) {
  const meta = matchMeta(event);
  const weather = weatherFor(event);
  const rows = [
    {
      icon: Clock,
      label: "Kick-off",
      value: `${meta.kickoffLabel}, ${meta.kickoffTime}`,
    },
    { icon: User, label: "Referee", value: meta.referee },
    { icon: MapPin, label: "Venue", value: meta.venue },
    {
      icon: CloudSun,
      label: "Conditions",
      value: `${weather.condition} · ${weather.tempC}°C${weather.windKph ? ` · ${weather.windKph} km/h` : ""}`,
    },
  ];
  return (
    <Card>
      <dl className="divide-y divide-border/30">
        {rows.map((row) => (
          <div key={row.label} className="flex min-h-12 items-center gap-3 py-2 first:pt-0 last:pb-1">
            <row.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">{row.label}</dt>
              <dd className="truncate text-[0.8rem] font-semibold">{row.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function TableSnippet({ event }: { event: Fixture }) {
  const rows = tableFor(event);
  if (!rows) {
    return (
      <Card>
        <h2 className="text-[0.85rem] font-semibold">Standings</h2>
        <p className="mt-1.5 text-[0.75rem] leading-relaxed text-muted-foreground">
          {event.competition} runs as a bracket on the sample board, so there is no league table here. The H2H tab
          holds previous meetings.
        </p>
      </Card>
    );
  }
  const snippet = tablePositions(rows, event).sort((a, b) => a.pos - b.pos);
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
            {event.country} · {event.competition}
          </p>
          <h2 className="mt-0.5 text-[0.85rem] font-semibold">{matchMeta(event).season}</h2>
        </div>
        <span className="rounded-full bg-surface-2 px-2 py-1 font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
          Table
        </span>
      </div>
      <div className="mt-2">
        <StandingsTable event={event} rows={snippet} compact />
      </div>
    </Card>
  );
}

export function MeetingsSummary({ event, meetings }: { event: Fixture; meetings: ReturnType<typeof h2hFor> }) {
  const summary = h2hSummary(event, meetings);
  const total = meetings.length || 1;
  const pieces = [
    { key: "home", value: summary.home, label: "Won", tone: "bg-primary text-primary-foreground" },
    { key: "draw", value: summary.draw, label: "Drawn", tone: "bg-muted-foreground/70 text-background" },
    { key: "away", value: summary.away, label: "Won", tone: "bg-accent text-accent-foreground" },
  ];
  return (
    <div>
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-surface-2">
        {summary.home > 0 && <span className="bg-primary" style={{ width: `${(summary.home / total) * 100}%` }} />}
        {summary.draw > 0 && (
          <span className="bg-muted-foreground/60" style={{ width: `${(summary.draw / total) * 100}%` }} />
        )}
        {summary.away > 0 && <span className="bg-accent" style={{ width: `${(summary.away / total) * 100}%` }} />}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {pieces.map((piece, index) => (
          <div key={piece.key} className={cn("text-center", index === 1 && "border-x border-border/30")}>
            <span className={cn("inline-grid size-8 place-items-center rounded-lg font-mono text-[0.75rem] font-semibold", piece.tone)}>
              {piece.value}
            </span>
            <p className="mt-1 text-[0.66rem] font-medium">{piece.label}</p>
            <p className="font-mono text-[0.58rem] text-muted-foreground">{Math.round((piece.value / total) * 100)}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LastMeetings({ event }: { event: Fixture }) {
  const meetings = h2hFor(event);
  return (
    <Card>
      <div className="flex items-center justify-between">
        <TeamCrest name={event.home} size="md" />
        <div className="text-center">
          <h2 className="text-[0.85rem] font-semibold">Last {meetings.length} matches</h2>
          <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">Head-to-head</p>
        </div>
        <TeamCrest name={event.away} size="md" />
      </div>
      <div className="mt-3">
        <MeetingsSummary event={event} meetings={meetings} />
      </div>
      <Link
        to="/match/$eventId"
        params={{ eventId: event.id }}
        search={{ tab: "h2h" }}
        className="press mt-2 flex min-h-11 items-center justify-center rounded-xl text-[0.75rem] font-semibold text-primary hover:bg-primary/[0.06]"
      >
        See all H2H
      </Link>
    </Card>
  );
}

function VoltRead({ event }: { event: Fixture }) {
  const edge = edgeOf(event.model, event.odds);
  const onSlip = usePrefs((s) => s.slip.includes(event.id));
  const toggle = usePrefs((s) => s.toggleSlip);
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 className="text-[0.85rem] font-semibold">VOLT read</h2>
        <span className="rounded-full border border-accent/40 px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-wider text-accent">
          Sample model
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          ["Model", pct(event.model, 1)],
          ["Implied", pct(1 / event.odds, 1)],
          ["Edge", `${edge >= 0 ? "+" : ""}${pct(edge, 1)}`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-surface-2/70 p-2.5">
            <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">{label}</p>
            <p className="mt-1 font-mono text-[1rem] font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[0.78rem]">
        {event.market}: <span className="font-semibold">{event.selection}</span> at {event.odds.toFixed(2)}
      </p>
      <p className="mt-1 text-[0.72rem] leading-relaxed text-muted-foreground">{event.why}</p>
      <button
        type="button"
        onClick={() => toggle(event.id)}
        className="press mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-primary text-[0.8rem] font-semibold text-primary-foreground"
      >
        {onSlip ? "Remove from slip" : "Add to slip"}
      </button>
      <p className="mt-2 text-center font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
        Estimates, never a guarantee
      </p>
    </Card>
  );
}

export function InfoTab({ event }: { event: Fixture }) {
  return (
    <div className="space-y-3">
      <WinPoll event={event} />
      <Facts event={event} />
      <VoltRead event={event} />
      <IntelGrid event={event} />
      <TableSnippet event={event} />
      <LastMeetings event={event} />
    </div>
  );
}
