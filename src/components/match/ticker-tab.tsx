import { ArrowLeftRight, CircleDot, Flag, Square } from "lucide-react";
import { Card } from "@/components/match/info-tab";
import { eventsFor, matchMeta, type MatchEvent } from "@/lib/match-sample";
import type { Fixture } from "@/lib/board";
import { cn } from "@/lib/cn";

function EventIcon({ kind }: { kind: MatchEvent["kind"] }) {
  if (kind === "goal") return <CircleDot className="size-4 text-primary" />;
  if (kind === "yellow") return <Square className="size-3.5 fill-accent text-accent" />;
  if (kind === "red") return <Square className="size-3.5 fill-negative text-negative" />;
  if (kind === "sub") return <ArrowLeftRight className="size-4 text-muted-foreground" />;
  return <Flag className="size-4 text-muted-foreground" />;
}

export function TickerTab({ event }: { event: Fixture }) {
  const events = eventsFor(event);

  if (events.length === 0) {
    const meta = matchMeta(event);
    return (
      <Card>
        <div className="py-6 text-center">
          <Flag className="mx-auto size-5 text-muted-foreground" />
          <h2 className="mt-2 text-[0.85rem] font-semibold">Ticker not started</h2>
          <p className="mx-auto mt-1 max-w-xs text-[0.75rem] leading-relaxed text-muted-foreground">
            Kick-off is {meta.kickoffLabel} at {meta.kickoffTime}. Events appear here from the first whistle.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-3">
      <ol aria-label="Match timeline">
        {events.map((item) => {
          if (item.kind === "ht" || item.kind === "ft") {
            return (
              <li key={item.id} className="flex items-center gap-3 py-2.5">
                <span className="h-px flex-1 bg-border/40" aria-hidden="true" />
                <span className="shrink-0 font-mono text-[0.6rem] font-semibold uppercase tracking-wider text-primary">
                  {item.title}
                </span>
                <span className="h-px flex-1 bg-border/40" aria-hidden="true" />
              </li>
            );
          }
          return (
            <li key={item.id} className="grid grid-cols-[2.7rem_1.6rem_1fr_auto] items-start gap-2 py-2">
              <span className="mt-0.5 rounded-lg bg-surface-2 px-1 py-1 text-center font-mono text-[0.58rem] font-semibold text-muted-foreground">
                {item.minute}
              </span>
              <span className="mt-0.5 grid size-6 place-items-center">
                <EventIcon kind={item.kind} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[0.8rem] font-semibold">{item.title}</p>
                {item.detail && (
                  <p className={cn("truncate text-[0.68rem] text-muted-foreground", item.kind === "sub" && "text-positive/85")}>
                    {item.detail}
                  </p>
                )}
              </div>
              {item.score && (
                <span className="mt-0.5 rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[0.62rem] font-semibold tabular-nums">
                  {item.score[0]}–{item.score[1]}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
