import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Sparkles, Trash2, X } from "lucide-react";
import { Shell } from "@/components/shell";
import { Bar, Chip, DemoTag, Empty, Panel, Section, Stat, TierBadge } from "@/components/app-ui";
import { edgeOf, pct, type Fixture } from "@/lib/board";
import { analyseSlip, type SlipAnalysis } from "@/lib/insights";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/slip")({
  component: Slip,
});

function edgeSign(v: number) {
  return `${v >= 0 ? "+" : ""}${pct(v, 1)}`;
}

function Slip() {
  const slip = usePrefs((s) => s.slip);
  const toggleSlip = usePrefs((s) => s.toggleSlip);
  const clearSlip = usePrefs((s) => s.clearSlip);
  const analysis: SlipAnalysis = analyseSlip(slip);

  if (slip.length === 0) {
    return (
      <Shell title="Your slip" subtitle="Selections held">
        <Empty
          title="Nothing selected yet"
          body="Add picks from the tier board. Slip analysis shows shared risks, combined probability and average edge once you have selections."
          action={{ to: "/predictions", label: "Open the board" }}
        />
        <p className="mt-5 text-[0.68rem] text-center text-muted-foreground">
          <DemoTag>Sample board</DemoTag> — every number is illustrative sample data, not a live bet.
        </p>
      </Shell>
    );
  }

  return (
    <Shell title="Slip analysis" subtitle="Risk & probability" back={{ to: "/home", label: "Back to desk" }}>
      <DemoTag>Sample board</DemoTag>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Combined probability" value={pct(analysis.combined)} hint="Assumes independence" tone="primary" />
        <Stat label="Average edge" value={edgeSign(analysis.averageEdge)} hint="Model vs market" tone={analysis.averageEdge >= 0 ? "primary" : "negative"} />
        <Stat label="Selections" value={String(analysis.picks.length)} hint="Max four per tier" />
        <Stat label="Risk" value={analysis.risk.charAt(0).toUpperCase() + analysis.risk.slice(1)} hint="Shared lines stack" tone={analysis.risk === "high" ? "negative" : analysis.risk === "medium" ? "accent" : "primary"} />
      </div>

      <Section title="Selections" hint="Tap a pick to open its match read. Tap X to remove.">
        <div className="space-y-2">
          {analysis.picks.map((pick) => {
            const edge = edgeOf(pick.model, pick.odds);
            return (
              <Link
                key={pick.id}
                to="/match/$eventId"
                params={{ eventId: pick.id }}
                className="tap-row glass flex items-center gap-3 rounded-2xl p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {pick.homeShort} <span className="text-muted-foreground">vs</span> {pick.awayShort}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {pick.competition} · {pick.selection} · {pick.status}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm text-primary">{pct(pick.model)}</p>
                  <p className={cn("font-mono text-[0.66rem]", edge >= 0 ? "text-primary" : "text-negative")}>
                    {edge >= 0 ? "+" : ""}{pct(edge, 1)} edge
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    toggleSlip(pick.id);
                  }}
                  aria-label={`Remove ${pick.homeShort} vs ${pick.awayShort}`}
                  className="press shrink-0 rounded-full p-1 text-muted-foreground hover:text-negative"
                >
                  <X className="size-4" />
                </button>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      </Section>

      <Section title="Risk notes" hint="Correlations and independence caveats.">
        <Panel className="p-4">
          <ul className="space-y-2 text-sm text-muted-foreground">
            {analysis.notes.map((note) => (
              <li key={note} className="flex gap-2">
                <span className="shrink-0 text-primary">·</span>
                {note}
              </li>
            ))}
          </ul>
        </Panel>
      </Section>

      {analysis.shared.length > 0 && (
        <Section title="Shared competitions" hint="One result can move more than one line.">
          <div className="space-y-2">
            {analysis.shared.map((s) => (
              <div key={`${s.sport}::${s.competition}`} className="glass rounded-xl p-3">
                <p className="text-sm font-semibold">{s.count} picks in {s.competition}</p>
                <p className="mt-0.5 text-[0.66rem] text-muted-foreground">{s.sport}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {analysis.sameDay.length > 0 && (
        <Section title="Same matchday" hint="Weather, travel and team news can hit them together.">
          <div className="space-y-2">
            {analysis.sameDay.map((d) => (
              <div key={d.day} className="glass rounded-xl p-3">
                <p className="text-sm font-semibold">{d.count} picks on {d.day}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <Link
          to="/capture"
          className="press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold"
        >
          Capture from text
        </Link>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Clear all selections from your slip?")) clearSlip();
          }}
          className="press inline-flex min-h-10 items-center gap-1.5 rounded-full bg-negative text-negative-foreground px-4 text-sm font-semibold"
        >
          <Trash2 className="size-4" />
          Clear slip
        </button>
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[0.68rem] text-muted-foreground">
        <Sparkles className="size-3.5 text-primary" />
        Combined probability assumes independence. Real fixtures rarely are. Sample data only.
      </p>
    </Shell>
  );
}
