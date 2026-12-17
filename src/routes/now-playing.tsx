import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { FIXTURES } from "@/lib/board";

export const Route = createFileRoute("/now-playing")({
  component: NowPlaying,
});

function NowPlaying() {
  const live = FIXTURES.filter((f) => f.status === "live");
  return (
    <Shell title="Now playing" subtitle="In play">
      {live.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing is in play on the board.</p>
      ) : (
        <ul className="space-y-3">
          {live.map((event) => (
            <li key={event.id}>
              <Link
                to="/match/$eventId"
                params={{ eventId: event.id }}
                className="tap-row glass block rounded-2xl p-4"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-mono uppercase tracking-wider">{event.competition}</span>
                  <span className="flex items-center gap-1.5 text-live">
                    <i className="live-dot size-1.5 rounded-full bg-live" />
                    {event.minute}
                  </span>
                </div>
                <p className="mt-2 font-display text-xl font-semibold">
                  {event.home} {event.score?.[0] ?? 0}–{event.score?.[1] ?? 0} {event.away}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {event.market} · {event.selection}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}
