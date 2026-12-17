import { useState } from "react";
import { TeamCrest } from "@/components/match/crest";
import { Card, MeetingsSummary } from "@/components/match/info-tab";
import { h2hFor, type Meeting } from "@/lib/match-sample";
import type { Fixture } from "@/lib/board";
import { cn } from "@/lib/cn";

type Filter = "all" | "home" | "away";

function MeetingRow({ meeting }: { meeting: Meeting }) {
  const draw = meeting.homeScore === meeting.awayScore;
  const homeWin = meeting.homeScore > meeting.awayScore;
  return (
    <li className="border-b border-border/25 py-2.5 last:border-0">
      <div className="flex items-center justify-between gap-2 font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
        <span className="truncate">{meeting.competition}</span>
        <span className="shrink-0">{meeting.date}</span>
      </div>
      <div className="mt-2 grid grid-cols-[1fr_auto_auto] items-center gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <TeamCrest name={meeting.home} size="sm" />
            <span className={cn("truncate text-[0.72rem]", homeWin && "font-semibold text-foreground")}>{meeting.home}</span>
          </div>
          <div className="flex items-center gap-2">
            <TeamCrest name={meeting.away} size="sm" />
            <span className={cn("truncate text-[0.72rem]", !homeWin && !draw && "font-semibold text-foreground")}>{meeting.away}</span>
          </div>
        </div>
        <div className="space-y-1 text-right font-mono text-[0.72rem] font-semibold tabular-nums">
          <p>{meeting.homeScore}</p>
          <p>{meeting.awayScore}</p>
        </div>
        <span
          className={cn(
            "grid size-6 place-items-center rounded-full font-mono text-[0.58rem] font-bold",
            draw
              ? "bg-muted-foreground/60 text-background"
              : homeWin
                ? "bg-primary text-primary-foreground"
                : "bg-accent text-accent-foreground",
          )}
          aria-label={draw ? "Draw" : homeWin ? `${meeting.home} won` : `${meeting.away} won`}
        >
          {draw ? "D" : homeWin ? "H" : "A"}
        </span>
      </div>
    </li>
  );
}

export function H2HTab({ event }: { event: Fixture }) {
  const [filter, setFilter] = useState<Filter>("all");
  const meetings = h2hFor(event);
  const shown = meetings.filter((m) => (filter === "all" ? true : m.home === (filter === "home" ? event.home : event.away)));

  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: "H2H" },
    { id: "home", label: event.homeShort },
    { id: "away", label: event.awayShort },
  ];

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto">
        {chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setFilter(chip.id)}
            aria-pressed={filter === chip.id}
            className={cn(
              "press inline-flex min-h-9 shrink-0 items-center rounded-lg border px-3 text-[0.7rem] font-semibold",
              filter === chip.id
                ? "border-primary/50 bg-primary/15 text-primary"
                : "border-border/50 text-muted-foreground hover:text-foreground",
            )}
          >
            {filter === chip.id && "✓ "}
            {chip.label}
          </button>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <TeamCrest name={event.home} size="md" />
          <div className="text-center">
            <h2 className="text-[0.85rem] font-semibold">Last {shown.length} matches</h2>
            <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
              {filter === "all" ? "Head-to-head" : `At ${filter === "home" ? event.home : event.away}`}
            </p>
          </div>
          <TeamCrest name={event.away} size="md" />
        </div>
        <div className="mt-3">
          <MeetingsSummary event={event} meetings={shown} />
        </div>
      </Card>

      <Card className="p-3">
        <ul>
          {shown.map((meeting) => (
            <MeetingRow key={meeting.id} meeting={meeting} />
          ))}
        </ul>
        {shown.length === 0 && (
          <p className="py-4 text-center text-[0.75rem] text-muted-foreground">No meetings at that ground in the sample set.</p>
        )}
        <p className="mt-2 px-1 text-[0.6rem] leading-relaxed text-muted-foreground">
          Sample head-to-head. Form and availability carry more weight than history in the model.
        </p>
      </Card>
    </div>
  );
}
