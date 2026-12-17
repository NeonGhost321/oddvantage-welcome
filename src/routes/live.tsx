import { createFileRoute, Link } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { FIXTURES } from "@/lib/board";

export const Route = createFileRoute("/live")({
  component: Live,
});

function Live() {
  const [tick, setTick] = useState(0);
  const live = FIXTURES.filter((f) => f.status === "live");

  return (
    <Shell title="Live" subtitle="In play">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Research board · refreshes when you ask</p>
        <button
          type="button"
          className="press inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm"
          onClick={() => setTick((n) => n + 1)}
        >
          <RefreshCw className="size-4" />
          Refresh
        </button>
      </div>
      {live.length === 0 ? (
        <p>No games live now.</p>
      ) : (
        <div className="space-y-3" key={tick}>
          {live.map((event) => (
            <Link
              key={event.id}
              to="/match/$eventId"
              params={{ eventId: event.id }}
              className="tap-row glass block rounded-2xl p-4"
            >
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {event.competition}
                  {event.country ? ` · ${event.country}` : ""}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-live">
                  <i className="live-dot size-1.5 rounded-full bg-live" />
                  LIVE {event.minute}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <p className="font-display text-lg font-semibold">{event.home}</p>
                <p className="font-mono text-2xl font-semibold">
                  {event.score?.[0]}–{event.score?.[1]}
                </p>
                <p className="text-right font-display text-lg font-semibold">{event.away}</p>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Model still leans {event.selection} · {event.market}
              </p>
            </Link>
          ))}
        </div>
      )}
    </Shell>
  );
}
