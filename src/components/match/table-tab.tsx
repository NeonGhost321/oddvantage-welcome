import { Card } from "@/components/match/info-tab";
import { StandingsTable } from "@/components/match/standings-table";
import { tableFor, matchMeta } from "@/lib/match-sample";
import type { Fixture } from "@/lib/board";

export function TableTab({ event }: { event: Fixture }) {
  const rows = tableFor(event);
  if (!rows) {
    return (
      <Card>
        <h2 className="text-[0.85rem] font-semibold">Standings</h2>
        <p className="mt-1.5 text-[0.75rem] leading-relaxed text-muted-foreground">
          {event.competition} is a knockout or tour format on the sample board — there is no league table to show.
          Past meetings sit in the H2H tab.
        </p>
      </Card>
    );
  }
  return (
    <Card>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
            {event.country} · {event.competition}
          </p>
          <h2 className="mt-0.5 text-[0.85rem] font-semibold">{matchMeta(event).season}</h2>
        </div>
        <span className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">Top 10</span>
      </div>
      <div className="mt-2">
        <StandingsTable event={event} rows={rows} />
      </div>
      <p className="mt-2 text-[0.62rem] leading-relaxed text-muted-foreground">
        League positions move with the sample board. Highlighted rows are the two clubs in this fixture.
      </p>
    </Card>
  );
}
