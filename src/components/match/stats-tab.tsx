import { CircleDot } from "lucide-react";
import { TeamCrest } from "@/components/match/crest";
import { Card } from "@/components/match/info-tab";
import { statsFor, type StatRow } from "@/lib/match-sample";
import type { Fixture } from "@/lib/board";

function Row({ row }: { row: StatRow }) {
  const total = row.home + row.away || 1;
  const homePct = Math.max(4, Math.min(96, (row.home / total) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="w-12 font-mono text-[0.7rem] font-semibold tabular-nums">
          {row.decimals ? row.home.toFixed(row.decimals) : row.home}
          {row.suffix}
        </span>
        <span className="truncate text-[0.66rem] text-muted-foreground">{row.label}</span>
        <span className="w-12 text-right font-mono text-[0.7rem] font-semibold tabular-nums">
          {row.decimals ? row.away.toFixed(row.decimals) : row.away}
          {row.suffix}
        </span>
      </div>
      <div className="mt-1 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-surface-2/70">
        <span className="rounded-full bg-primary" style={{ width: `${homePct}%` }} />
        <span className="flex-1 rounded-full bg-accent/75" />
      </div>
    </div>
  );
}

function Group({ title, rows }: { title: string; rows: StatRow[] }) {
  return (
    <div>
      <p className="font-mono text-[0.52rem] uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="mt-2 space-y-2.5">
        {rows.map((row) => (
          <Row key={row.label} row={row} />
        ))}
      </div>
    </div>
  );
}

export function StatsTab({ event }: { event: Fixture }) {
  const stats = statsFor(event);
  const attack = stats.rows.slice(0, 4);
  const rest = stats.rows.slice(4);
  const ring = `conic-gradient(var(--color-primary) 0 ${stats.possession.home}%, color-mix(in oklab, var(--color-accent) 80%, transparent) ${stats.possession.home}% 100%)`;

  return (
    <div className="space-y-3">
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TeamCrest name={event.home} size="md" />
            <span className="font-display text-[1.05rem] font-semibold tabular-nums">{stats.possession.home}%</span>
          </div>
          <p className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">Possession</p>
          <div className="flex items-center gap-2">
            <span className="font-display text-[1.05rem] font-semibold tabular-nums">{stats.possession.away}%</span>
            <TeamCrest name={event.away} size="md" />
          </div>
        </div>
        <div className="mt-3 flex justify-center">
          <div className="relative grid size-24 place-items-center rounded-full" style={{ background: ring }}>
            <div className="grid size-[4.6rem] place-items-center rounded-full bg-surface">
              <CircleDot className="size-5 text-muted-foreground" />
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <Group title="Attack" rows={attack} />
        <div className="my-3 h-px bg-border/30" />
        <Group title="Match" rows={rest} />
        <p className="mt-3 text-[0.62rem] leading-relaxed text-muted-foreground">
          Sample match stats seeded from this fixture. The model read lives on the Info tab and AI Analysis carries
          the full case.
        </p>
      </Card>
    </div>
  );
}
