import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Shell } from "@/components/shell";
import { DemoTag, Empty, Panel, Section } from "@/components/app-ui";
import { NOTIFICATIONS } from "@/lib/insights";
import { useUI } from "@/lib/ui-store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/notifications")({
  component: Notifications,
});

function Notifications() {
  const markSeen = useUI((s) => s.markSeen);
  const markAllSeen = useUI((s) => s.markAllSeen);
  const seen = useUI((s) => s.seen);

  const unseen = NOTIFICATIONS.filter((n) => !seen.includes(n.id));

  return (
    <Shell title="Notifications" subtitle="Desk alerts & releases">
      <DemoTag>Sample board</DemoTag>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">{`${unseen.length} unread`}</span>
        {unseen.length > 0 && (
          <button
            type="button"
            onClick={() => markAllSeen(NOTIFICATIONS.map((n) => n.id))}
            className="press text-xs text-primary underline underline-offset-4"
          >
            Mark all read
          </button>
        )}
      </div>

      <Section title="All notifications" hint="Tap an item to open the page it references.">
        <div className="space-y-2.5">
          {NOTIFICATIONS.length === 0 ? (
            <Empty title="No notifications" body="Your desk is caught up." action={{ to: "/home", label: "Open the desk" }} />
          ) : (
            NOTIFICATIONS.map((n) => {
              const isSeen = seen.includes(n.id);
              const kindTone: Record<string, "primary" | "accent" | "default"> = {
                release: "primary",
                risk: "accent",
                account: "default",
                system: "default",
              };
              return (
                <Link
                  key={n.id}
                  to={n.to ?? "/home"}
                  onClick={() => markSeen(n.id)}
                  className={cn(
                    "tap-row glass flex items-center gap-3 rounded-2xl p-3.5",
                    isSeen ? "opacity-70" : "",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-xl",
                      kindTone[n.kind] === "primary" ? "bg-primary/15 text-primary" :
                      kindTone[n.kind] === "accent" ? "bg-accent/15 text-accent" :
                      "bg-surface-2 text-foreground",
                    )}
                  >
                    <ChevronRight className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <p className="block truncate text-sm font-semibold">{n.title}</p>
                    <p className="mt-0.5 block truncate text-xs text-muted-foreground">{n.body}</p>
                  </span>
                  <span className="shrink-0 font-mono text-[0.65rem] text-muted-foreground">{n.ago}</span>
                </Link>
              );
            })
          )}
        </div>
      </Section>

      <p className="mt-5 text-[0.68rem] text-center text-muted-foreground">
        Notifications reference seeded sample data only. No live feed is connected.
      </p>
    </Shell>
  );
}
