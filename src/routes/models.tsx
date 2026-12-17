import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, DemoTag, Panel, Section, Stat } from "@/components/app-ui";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/models")({
  component: ModelLab,
});

/** Out-of-time benchmark, 7,626 matches across 22 leagues (public walk-forward study). */
const BENCH = [
  { model: "De-vigged closing market", logLoss: 1.0026, brier: 0.5998, rps: 0.2038, ece: 0.0135, acc: 0.506, tone: "accent" as const },
  { model: "Ensemble + calibration", logLoss: 1.0025, brier: 0.5998, rps: 0.2036, ece: 0.0125, acc: 0.506, tone: "primary" as const },
  { model: "LightGBM", logLoss: 1.0055, brier: 0.6016, rps: 0.2044, ece: 0.0134, acc: 0.504, tone: "primary" as const },
  { model: "Dixon-Coles", logLoss: 1.0539, brier: 0.6306, rps: 0.2182, ece: 0.0267, acc: 0.468, tone: "primary" as const },
];

const FAMILIES: Array<{ name: string; verdict: string; note: string; tone: string }> = [
  { name: "Market-implied (de-vig)", verdict: "The ceiling", note: "Best single forecast available. Free with a licensed odds feed, and the reference every model must beat.", tone: "border-accent/30" },
  { name: "Dixon-Coles", verdict: "Best-value baseline", note: "Poisson plus the low-score correction and time decay. Two seasons of results and it is respectable out of the box.", tone: "border-primary/30" },
  { name: "Gradient boosting", verdict: "Production workhorse", note: "LightGBM or CatBoost on Elo, xG, rest, travel and market features. Closes most of the gap and explains itself with SHAP.", tone: "border-primary/30" },
  { name: "Elo / Glicko / TrueSkill", verdict: "Cheap input", note: "Perfect as a feature and as a sanity check, not as a final model. No scoreline structure, slow on squad changes.", tone: "" },
  { name: "Stacked ensemble", verdict: "What ships", note: "Market prior + Dixon-Coles + boosting, weights fit on walk-forward folds, then calibrated per league.", tone: "border-primary/30" },
  { name: "Deep sequence / graph nets", verdict: "Research only", note: "Only pays off with tracking data or in-play state. On tabular 1X2 they rarely beat boosting.", tone: "" },
  { name: "LLM agents", verdict: "Explanation layer", note: "2026 World Cup benchmark: every agent that faded the market lost money. Great at copy and context, weak at probabilities.", tone: "border-negative/30" },
  { name: "Bayesian hierarchical", verdict: "Long-tail leagues", note: "Latent strength distributions with real uncertainty. Compute-heavy, but the honest choice for small or newly promoted sides.", tone: "" },
];

const PROTOCOL = [
  ["Chronological walk-forward", "Train on the past, predict forward, roll the cutoff. Never a random split."],
  ["Proper scoring rules", "Log loss, Brier and RPS. Accuracy is a sanity check, not the target."],
  ["Calibration, measured", "Reliability curve plus ECE, before and after isotonic or temperature scaling."],
  ["Benchmark is the market", "Compare against de-vigged closing odds, never against 50%."],
  ["Uncertainty stated", "Paired bootstrap over matches. Report the interval, not just the mean."],
  ["CLV on every pick", "Average closing price minus entry price, so the process is judged, not the result."],
  ["Segment the errors", "League, favourite vs underdog, early vs late season, promoted teams."],
  ["Freeze before kickoff", "Snapshot predictions pre-match so nothing can be retro-fitted."],
];

const ROADMAP: Array<{ tier: string; title: string; body: string }> = [
  { tier: "Tier 0", title: "Baseline now", body: "Elo ratings plus time-weighted Dixon-Coles from one score matrix — 1X2, over/under, BTTS, correct score. Calibrated on a held-out season." },
  { tier: "Tier 1", title: "The real product model", body: "Feature store, LightGBM multi-class and a Poisson goals model, stacked with the market prior, calibrated per league, served with SHAP reasons." },
  { tier: "Tier 2", title: "Differentiation", body: "In-play win probability, player props, published CLV scorecard, and the assistant used only for previews and “why this number”." },
  { tier: "Tier 3", title: "Research bets", body: "Bayesian hierarchical strengths for long-tail leagues, tracking-graph models for club work, multi-agent retrieval to surface features." },
];

function pctLabel(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

function ModelLab() {
  return (
    <Shell
      title="Model Lab"
      subtitle="What predicts sport, and by how much"
      back={{ to: "/research", label: "Research Gate" }}
      wide
    >
      <Panel className="border-primary/20">
        <div className="flex flex-wrap items-center gap-2">
          <DemoTag>Research brief</DemoTag>
          <span className="rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-wider text-muted-foreground">
            7,626 matches · 22 leagues · out of time
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Nothing on this page is trained on ODD-Vantage data yet. These are the published benchmarks, quoted as-is, and the honest
          conclusion from them: the de-vigged closing market is the strongest single predictor, and a calibrated model that matches it
          is a realistic product. Claiming to beat it usually means leaked data.
        </p>
      </Panel>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Market log loss" value="1.0026" hint="De-vigged closing odds" tone="accent" />
        <Stat label="Best ensemble" value="1.0025" hint="±0.0019, p = 0.96" tone="primary" />
        <Stat label="Dixon-Coles" value="1.0539" hint="Baseline, no features" />
        <Stat label="LightGBM" value="1.0055" hint="Tabular features" />
      </div>

      <Section title="Out-of-time benchmark" hint="Lower is better. The ensemble matches the market; it does not beat it.">
        <div className="space-y-2.5">
          {BENCH.map((row) => (
            <Panel key={row.model} className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">{row.model}</p>
                <p className="font-mono text-xs text-muted-foreground">
                  Brier {row.brier.toFixed(4)} · RPS {row.rps.toFixed(4)} · ECE {row.ece.toFixed(4)}
                </p>
              </div>
              <div className="mt-2.5">
                <Bar value={(1.06 - row.logLoss) / 0.06} tone={row.tone} />
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[0.65rem] text-muted-foreground">
                <span>log loss {row.logLoss.toFixed(4)}</span>
                <span>accuracy {pctLabel(row.acc)}</span>
              </div>
            </Panel>
          ))}
        </div>
      </Section>

      <Section title="Model families" hint="Where each one earns its place — and where it does not.">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {FAMILIES.map((family) => (
            <Panel key={family.name} className={`p-4 ${family.tone}`}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">{family.name}</p>
                <span className="shrink-0 font-mono text-[0.6rem] uppercase tracking-wider text-muted-foreground">{family.verdict}</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{family.note}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section title="Evaluation protocol" hint="Non-negotiable, or the numbers mean nothing.">
        <ol className="space-y-2">
          {PROTOCOL.map(([title, body], index) => (
            <li key={title} className="glass-pane flex gap-3 rounded-2xl p-3.5">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 font-mono text-[0.65rem] font-semibold text-primary">
                {index + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{body}</span>
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Build order" hint="Calibration and honesty first, complexity last.">
        <div className="space-y-2.5">
          {ROADMAP.map((step) => (
            <Panel key={step.tier} className="p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">{step.title}</p>
                <span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider text-muted-foreground">
                  {step.tier}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section title="First milestone" hint="What would make the model claim credible.">
        <Panel className="border-accent/30 p-4">
          <p className="text-sm leading-relaxed">
            Brier within <span className="font-mono text-accent">0.005</span> of the de-vigged market on a held-out season, calibrated,
            with no leakage — then a published model card: dataset, cutoffs, metrics, confidence intervals and known failure modes.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/status"
              className="press inline-flex min-h-9 items-center rounded-full border border-border bg-surface px-3.5 text-xs font-semibold hover-lift"
            >
              Integration status
            </Link>
            <a
              href="https://github.com/NeonGhost321/oddvantage-live/blob/main/docs/research/sports-model-landscape.md"
              target="_blank"
              rel="noreferrer"
              className="press inline-flex min-h-9 items-center rounded-full border border-border bg-surface px-3.5 text-xs font-semibold hover-lift"
            >
              Full research brief ↗
            </a>
          </div>
        </Panel>
      </Section>
    </Shell>
  );
}
