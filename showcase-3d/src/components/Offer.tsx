import type { CSSProperties } from "react";
import { ArrowRight, BadgeCheck, CircleDollarSign, LifeBuoy, ShieldCheck, Signal, Sparkles } from "lucide-react";
import { AppLink } from "@/lib/brand";

const FREE = [
  "Daily prediction board",
  "Up to 4 selections per slip",
  "News, research and analytics",
  "Slip analysis and shared-risk flags",
] as const;

const VIP = [
  "Two daily releases",
  "Up to 10 selections per slip",
  "Everything in Free, plus priority support",
  "25% cashback — configurable in admin",
] as const;

export function Offer() {
  return (
    <>
      <section id="plans" className="section">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center" data-reveal>
            <p className="eyebrow justify-center">05 — Plans</p>
            <h2 className="h2">
              Free to read.
              <br />
              VIP for the deeper cut.
            </h2>
            <p className="lede mx-auto">
              Start on the free board. If you want both daily releases and longer slips, VIP is
              ₦500 per day — confirmed in the app, never charged here.
            </p>
          </div>

          <div className="mt-10 grid gap-3 md:grid-cols-2">
            <article className="lg p-6 sm:p-7" data-reveal>
              <div className="flex items-center justify-between">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-ink/40">Free</p>
                <Signal className="size-4 text-ink/30" aria-hidden />
              </div>
              <p className="mt-5 font-display text-[2.6rem] font-semibold leading-none tracking-[-0.03em]">
                ₦0
                <span className="ml-1.5 font-sans text-[0.8rem] font-normal text-ink/35">/ always</span>
              </p>
              <p className="mt-3 text-[0.84rem] leading-relaxed text-ink/50">
                The board, the reasoning and the tools that keep you honest.
              </p>
              <ul className="mt-6 space-y-2.5">
                {FREE.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.84rem] text-ink/65">
                    <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary/80" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <AppLink to="/home" className="btn btn-ghost mt-7 w-full">
                Start free
                <ArrowRight className="size-4" aria-hidden />
              </AppLink>
            </article>

            <article
              className="lg lg-vivid relative overflow-hidden p-6 sm:p-7"
              data-reveal
              style={{ "--delay": "90ms" } as CSSProperties}
            >
              <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-primary/25 blur-[70px]" aria-hidden />
              <div className="relative flex items-center justify-between">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-primary">VIP</p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-primary">
                  <Sparkles className="size-3" aria-hidden />
                  two releases a day
                </span>
              </div>
              <p className="relative mt-5 font-display text-[2.6rem] font-semibold leading-none tracking-[-0.03em]">
                ₦500
                <span className="ml-1.5 font-sans text-[0.8rem] font-normal text-ink/35">/ day</span>
              </p>
              <p className="relative mt-3 text-[0.84rem] leading-relaxed text-ink/55">
                Deeper slips, earlier releases and cashback on the way out.
              </p>
              <ul className="relative mt-6 space-y-2.5">
                {VIP.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.84rem] text-ink/75">
                    <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <AppLink to="/vip" className="btn btn-primary mt-7 w-full">
                See VIP in the app
                <ArrowRight className="size-4" aria-hidden />
              </AppLink>
            </article>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center font-mono text-[0.58rem] uppercase tracking-[0.14em] text-ink/30">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" aria-hidden /> 18+ only
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CircleDollarSign className="size-3.5" aria-hidden /> pricing concept · confirm in-app
            </span>
            <span>no guaranteed wins · bet what you can afford to lose</span>
          </div>
        </div>
      </section>

      <section className="section pt-0">
        <div className="wrap">
          <div className="grid gap-3 md:grid-cols-2">
            <article className="lg flex flex-col p-6 sm:p-7" data-reveal>
              <div className="flex items-center gap-2 text-primary">
                <LifeBuoy className="size-5" aria-hidden />
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em]">Support</p>
              </div>
              <h3 className="mt-3 font-display text-[1.6rem] font-semibold leading-tight">
                Ask the Vantage assistant
              </h3>
              <p className="mt-2 max-w-md text-[0.86rem] leading-relaxed text-ink/50">
                Questions about a prediction, the app or your account get honest answers — including
                “I don't know” when that is the honest answer.
              </p>
              <AppLink to="/support" className="btn btn-ghost mt-6 self-start">
                Open support
                <ArrowRight className="size-4" aria-hidden />
              </AppLink>
            </article>

            <article
              className="lg flex flex-col p-6 sm:p-7"
              data-reveal
              style={{ "--delay": "80ms" } as CSSProperties}
            >
              <div className="flex items-center gap-2 text-primary">
                <Signal className="size-5" aria-hidden />
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em]">Honest by default</p>
              </div>
              <h3 className="mt-3 font-display text-[1.6rem] font-semibold leading-tight">
                Live data, clearly labelled
              </h3>
              <p className="mt-2 max-w-md text-[0.86rem] leading-relaxed text-ink/50">
                When no provider is configured, the app says so and labels sample data. The status
                page shows exactly which feeds are live and which are not.
              </p>
              <AppLink to="/status" className="btn btn-ghost mt-6 self-start">
                Check data status
                <ArrowRight className="size-4" aria-hidden />
              </AppLink>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
