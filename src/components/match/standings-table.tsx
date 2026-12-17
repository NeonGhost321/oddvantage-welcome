import { Link } from "@tanstack/react-router";
import { TeamCrest } from "@/components/match/crest";
import type { Fixture } from "@/lib/board";
import type { TableRow } from "@/lib/match-sample";
import { cn } from "@/lib/cn";

export function StandingsTable({
  event,
  rows,
  compact = false,
}: {
  event: Fixture;
  rows: TableRow[];
  compact?: boolean;
}) {
  const isFixture = (club: string) => club === event.home || club === event.away;
  return (
    <div className="overflow-hidden">
      <table className="w-full border-collapse text-[0.72rem]">
        <thead>
          <tr className="border-b border-border/40 text-left font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
            <th className="w-7 py-2 pl-1 font-medium">#</th>
            <th className="py-2 font-medium">Club</th>
            <th className="w-7 py-2 text-center font-medium max-[380px]:hidden">P</th>
            <th className="w-7 py-2 text-center font-medium max-[380px]:hidden">W</th>
            <th className="w-7 py-2 text-center font-medium max-[380px]:hidden">D</th>
            <th className="w-7 py-2 text-center font-medium max-[380px]:hidden">L</th>
            <th className="w-12 py-2 text-center font-medium">F/A</th>
            <th className="w-8 py-2 text-center font-medium">GD</th>
            <th className="w-9 py-2 pr-1 text-right font-medium">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const pos = row.pos;
            const highlight = isFixture(row.club);
            return (
              <tr
                key={row.club}
                className={cn(
                  "border-b border-border/20 last:border-0",
                  highlight ? "bg-primary/[0.06]" : "",
                )}
              >
                <td className={cn("py-2 pl-1 font-mono text-[0.62rem] text-muted-foreground", highlight && "text-primary")}>
                  {pos}
                </td>
                <td className="py-1.5">
                  <div className="flex items-center gap-2">
                    <TeamCrest name={row.club} size="sm" />
                    <span className={cn("truncate font-medium", highlight ? "text-foreground" : "text-foreground/85")}>
                      {row.club}
                    </span>
                  </div>
                </td>
                <td className="py-2 text-center font-mono text-[0.62rem] text-muted-foreground max-[380px]:hidden">{row.p}</td>
                <td className="py-2 text-center font-mono text-[0.62rem] text-muted-foreground max-[380px]:hidden">{row.w}</td>
                <td className="py-2 text-center font-mono text-[0.62rem] text-muted-foreground max-[380px]:hidden">{row.d}</td>
                <td className="py-2 text-center font-mono text-[0.62rem] text-muted-foreground max-[380px]:hidden">{row.l}</td>
                <td className="py-2 text-center font-mono text-[0.62rem] text-muted-foreground">{row.gf}/{row.ga}</td>
                <td className="py-2 text-center font-mono text-[0.62rem]">
                  {row.gf - row.ga > 0 ? "+" : ""}
                  {row.gf - row.ga}
                </td>
                <td className="py-2 pr-1 text-right font-mono text-[0.68rem] font-semibold">{row.pts}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {compact && (
        <Link
          to="/match/$eventId"
          params={{ eventId: event.id }}
          search={{ tab: "table" }}
          className="press mt-2 flex min-h-11 items-center justify-center rounded-xl text-[0.75rem] font-semibold text-primary hover:bg-primary/[0.06]"
        >
          See full table
        </Link>
      )}
    </div>
  );
}

export function tablePositions(rows: TableRow[], event: Fixture) {
  return rows.filter((row) => row.club === event.home || row.club === event.away);
}
