import { createFileRoute, Link } from "@tanstack/react-router";
import { BrainCircuit, LineChart, Radar, ShieldCheck, TrendingUp, Zap } from "lucide-react";
import { Shell } from "@/components/shell";
import { DemoTag, Panel, Section, Stat } from "@/components/app-ui";
import { byId, edgeOf, pct, upcomingWindow } from "@/lib/board";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/volt-desk")({
  component: VoltDesk,
});

const ENGINES = [
  { name: "Vantage AI", icon: BrainCircuit, role: "Core prediction intelligence", note: "Sets the model probability next to every market price.", status: "Live · sample" },
  { name: "VOLT DESK", icon: Zap, role: "Research & risk engine", note: "Reads edge, tiers and risks into HOLD / TRIM / SCRATCH calls.", status: "Live · sample" },
  { name: "Model 1", icon: LineChart, role: "First intelligence model", note: "Baseline probability from form, injuries and price history.", status: "Baseline" },
  { name: "Model Mark II", icon: Radar, role: "Second-generation model", note: "Adds market-movement and correlation features to Model 1.", status: "Shadow mode" },
  { name: "Model 3", icon: TrendingUp, role: "Third intelligence model", note: "Experimental blend under evaluation against the live board.", status: "Evaluating" },
] as const;

const PIPELINE = [
  { name: "Sports Data Ingestion", body: "Collects fixtures, odds, form and availability into the desk.", icon: Radar },
  { name: "Data Normalisation", body: "Standardises teams, markets and timestamps into one schema.", icon: LineChart },
  { name: "Data Validation", body: "Checks prices and probabilities for stale or impossible values.", icon: ShieldCheck },
  { name: "Risk Signals", body: "Bands every read as HOLD, TRIM or SCRATCH before it reaches you.", icon: Zap },
  { name: "Correlation Detection", body: "Flags selections that secretly depend on the same outcome.", icon: BrainCircuit },
] as const;

function VoltDesk() {
  const slip = usePrefs((s) => s.slip);
  const board = upcomingWindow();
  const hold = board.filter((e) => edgeOf(e.model, e.odds) >= 0.07).length;
  const trim = board.filter((e) => edgeOf(e.model, e.odds) >= 0.02 && edgeOf(e.model, e.odds) < 0.07).length;
  const scratch = board.length - hold - trim;
  const held = slip.map((id) => byId(id)).filter(Boolean);
  const competitions = [...new Set(held.map((e) => e?.competition))];

  return (
    <Shell title="Research Desk · VOLT DESK" subtitle="Engines, pipeline & risk signals" wide>
      <DemoTag>Sample board</DemoTag>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        VOLT DESK is the research and risk engine behind the Research Gate. It turns raw board data into a
        probability, an edge, and a plain risk call — HOLD, TRIM or SCRATCH — before anything reaches your slip.
      </p>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {ENGINES.map((engine) => (
          <Panel key={engine.name} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <engine.icon className="size-4 text-primary" /> {engine.name}
              </p>
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[0.6rem] font-semibold text-primary">{engine.status}</span>
            </div>
            <p className="mt-1 text-xs font-medium text-foreground/80">{engine.role}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{engine.note}</p>
          </Panel>
        ))}
      </div>

      <Section title="Data pipeline" hint="From raw feed to a risk-banded read.">
        <div className="space-y-2">
          {PIPELINE.map((step, i) => (
            <Panel key={step.name} className="flex items-center gap-3 p-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary">
                <step.icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">
                  {i + 1}. {step.name}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{step.body}</span>
              </span>
              <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[0.6rem] font-semibold text-primary">Ready</span>
            </Panel>
          ))}
        </div>
      </Section>

      <Section title="Risk signals on the current board" hint="HOLD ≥ +7 pts edge · TRIM +2–7 · SCRATCH below +2. Estimates only.">
        <div className="grid grid-cols-3 gap-2.5">
          <Stat label="HOLD" value={String(hold)} hint="Strongest edges" tone="primary" />
          <Stat label="TRIM" value={String(trim)} hint="Lean smaller" tone="accent" />
          <Stat label="SCRATCH" value={String(scratch)} hint="Pass for now" />
        </div>
        <Panel className="mt-3 p-4">
          <p className="text-sm font-semibold">Correlation check on your slip</p>
          {held.length === 0 ? (
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              No selections held yet. Add picks on the{" "}
              <Link to="/predictions" className="text-primary">tier board</Link> and VOLT DESK will flag any that lean on the same match or competition.
            </p>
          ) : (
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {held.length} held across {competitions.length} competition(s)
              {competitions.length < held.length
                ? ` (${competitions.join(", ")}) — shared-competition picks can rise or fall together, so treat them as correlated risk.`
                : " — no shared competition detected, so no single league dominates the slip."}
            </p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            Deepest current edge:{" "}
            <span className="font-mono text-primary">
              {board.length ? `${pct(Math.max(...board.map((e) => edgeOf(e.model, e.odds))), 1)} pts` : "—"}
            </span>{" "}
            · banded by VOLT DESK, never a guarantee.
          </p>
        </Panel>
      </Section>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link to="/research" className={cn("press inline-flex min-h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground")}>
          Open Research Gate
        </Link>
        <Link to="/analysis" className="press inline-flex min-h-10 items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold">
          Analysis
        </Link>
        <Link to="/alerts" className="press inline-flex min-h-10 items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold">
          Alerts
        </Link>
      </div>
    </Shell>
  );
}
