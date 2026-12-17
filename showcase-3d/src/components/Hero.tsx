import {
  Activity,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CalendarClock,
  ChevronDown,
  ClipboardList,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AppLink } from "@/lib/brand";
import { useMagnetic } from "@/lib/motion";

type Shard = {
  icon: LucideIcon;
  label: string;
  value: string;
  left: string;
  top: string;
  z: number;
  rotate: number;
  delay: number;
  duration: number;
};

const SHARDS: Shard[] = [
  { icon: TrendingUp, label: "1X2", value: "Home 48%", left: "1%", top: "14%", z: 170, rotate: -7, delay: 0, duration: 9 },
  { icon: BarChart3, label: "xG", value: "1.84 — 1.12", left: "80%", top: "10%", z: 210, rotate: 6, delay: 0.8, duration: 10 },
  { icon: Activity, label: "Form", value: "W · W · D · L", left: "84%", top: "52%", z: 120, rotate: -4, delay: 1.6, duration: 8 },
  { icon: ClipboardList, label: "Slip", value: "4 selections", left: "3%", top: "58%", z: 240, rotate: 5, delay: 0.4, duration: 11 },
  { icon: ShieldCheck, label: "Availability", value: "2 ruled out", left: "68%", top: "76%", z: 90, rotate: -3, delay: 2.1, duration: 9 },
  { icon: Sparkles, label: "Signal", value: "Price drift +4%", left: "12%", top: "80%", z: 130, rotate: 4, delay: 1.1, duration: 10 },
];

const STATS = [
  { icon: CalendarClock, value: "3", suffix: "-day", label: "outlook on every board" },
  { icon: Sparkles, value: "2", suffix: "", label: "releases a day on VIP" },
  { icon: ShieldCheck, value: "0", suffix: "", label: "guaranteed wins, ever" },
] as const;

export function Hero() {
  const cta = useMagnetic<HTMLAnchorElement>(0.2);

  return (
    <section id="top" className="relative min-h-[100svh] overflow-hidden pt-28 pb-16 sm:pt-32">
      <div className="scene relative mx-auto flex min-h-[calc(100svh-11rem)] w-full max-w-[78rem] items-center px-4">
        <div className="stage relative w-full">
          {/* floating glass shards — depth layers behind and in front of the slab */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
            {SHARDS.map((shard) => (
              <div
                key={shard.label}
                className="absolute"
                style={{
                  left: shard.left,
                  top: shard.top,
                  transform: `translateZ(${shard.z}px)`,
                }}
              >
                <div
                  className="shard flex items-center gap-2.5"
                  style={
                    {
                      "--rot": `${shard.rotate}deg`,
                      "--delay": `${shard.delay}s`,
                      "--dur": `${shard.duration}s`,
                    } as React.CSSProperties
                  }
                >
                  <span className="grid size-8 place-items-center rounded-lg bg-ink/10 text-primary">
                    <shard.icon className="size-4" />
                  </span>
                  <span className="leading-tight">
                    <span className="block font-mono text-[0.55rem] uppercase tracking-[0.16em] text-ink/45">
                      {shard.label}
                    </span>
                    <span className="block text-[0.78rem] font-medium text-ink/85">{shard.value}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="hero-slab lg lg-vivid relative mx-auto max-w-5xl overflow-hidden">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[90px]" />

            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <span className="eyebrow">
                <span className="live-dot" aria-hidden />
                Sports intelligence · independent
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-ink/5 px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-ink/55">
                <ShieldCheck className="size-3 text-primary" aria-hidden />
                sample data is labelled
              </span>
            </div>

            <h1 className="hero-title mt-7">
              See beyond
              <br />
              <span className="lime">the odds.</span>
            </h1>

            <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-ink/62 sm:text-[1.08rem]">
              Form, injuries and market prices in one clear picture. ODD-Vantage weighs the evidence,
              shows the probability, and keeps uncertainty in plain sight.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <AppLink
                to="/home"
                className="btn btn-primary"
                ref={cta.ref}
                onPointerMove={cta.onPointerMove}
                onPointerLeave={cta.onPointerLeave}
              >
                Enter the app
                <ArrowRight className="size-4" aria-hidden />
              </AppLink>
              <a href="#how" className="btn btn-ghost">
                How it works
                <ChevronDown className="size-4" aria-hidden />
              </a>
            </div>

            <div className="mt-10 grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-3">
              {STATS.map((stat) => (
                <div key={stat.label} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-ink/10 bg-ink/5 text-primary">
                    <stat.icon className="size-[1.05rem]" aria-hidden />
                  </span>
                  <p className="leading-tight">
                    <span className="stat-num text-ink">
                      <span data-count={stat.value} data-suffix={stat.suffix}>
                        0
                      </span>
                    </span>
                    <span className="mt-1 block text-[0.78rem] leading-snug text-ink/50">{stat.label}</span>
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.72rem] text-ink/40">
              <span className="inline-flex items-center gap-1.5">
                <BrainCircuit className="size-3.5" aria-hidden /> Model-weighted, not guesswork
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden /> Built for reading the game
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.12em]">
                18+ · no guaranteed wins
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ink/35 sm:flex">
        <div className="scroll-cue" aria-hidden>
          <i />
        </div>
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.24em]">scroll</span>
      </div>
    </section>
  );
}
