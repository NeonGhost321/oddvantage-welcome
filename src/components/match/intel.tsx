/**
 * Match intelligence cards: a registry-driven grid of detail cards.
 *
 * Each card opens the same detail sheet. Add a card by appending one entry to
 * INTEL_CARDS: id, icon, compact chart, one-line expression, and a Detail
 * renderer with the full explanation. The grid and sheet adapt automatically.
 */

import { useEffect, useState, type ReactElement } from "react";
import {
  Activity,
  ChevronRight,
  CloudSun,
  Gauge as GaugeIcon,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Fixture } from "@/lib/board";
import { pct } from "@/lib/board";
import {
  MODEL_CARD,
  confidenceOf,
  formEntries,
  formPoints,
  pricePath,
  probabilityStory,
  weatherFor,
} from "@/lib/match-detail";
import { FormStrip, Gauge, PriceLine, ProbBars, WindDial } from "@/components/match/intel-charts";

export type IntelCard = {
  id: string;
  title: string;
  tag: string;
  icon: LucideIcon;
  Chart: (props: { event: Fixture }) => ReactElement;
  summary: (event: Fixture) => string;
  Detail: (props: { event: Fixture }) => ReactElement;
};

function Row({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "primary" | "negative" | "accent" }) {
  const color =
    tone === "primary" ? "text-primary" : tone === "negative" ? "text-negative" : tone === "accent" ? "text-accent" : "text-foreground";
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/30 py-1.5 last:border-0">
      <span className="text-[0.7rem] text-muted-foreground">{label}</span>
      <span className={`font-mono text-[0.72rem] font-semibold tabular-nums ${color}`}>{value}</span>
    </div>
  );
}

function Para({ children }: { children: React.ReactNode }) {
  return <p className="text-[0.75rem] leading-relaxed text-muted-foreground">{children}</p>;
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-4 mb-1.5 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-primary">{children}</h3>;
}

export const INTEL_CARDS: IntelCard[] = [
  {
    id: "probability",
    title: "How the probability was built",
    tag: "Model vs market",
    icon: GaugeIcon,
    Chart: ProbBars,
    summary: (event) => {
      const s = probabilityStory(event);
      return `Model ${pct(s.model, 1)} vs market ${pct(s.implied, 1)} · edge ${s.edge >= 0 ? "+" : ""}${pct(s.edge, 1)}`;
    },
    Detail: ({ event }) => {
      const s = probabilityStory(event);
      return (
        <>
          <div className="rounded-xl bg-surface-2/60 p-3">
            <ProbBars event={event} />
            <p className="mt-2 text-[0.65rem] text-muted-foreground">
              White tick = fair implied price after removing the bookmaker margin.
            </p>
          </div>
          <H3>The five steps</H3>
          <div className="space-y-2">
            {s.steps.map((step) => (
              <div key={step.label} className="rounded-xl border border-border/50 p-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[0.72rem] font-semibold">{step.label}</span>
                  <span className="font-mono text-[0.7rem] text-primary">{step.value}</span>
                </div>
                <p className="mt-1 text-[0.7rem] leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
          <H3>Why the model disagrees with the price</H3>
          <Para>
            The model sees more than the price alone: recent form, opponent strength, and the de-vigged market
            probability. Where those inputs disagree with the current quote, an edge appears. A positive edge is a
            hypothesis, not a promise: the market is usually right, and this baseline was measured to trail it.
          </Para>
          <H3>Honesty check</H3>
          <Row label="Log loss (lower is better)" value={MODEL_CARD.logLoss.toFixed(4)} />
          <Row label="Market baseline log loss" value="≈ 1.0740" />
          <Row label="Brier score" value={MODEL_CARD.brier.toFixed(4)} />
          <Row label="Ranked probability score" value={MODEL_CARD.rps.toFixed(4)} />
          <Para>{MODEL_CARD.caveat}</Para>
        </>
      );
    },
  },
  {
    id: "price",
    title: "Price path",
    tag: "Opening → now",
    icon: TrendingUp,
    Chart: PriceLine,
    summary: (event) => {
      const { open, now, drift } = pricePath(event);
      return `${open.toFixed(2)} → ${now.toFixed(2)} (${drift >= 0 ? "+" : ""}${drift.toFixed(2)})`;
    },
    Detail: ({ event }) => {
      const { steps, open, now, drift } = pricePath(event);
      const driftPct = ((now - open) / open) * 100;
      return (
        <>
          <div className="rounded-xl bg-surface-2/60 p-3">
            <PriceLine event={event} />
          </div>
          <H3>Every snapshot</H3>
          {steps.map((s) => (
            <Row
              key={s.label}
              label={s.label}
              value={`${s.odds.toFixed(2)}${s.delta ? ` (${s.delta > 0 ? "+" : ""}${s.delta.toFixed(2)})` : ""}`}
              tone={s.delta < 0 ? "primary" : s.delta > 0 ? "accent" : "default"}
            />
          ))}
          <H3>Reading the move</H3>
          <Para>
            {drift < 0
              ? "The price shortened: money came in on this selection, or news (injury, lineup) hurt the other side. A shorter price is a worse payout for the same risk."
              : drift > 0
                ? "The price drifted out: the market cooled on this selection, or the other side sharpened. A longer price is a better payout if the model is right."
                : "The price has not moved since opening. No fresh information has reached the market."}
          </Para>
          <Row label="Drift since open" value={`${driftPct >= 0 ? "+" : ""}${driftPct.toFixed(1)}%`} tone={drift < 0 ? "primary" : "accent"} />
          <Row label="Closing line value (if bet at open)" value={drift < 0 ? `+${Math.abs(driftPct).toFixed(1)}%` : `−${Math.abs(driftPct).toFixed(1)}%`} />
          <Para>
            CLV compares your bet price to the closing price. Beating the close consistently is the strongest
            evidence of a real edge; past movement on this seeded board is illustrative sample data.
          </Para>
        </>
      );
    },
  },
  {
    id: "form",
    title: "Form pulse",
    tag: "Last six",
    icon: Activity,
    Chart: FormStrip,
    summary: (event) => `${event.homeShort} ${formPoints(event.formHome)}pt · ${event.awayShort} ${formPoints(event.formAway)}pt`,
    Detail: ({ event }) => {
      const rows = [
        { team: event.home, short: event.homeShort, form: event.formHome },
        { team: event.away, short: event.awayShort, form: event.formAway },
      ];
      return (
        <>
          <div className="rounded-xl bg-surface-2/60 p-3">
            <FormStrip event={event} />
          </div>
          <H3>What the strip means</H3>
          <Para>
            Each chip is one match, newest on the left: green W (3 points), grey D (1), red L (0). The bar is points
            taken out of a possible 18.
          </Para>
          {rows.map((row) => {
            const entries = formEntries(row.form);
            const wins = entries.filter((e) => e.result === "W").length;
            const draws = entries.filter((e) => e.result === "D").length;
            const losses = entries.filter((e) => e.result === "L").length;
            return (
              <div key={row.team} className="mt-2 rounded-xl border border-border/50 p-2.5">
                <p className="text-[0.72rem] font-semibold">{row.team}</p>
                <div className="mt-1 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["W", wins, "text-primary"],
                    ["D", draws, "text-muted-foreground"],
                    ["L", losses, "text-negative"],
                  ].map(([label, value, tone]) => (
                    <div key={label as string}>
                      <p className={`font-mono text-[0.9rem] font-bold ${tone}`}>{value}</p>
                      <p className="text-[0.55rem] uppercase tracking-wider text-muted-foreground">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          <H3>How form enters the model</H3>
          <Para>
            Form is a rolling window of results and goal difference. Recent matches are weighted higher, and
            opponent quality is adjusted for, so beating strong teams counts more than beating weak ones. Form
            shifts the model a few points, never the whole probability: it is noisy over six matches.
          </Para>
        </>
      );
    },
  },
  {
    id: "confidence",
    title: "Confidence & calibration",
    tag: "Honest uncertainty",
    icon: GaugeIcon,
    Chart: Gauge,
    summary: (event) => `Confidence ${confidenceOf(event)}% · ECE ${(MODEL_CARD.ece * 100).toFixed(1)}%`,
    Detail: ({ event }) => {
      const value = confidenceOf(event);
      return (
        <>
          <div className="flex items-center gap-4 rounded-xl bg-surface-2/60 p-3">
            <Gauge event={event} />
            <div>
              <p className="font-display text-lg font-semibold">{value}% confident</p>
              <p className="text-[0.66rem] leading-snug text-muted-foreground">
                Blends how far the model sits from a coin flip with how closely it agrees with the price.
              </p>
            </div>
          </div>
          <H3>What confidence does not mean</H3>
          <Para>
            Confidence is not the chance the pick wins. It describes how much information supports the estimate.
            A high-confidence read can still lose, and the model is only as good as its calibration.
          </Para>
          <H3>Calibration, measured</H3>
          <Row label="Expected calibration error" value={`${(MODEL_CARD.ece * 100).toFixed(2)}%`} tone="negative" />
          <Row label="Accuracy (3-way)" value={`${(MODEL_CARD.accuracy * 100).toFixed(1)}%`} />
          <Row label="Coin-flip accuracy" value="33.3%" />
          <Row label="Training examples" value={MODEL_CARD.trainingExamples.toLocaleString()} />
          <Row label="Teams / leagues" value={`${MODEL_CARD.teams} / ${MODEL_CARD.leagues}`} tone="primary" />
          <Para>
            Calibration error is the average gap between predicted probability and observed frequency. At 10.2%,
            when the model says 60% the true rate is often nearer 50-70%. That is why every surface here says
            estimate, and why tiers cap how many selections they release.
          </Para>
        </>
      );
    },
  },
  {
    id: "weather",
    title: "Weather & conditions",
    tag: "Pitch report",
    icon: CloudSun,
    Chart: WindDial,
    summary: (event) => {
      const w = weatherFor(event);
      return `${w.condition} · ${w.tempC}°C · ${w.windKph ? `${w.windKph} km/h ${w.windDir}` : "indoor"}`;
    },
    Detail: ({ event }) => {
      const w = weatherFor(event);
      return (
        <>
          <div className="flex items-center gap-4 rounded-xl bg-surface-2/60 p-3">
            <WindDial event={event} />
            <div>
              <p className="font-display text-lg font-semibold">{w.condition}</p>
              <p className="text-[0.66rem] leading-snug text-muted-foreground">{w.note}</p>
            </div>
          </div>
          <H3>Conditions</H3>
          <Row label="Temperature" value={`${w.tempC}°C`} />
          <Row label="Wind" value={w.windKph ? `${w.windKph} km/h from ${w.windDir}` : "Indoor"} />
          <Row label="Humidity" value={`${w.humidity}%`} />
          <Row label="Pitch / surface" value={w.pitch} />
          <Row label="Expected-goals factor" value={`×${w.goalFactor.toFixed(2)}`} tone={w.goalFactor >= 1 ? "primary" : "accent"} />
          <H3>Why weather matters</H3>
          <Para>
            Wind and rain change the game, not just the mood. A crosswind degrades long diagonals and corners,
            lowering set-piece goals; slick turf speeds the ball up, raising turnovers and transition chances. The
            expected-goals factor multiplies a side's historical chance creation to reflect that.
          </Para>
          <Para>
            This is a deterministic sample forecast for the seeded board, not a live meteorological feed. It
            illustrates how conditions would enter a production model (as a multiplicative feature with
            uncertainty), and nothing here is a guarantee.
          </Para>
        </>
      );
    },
  },
];

function DetailSheet({ card, event, onClose }: { card: IntelCard; event: Fixture; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const Icon = card.icon;
  return (
    <div className="fixed inset-0 z-[94]" role="dialog" aria-modal="true" aria-label={card.title}>
      <button
        type="button"
        aria-label="Close details"
        onClick={onClose}
        className="intel-backdrop absolute inset-0 bg-[oklch(4%_0.005_260_/_76%)] backdrop-blur-sm"
      />
      <div className="intel-panel pointer-events-none absolute inset-x-0 bottom-0 flex max-h-[88dvh] justify-center sm:inset-0 sm:m-auto sm:max-h-[80dvh] sm:items-center sm:p-5">
        <div className="glass-pane-strong pointer-events-auto w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 sm:rounded-3xl">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="icon-chip">
                <Icon className="size-4" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold leading-tight">{card.title}</h2>
                <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted-foreground">
                  {event.homeShort} vs {event.awayShort} · {card.tag}
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="press grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-4">
            <card.Detail event={event} />
          </div>
          <p className="mt-4 text-center font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
            Sample data · estimates, never a guarantee
          </p>
        </div>
      </div>
    </div>
  );
}

export function IntelGrid({ event }: { event: Fixture }) {
  const [open, setOpen] = useState<string | null>(null);
  const card = INTEL_CARDS.find((c) => c.id === open) ?? null;
  return (
    <>
      <section className="glass rounded-2xl p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[0.85rem] font-semibold">Match intelligence</h2>
          <span className="font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
            {INTEL_CARDS.length} cards · tap any card
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {INTEL_CARDS.map((c) => {
            const Icon = c.icon;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setOpen(c.id)}
                className="press group rounded-2xl border border-border/60 bg-surface-2/40 p-3 text-left transition-colors hover:border-primary/40 hover:bg-surface-2/70"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">
                    <Icon className="size-3.5 text-primary" /> {c.tag}
                  </span>
                  <ChevronRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-1 text-[0.78rem] font-semibold leading-tight">{c.title}</p>
                <div className="mt-2">
                  <c.Chart event={event} />
                </div>
                <p className="mt-2 truncate font-mono text-[0.6rem] text-muted-foreground">{c.summary(event)}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-center font-mono text-[0.52rem] uppercase tracking-wider text-muted-foreground">
          Charts are illustrative · not a tip
        </p>
      </section>
      {card && <DetailSheet card={card} event={event} onClose={() => setOpen(null)} />}
    </>
  );
}
