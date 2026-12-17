import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { Shell } from "@/components/shell";
import { DemoTag, Empty, Section } from "@/components/app-ui";
import { edgeOf, pct, upcomingWindow, type Fixture } from "@/lib/board";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/alerts")({
  component: Alerts,
});

type Alert = { key: string; tone: string; title: string; body: string; event: Fixture };

function Alerts() {
  const board = upcomingWindow();
  const alerts: Alert[] = [];

  for (const e of board.filter((f) => f.status === "live")) {
    alerts.push({
      key: `live-${e.id}`,
      tone: "bg-live/15 text-live border-live/30",
      title: `Live now: ${e.home} vs ${e.away}${e.minute ? ` (${e.minute})` : ""}`,
      body: `${e.selection} · model ${pct(e.model)} · edge ${edgeOf(e.model, e.odds) >= 0 ? "+" : ""}${pct(edgeOf(e.model, e.odds), 1)}`,
      event: e,
    });
  }
  for (const e of board.filter((f) => f.status === "upcoming" && edgeOf(f.model, f.odds) >= 0.06)) {
    alerts.push({
      key: `edge-${e.id}`,
      tone: "bg-primary/15 text-primary border-primary/30",
      title: `Strong edge: ${e.homeShort} vs ${e.awayShort}`,
      body: `${e.selection} · model ${pct(e.model)} vs implied ${pct(1 / e.odds)} · Tier ${e.tier}`,
      event: e,
    });
  }
  for (const e of board.filter((f) => f.status === "upcoming" && f.tier === 1)) {
    alerts.push({
      key: `tier1-${e.id}`,
      tone: "bg-accent/15 text-accent border-accent/30",
      title: `Tier 1 released: ${e.homeShort} vs ${e.awayShort}`,
      body: `${e.competition} · ${e.selection} at ${e.odds.toFixed(2)}`,
      event: e,
    });
  }
  for (const e of board.filter((f) => f.injuries.length >= 2).slice(0, 3)) {
    alerts.push({
      key: `avail-${e.id}`,
      tone: "bg-surface-2 text-muted-foreground border-border",
      title: `Availability watch: ${e.homeShort} vs ${e.awayShort}`,
      body: e.injuries[0],
      event: e,
    });
  }

  return (
    <Shell title="Alerts" subtitle="Match, prediction & risk notifications" wide>
      <DemoTag>Sample board</DemoTag>
      <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Bell className="size-4 text-primary" />
        The alerts that matter right now — live games, strong edges, Tier 1 releases and availability swings.
      </p>

      <Section title="Needs attention" hint="Newest board signals first. Tap any alert for its Match Centre.">
        {alerts.length === 0 ? (
          <Empty
            title="All quiet"
            body="No live games, strong edges or Tier 1 releases on the current board. Desk release reminders live in Notifications."
            action={{ to: "/notifications", label: "Open notifications" }}
          />
        ) : (
          <div className="space-y-2.5">
            {alerts.map((alert) => (
              <Link
                key={alert.key}
                to="/match/$eventId"
                params={{ eventId: alert.event.id }}
                className="tap-row glass block rounded-2xl p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold">{alert.title}</p>
                  <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[0.6rem] font-semibold", alert.tone)}>
                    {alert.event.status === "live" ? "Live" : `Tier ${alert.event.tier}`}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{alert.body}</p>
              </Link>
            ))}
          </div>
        )}
      </Section>

      <p className="mt-5 text-xs text-muted-foreground">
        Release reminders and desk messages are in{" "}
        <Link to="/notifications" className="text-primary">Notifications</Link>. Alerts here are research signals on sample data — never a guarantee.
      </p>
    </Shell>
  );
}
