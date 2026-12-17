import { TeamCrest } from "@/components/match/crest";
import { Card } from "@/components/match/info-tab";
import { lineupsFor, type Lineup } from "@/lib/match-sample";
import type { Fixture } from "@/lib/board";

const ORDER = ["Goalkeeper", "Defence", "Midfield", "Attack"];

function TeamSheet({ name, lineup }: { name: string; lineup: Lineup }) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <TeamCrest name={name} size="md" />
          <p className="truncate text-[0.82rem] font-semibold">{name}</p>
        </div>
        <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[0.58rem] font-semibold text-muted-foreground">
          {lineup.formation}
        </span>
      </div>
      <div className="mt-2">
        {ORDER.map((group) => {
          const players = lineup.xi.filter((p) => p.line === group);
          if (players.length === 0) return null;
          return (
            <div key={group} className="mt-2 first:mt-0">
              <p className="font-mono text-[0.52rem] uppercase tracking-wider text-muted-foreground">{group}</p>
              <ul className="mt-1">
                {players.map((player) => (
                  <li key={`${name}-${player.number}-${player.name}`} className="flex min-h-8 items-center gap-2">
                    <span className="w-5 shrink-0 text-right font-mono text-[0.6rem] text-muted-foreground">
                      {player.number}
                    </span>
                    <span className="truncate text-[0.76rem]">{player.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mt-2 border-t border-border/30 pt-2 text-[0.62rem] leading-relaxed text-muted-foreground">
        <span className="font-mono uppercase tracking-wider">Bench</span> · {lineup.bench.join(", ")}
      </p>
    </Card>
  );
}

export function LineupsTab({ event }: { event: Fixture }) {
  const lineups = lineupsFor(event);
  if (!lineups) {
    return (
      <Card>
        <h2 className="text-[0.85rem] font-semibold">Line-ups</h2>
        <p className="mt-1.5 text-[0.75rem] leading-relaxed text-muted-foreground">
          {event.sport} line-ups are not tracked on the sample board. The Stats and H2H tabs carry the team read for
          this fixture.
        </p>
      </Card>
    );
  }
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        <TeamSheet name={event.home} lineup={lineups.home} />
        <TeamSheet name={event.away} lineup={lineups.away} />
      </div>
      <Card>
        <h2 className="text-[0.85rem] font-semibold">Availability</h2>
        {event.injuries.length === 0 ? (
          <p className="mt-1.5 text-[0.75rem] text-muted-foreground">No availability notes on the board for this fixture.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {event.injuries.map((note) => (
              <li key={note} className="flex gap-2 text-[0.72rem] leading-relaxed text-muted-foreground">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                {note}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[0.62rem] text-muted-foreground">
          Sample sheets. Confirm team news before acting on any read.
        </p>
      </Card>
    </div>
  );
}
