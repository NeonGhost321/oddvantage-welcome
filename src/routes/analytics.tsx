import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Shell } from "@/components/shell";
import { Bar, Chip, DemoTag, Empty, Panel, Section, Stat, TierBadge } from "@/components/app-ui";
import { FIXTURES, edgeOf, pct, upcomingWindow } from "@/lib/board";
import { TIERS, tierFixtures } from "@/lib/insights";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/analytics")({
  component: Analytics,
});

function Analytics() {
  const board = upcomingWindow();
  const slip = usePrefs((s) => s.slip);

  const byTier = TIERS.map((tier) => ({
    tier,
    picks: tierFixtures(tier),
  }));

  const totalEdge = board.reduce((acc, f) => acc + edgeOf(f.model, f.odds), 0);
  const avgEdge = board.length ? totalEdge / board.length : 0;
  const positiveEdge = board.filter((f) => edgeOf(f.model, f.odds) > 0).length;
  const finished = FIXTURES.filter((f) => f.status === "finished");

  return (
    <Shell title="Analytics" subtitle="Model read, sample data">
      <DemoTag>Sample board</DemoTag>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Board coverage" value={String(board.length)} hint="Non-finished fixtures" />
        <Stat label="Average edge" value={`${avgEdge >= 0 ? "+" : ""}${pct(avgEdge, 1)}`} hint="Model minus implied" tone={avgEdge >= 0 ? "primary" : "negative"} />
        <Stat label="Positive edge" value={`${positiveEdge}/${board.length}`} hint="Model above market" />
        <Stat label="On your slip" value={String(slip.length)} hint="Selections held" />
      </div>

      <Section title="Edge by tier" hint="Four tiers, capped at four selections each.">
        <div className="space-y-3">
          {byTier.map(({ tier, picks }) => {
            const tierEdge = picks.length
              ? picks.reduce((acc, f) => acc + edgeOf(f.model, f.odds), 0) / picks.length
              : 0;
            const metaEdge = edgeOf(0.5, 2.0);
            return (
              <Panel key={tier} className="p-4">
                <div className="flex items-end justify-between gap-3 mb-3">
                  <div>
                    <TierBadge tier={tier} />
                    <p className="mt-1 text-xs font-semibold">{picks.length} / 4 released</p>
                  </div>
                  <span className="font-mono text-sm">{tierEdge >= 0 ? "+" : ""}{pct(tierEdge, 1)}</span>
                </div>
                <Bar value={tierEdge} tone={tierEdge >= 0 ? "primary" : "negative"} />
              </Panel>
            );
          })}
        </div>
      </Section>

      <Section title="Finished results (sample)" hint="Illustrative outcomes only — not measured performance.">
        <div className="space-y-2">
          {finished.length === 0 ? (
            <Empty title="No finished results" body="The seeded board has no finished fixtures yet." action={{ to: "/predictions", label: "Open the board" }} />
          ) : (
            finished.map((f) => (
              <div key={f.id} className="tap-row glass flex items-center gap-3 rounded-2xl p-3.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{f.homeShort} vs {f.awayShort}</p>
                  <p className="truncate text-xs text-muted-foreground">{f.competition} · {f.market}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm text-primary">{f.selection}</p>
                  <p className={cn("font-mono text-[0.66rem]", f.result === "won" ? "text-primary" : "text-negative")}>
                    {f.result === "won" ? "Won" : f.result === "lost" ? "Lost" : "Void"}
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </div>
            ))
          )}
        </div>
      </Section>

      <p className="mt-6 text-[0.68rem] text-center text-muted-foreground">
        Metrics are illustrative sample data. No live feed is connected. 75–80% accuracy claims refer only to measured historical performance where it exists — none does here.
      </p>
    </Shell>
  );
}
