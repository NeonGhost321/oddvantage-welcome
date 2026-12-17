import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { FIXTURES, pct } from "@/lib/board";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/history")({
  component: History,
});

function History() {
  const rows = FIXTURES.filter((f) => f.status === "finished");
  const won = rows.filter((r) => r.result === "won").length;
  return (
    <Shell title="History" subtitle="Settled research">
      <div className="mb-5 grid grid-cols-3 gap-3">
        {[
          ["Settled", String(rows.length)],
          ["Landed", String(won)],
          ["Hit rate", rows.length ? pct(won / rows.length) : "—"],
        ].map(([k, v]) => (
          <div key={k} className="glass rounded-xl p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{k}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {rows.map((event) => (
          <Link
            key={event.id}
            to="/match/$eventId"
            params={{ eventId: event.id }}
            className="tap-row glass flex items-center justify-between gap-3 rounded-2xl p-4"
          >
            <div>
              <p className="font-semibold">
                {event.homeShort} {event.score?.[0]}–{event.score?.[1]} {event.awayShort}
              </p>
              <p className="text-sm text-muted-foreground">
                {event.selection} · {event.market}
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold uppercase",
                event.result === "won" ? "bg-primary/15 text-primary" : "bg-negative/15 text-negative",
              )}
            >
              {event.result}
            </span>
          </Link>
        ))}
      </div>
    </Shell>
  );
}
