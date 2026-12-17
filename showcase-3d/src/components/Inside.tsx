import type { CSSProperties } from "react";
import {
  ArrowUpRight,
  BrainCircuit,
  ClipboardList,
  Info,
  Newspaper,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { AppLink } from "@/lib/brand";
import { useTilt } from "@/lib/motion";

type Feature = {
  icon: LucideIcon;
  kicker: string;
  title: string;
  body: string;
  link: string;
  linkLabel: string;
};

const FEATURES: Feature[] = [
  {
    icon: BrainCircuit,
    kicker: "AI predictions",
    title: "See the edge before kickoff",
    body: "The model weighs form, availability and market prices, then shows where the odds look off — and by how much.",
    link: "/predictions",
    linkLabel: "Browse predictions",
  },
  {
    icon: ClipboardList,
    kicker: "Slip analysis",
    title: "Spot the shared risk",
    body: "Two selections that lean on the same result get flagged before you commit. Correlation is a quiet killer.",
    link: "/slip",
    linkLabel: "Open slip builder",
  },
  {
    icon: Sparkles,
    kicker: "Ask anything",
    title: "Plain-English breakdowns",
    body: "Upload a screenshot or ask the assistant. You get the reasoning in plain language, not a wall of jargon.",
    link: "/support",
    linkLabel: "Meet the assistant",
  },
  {
    icon: Newspaper,
    kicker: "News",
    title: "Stories that move a line",
    body: "Injuries, line-ups and the stories behind a price shift, gathered in one feed so nothing lands late.",
    link: "/news",
    linkLabel: "Read the feed",
  },
];

const FIXTURES = [
  {
    league: "Premier League",
    home: "Arsenal",
    away: "Chelsea",
    time: "20:00",
    odds: ["2.10", "3.40", "3.25"],
    pick: "Arsenal or draw",
    prob: 68,
  },
  {
    league: "NBA",
    home: "Lakers",
    away: "Celtics",
    time: "02:30",
    odds: ["1.85", "—", "2.05"],
    pick: "Over 221.5 points",
    prob: 57,
  },
  {
    league: "ATP Masters",
    home: "Sinner",
    away: "Alcaraz",
    time: "16:00",
    odds: ["1.72", "—", "2.15"],
    pick: "Sinner −1.5 sets",
    prob: 61,
  },
] as const;

function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const tilt = useTilt<HTMLElement>(6);

  return (
    <article
      ref={tilt.ref}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      className="lg tilt group flex flex-col p-6"
      data-reveal
      style={{ "--delay": `${index * 70}ms` } as CSSProperties}
    >
      <div className="flex items-start justify-between">
        <span className="grid size-11 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
          <feature.icon className="size-5" aria-hidden />
        </span>
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-ink/30">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <p className="mt-6 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-primary">{feature.kicker}</p>
      <h3 className="mt-2 font-display text-[1.28rem] font-semibold leading-snug">{feature.title}</h3>
      <p className="mt-2.5 text-[0.86rem] leading-relaxed text-ink/52">{feature.body}</p>
      <AppLink
        to={feature.link}
        className="mt-6 inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-ink/75 transition group-hover:text-primary"
      >
        {feature.linkLabel}
        <ArrowUpRight className="size-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </AppLink>
    </article>
  );
}

function OddsChip({ value, active }: { value: string; active?: boolean }) {
  return (
    <span
      className={`inline-flex min-w-[2.6rem] justify-center rounded-lg border px-1.5 py-1 font-mono text-[0.68rem] tabular-nums ${
        active
          ? "border-primary/40 bg-primary/12 text-primary"
          : "border-ink/10 bg-ink/[0.04] text-ink/60"
      }`}
    >
      {value}
    </span>
  );
}

export function Inside() {
  return (
    <section id="inside" className="section">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
          <div>
            <p className="eyebrow">03 — Inside the app</p>
            <h2 className="h2">
              Built to be read,
              <br />
              not worshipped.
            </h2>
          </div>
          <p className="max-w-sm text-[0.88rem] leading-relaxed text-ink/52">
            Every surface points back to the same question: what is this pick actually built on?
          </p>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>

        <div className="mt-14 grid gap-3 lg:grid-cols-[1.55fr_1fr]">
          {/* Illustrative dashboard */}
          <div className="lg overflow-hidden" data-reveal data-meter>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <TrendingUp className="size-4 text-primary" aria-hidden />
                <span className="font-display text-[0.95rem] font-semibold">Match centre</span>
                <span className="rounded-full border border-ink/12 bg-ink/[0.05] px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-ink/45">
                  sample
                </span>
              </div>
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-ink/35">
                next 3 days
              </span>
            </div>

            <div className="divide-y divide-ink/[0.07]">
              {FIXTURES.map((fixture, index) => (
                <div key={`${fixture.home}-${fixture.away}`} className="px-5 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[0.7rem] uppercase tracking-[0.12em] text-ink/35">
                      {fixture.league} · {fixture.time}
                    </p>
                    <div className="flex gap-1.5">
                      {fixture.odds.map((odd, oddIndex) => (
                        <OddsChip key={oddIndex} value={odd} active={oddIndex === 0} />
                      ))}
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="font-display text-[1.02rem] font-semibold">
                      {fixture.home} <span className="text-ink/30">vs</span> {fixture.away}
                    </p>
                    <p className="text-[0.72rem] text-ink/45">{fixture.pick}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="meter flex-1">
                      <span style={{ "--v": `${fixture.prob}%` } as CSSProperties} />
                    </div>
                    <span className="font-mono text-[0.64rem] tabular-nums text-ink/55">{fixture.prob}%</span>
                  </div>
                  <span className="mt-1.5 block font-mono text-[0.52rem] uppercase tracking-[0.12em] text-ink/25">
                    model probability · {index === 0 ? "illustrative" : "illustrative"}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 border-t border-ink/10 bg-ink/[0.02] px-5 py-3 text-[0.68rem] leading-relaxed text-ink/35">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Illustrative interface with sample odds. Live feeds appear only once providers are
              configured — check the data status page in the app.
            </div>
          </div>

          {/* Slip panel */}
          <div className="lg lg-vivid flex flex-col p-5" data-reveal style={{ "--delay": "90ms" } as CSSProperties}>
            <div className="flex items-center justify-between">
              <span className="font-display text-[0.95rem] font-semibold">Your slip</span>
              <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.12em] text-primary">
                3 picks
              </span>
            </div>

            <ul className="mt-4 space-y-2.5">
              {[
                { name: "Arsenal or draw", meta: "1X2 · 2.10" },
                { name: "Over 221.5 points", meta: "Totals · 1.85" },
                { name: "Sinner −1.5 sets", meta: "Handicap · 1.72" },
              ].map((pick) => (
                <li
                  key={pick.name}
                  className="flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-ink/[0.04] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[0.78rem] font-medium">{pick.name}</p>
                    <p className="font-mono text-[0.56rem] uppercase tracking-[0.1em] text-ink/35">{pick.meta}</p>
                  </div>
                  <span className="font-mono text-[0.7rem] text-positive">+</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-end justify-between rounded-xl border border-ink/10 bg-ink/[0.05] px-3 py-3">
              <span className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-ink/40">
                combined
              </span>
              <span className="font-display text-xl font-semibold tabular-nums">6.67</span>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl border border-accent/20 bg-accent/[0.08] px-3 py-2.5 text-[0.68rem] leading-relaxed text-ink/55">
              <Info className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
              Shared risk flagged: two picks lean on the same tempo. Sample only.
            </div>

            <AppLink to="/slip" className="btn btn-ghost mt-4 w-full">
              Build your own slip
              <ArrowUpRight className="size-4" aria-hidden />
            </AppLink>
          </div>
        </div>
      </div>
    </section>
  );
}
