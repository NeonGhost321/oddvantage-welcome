import { ArrowRight, Compass, Crosshair, LineChart, ScanSearch } from "lucide-react";
import { AppLink } from "@/lib/brand";

const PILLARS = [
  {
    icon: ScanSearch,
    title: "Read the board",
    body: "Every fixture in one view: prices, form, availability and the model's probability, side by side.",
  },
  {
    icon: Crosshair,
    title: "Weigh the signal",
    body: "Plain-English reasoning behind each pick, so you can see what the number is built on.",
  },
  {
    icon: Compass,
    title: "Decide with context",
    body: "Uncertainty stays visible. No certainty theatre, no 100% locks, no promises.",
  },
] as const;

const STEPS = [
  {
    n: "01",
    title: "Pick a fixture",
    body: "Browse the next three days across football, basketball, tennis, golf and more.",
  },
  {
    n: "02",
    title: "Read the read",
    body: "Each pick carries a reason: form, injuries, price movement and model probability.",
  },
  {
    n: "03",
    title: "Build the slip",
    body: "Stack selections and see combined risk. Free slips cap at four picks; VIP allows up to ten.",
  },
  {
    n: "04",
    title: "Track and learn",
    body: "Results land in analytics and progression, so the model — and you — get sharper.",
  },
] as const;

export function Story() {
  return (
    <>
      <section id="story" className="section pt-0">
        <div className="wrap">
          <div className="grid gap-10 lg:grid-cols-[0.62fr_1.38fr] lg:items-start">
            <div className="lg:sticky lg:top-32" data-reveal>
              <p className="eyebrow">01 — The bigger picture</p>
              <h2 className="h2 mt-5">
                An edge.
                <br />
                Not a guess.
              </h2>
              <p className="lede">
                ODD-Vantage is a research desk for the match in front of you — not a promise about
                the one after it.
              </p>
              <div className="mt-7 flex items-center gap-3 rounded-2xl border border-ink/10 bg-ink/[0.03] p-4">
                <LineChart className="size-5 shrink-0 text-primary" aria-hidden />
                <p className="text-[0.8rem] leading-relaxed text-ink/55">
                  Every probability shown is an estimate. Treat it as a second opinion, never a
                  guarantee.
                </p>
              </div>
            </div>

            <div>
              <p
                className="manifesto font-display text-[clamp(1.75rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.03em]"
                data-fill
              >
                Most apps sell certainty. We show the probability, the price and the reason — then let
                you decide.
              </p>

              <div className="mt-12 grid gap-3 sm:grid-cols-3">
                {PILLARS.map((pillar, index) => (
                  <article
                    key={pillar.title}
                    className="lg lg-soft p-5"
                    data-reveal
                    style={{ "--delay": `${index * 90}ms` } as React.CSSProperties}
                  >
                    <span className="grid size-10 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                      <pillar.icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-display text-[1.05rem] font-semibold">{pillar.title}</h3>
                    <p className="mt-2 text-[0.84rem] leading-relaxed text-ink/52">{pillar.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="section">
        <div className="wrap">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div className="lg:sticky lg:top-32" data-reveal>
              <p className="eyebrow">02 — How it works</p>
              <h2 className="h2 mt-5">
                Four moves,
                <br />
                start to finish.
              </h2>
              <p className="lede">
                The whole loop fits on one screen. Open the board, read the reasoning, build the slip,
                then let the results write the next report.
              </p>
              <AppLink to="/how-to-use" className="btn btn-ghost mt-7">
                Full guide
                <ArrowRight className="size-4" aria-hidden />
              </AppLink>
            </div>

            <ol className="relative space-y-3">
              <span className="pointer-events-none absolute bottom-8 left-[1.35rem] top-8 w-px bg-gradient-to-b from-primary/50 via-ink/10 to-transparent" aria-hidden />
              {STEPS.map((step, index) => (
                <li
                  key={step.n}
                  className="lg group relative flex gap-4 p-4 sm:gap-5 sm:p-5"
                  data-reveal
                  style={{ "--delay": `${index * 80}ms` } as React.CSSProperties}
                >
                  <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border border-primary/35 bg-background font-mono text-[0.72rem] font-semibold text-primary shadow-[0_0_24px_-6px] shadow-primary/50">
                    {step.n}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <h3 className="font-display text-[1.12rem] font-semibold">{step.title}</h3>
                    <p className="mt-1.5 text-[0.87rem] leading-relaxed text-ink/52">{step.body}</p>
                  </div>
                  <ArrowRight
                    className="ml-auto hidden size-4 shrink-0 self-center text-ink/20 transition group-hover:translate-x-1 group-hover:text-primary sm:block"
                    aria-hidden
                  />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
