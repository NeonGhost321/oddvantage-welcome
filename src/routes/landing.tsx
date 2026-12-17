import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BrainCircuit,
  ChevronRight,
  LifeBuoy,
  Mail,
  Menu,
  MessageCircle,
  Newspaper,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { type CSSProperties, type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/logo";
import { ThemeIconButton } from "@/components/theme-toggle";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SplashGate } from "@/components/splash-gate";
import { isAppMode } from "@/lib/app-mode";

export const Route = createFileRoute("/landing")({
  component: Landing,
});

const NAV = [
  { to: "/news", label: "News" },
  { to: "/predictions", label: "Predictions" },
  { to: "/about", label: "About" },
  { to: "/how-to-use", label: "Guide" },
  { to: "/support", label: "Support" },
] as const;

const MARQUEE = ["Football", "Basketball", "Tennis", "Golf", "NFL", "Ice hockey", "Cricket", "MMA"];

const FEATURES = [
  {
    icon: Sparkles,
    kicker: "AI predictions",
    title: "See the edge before kickoff",
    body: "Our model weighs form, injuries and market prices to show where the odds look off.",
  },
  {
    icon: Newspaper,
    kicker: "News",
    title: "Stay ahead",
    body: "The game never stands still. Keep up with the stories and signals that move a match.",
  },
  {
    icon: TrendingUp,
    kicker: "Predictions · 3 days",
    title: "Model vs market",
    body: "Every pick shows our probability next to the bookmaker's, so the value is visible.",
  },
  {
    icon: ShieldCheck,
    kicker: "Honest uncertainty",
    title: "Risks in plain sight",
    body: "Missing data and risks are always spelled out. No guaranteed outcomes, ever.",
  },
  {
    icon: BrainCircuit,
    kicker: "Ask anything",
    title: "Plain-English breakdowns",
    body: "Upload a screenshot and get a plain-English breakdown from the assistant.",
  },
] as const;

const TEAM = [
  { initials: "NN", name: "Nuel Nathanel", role: "Founder & product lead" },
  { initials: "AO", name: "Ada Okafor", role: "Head of modelling" },
  { initials: "TL", name: "Tobi Lawal", role: "Data engineering" },
  { initials: "GM", name: "Grace Mensah", role: "Community & support" },
] as const;

const TESTIMONIALS = [
  {
    quote: "The explanations finally tell me why a pick is rated, not just that it is.",
    name: "Chidi E.",
    place: "Lagos",
  },
  {
    quote: "Slip analysis caught two picks that relied on the same thing. Saved me.",
    name: "Sarah K.",
    place: "London",
  },
  {
    quote: "Clean, fast and honest about uncertainty. Rare in this space.",
    name: "Marco R.",
    place: "Milan",
  },
] as const;

const BOARDS = [
  {
    id: "river",
    league: "Premier Division",
    kickoff: "Sat 17:30",
    home: "Riverside FC",
    away: "Kingsport",
    model: 0.58,
    market: 0.49,
    price: "2.04",
    tier: "Core",
  },
  {
    id: "aurora",
    league: "Continental Cup",
    kickoff: "Sun 20:00",
    home: "Aurora United",
    away: "Meridian",
    model: 0.44,
    market: 0.51,
    price: "1.96",
    tier: "Value",
  },
  {
    id: "harbour",
    league: "Coastal League",
    kickoff: "Tue 19:45",
    home: "Harbour City",
    away: "Northgate",
    model: 0.63,
    market: 0.56,
    price: "1.79",
    tier: "Core",
  },
  {
    id: "summit",
    league: "Highland Series",
    kickoff: "Wed 18:15",
    home: "Summit Athletic",
    away: "Valley Rovers",
    model: 0.37,
    market: 0.43,
    price: "2.32",
    tier: "Watch",
  },
] as const;

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${((i * 37) % 94) + 3}%`,
  size: `${2 + (i % 3)}px`,
  delay: `${(i % 6) * 1.1}s`,
  duration: `${9 + (i % 5) * 2.4}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 8)}px`,
}));

function spot(e: ReactPointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

function Landing() {
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isAppMode()) void navigate({ to: "/home", replace: true });
  }, [navigate]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const apply = () => {
      raf = 0;
      hero.style.setProperty("--par", `${Math.min(window.scrollY, 1000)}px`);
      hero.style.setProperty("--park", String(Math.min(window.scrollY / 900, 1)));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    apply();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="landing relative min-h-screen bg-background text-foreground">
      <SplashGate />
      <div className="aurora pointer-events-none fixed inset-0" />
      <div className="field-grid pointer-events-none fixed inset-0 opacity-40" />

      <div className="border-b border-border/60 bg-surface/40">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center text-[0.72rem] text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="live-dot size-1.5 rounded-full bg-primary" />
            <span className="font-medium text-foreground/85">Live now</span>
            <span className="hidden sm:inline">AI predictions for the next 3 days are in</span>
          </span>
          <Link to="/predictions" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
            See picks <ArrowRight className="size-3" />
          </Link>
        </div>
      </div>

      <header className="glass-header sticky top-0 z-40">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Wordmark />
          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className="press hover:text-foreground">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/auth" className="press hidden px-3 text-sm text-muted-foreground hover:text-foreground sm:inline">
              Log in
            </Link>
            <ThemeIconButton />
            <Link
              to="/home"
              className="press inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Get started
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              className="press grid size-10 place-items-center rounded-full border border-border text-muted-foreground lg:hidden"
              aria-expanded={menu}
              aria-label={menu ? "Close menu" : "Open menu"}
            >
              {menu ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
        {menu && (
          <div className="border-t border-border px-4 py-3 lg:hidden">
            <div className="mx-auto flex max-w-6xl flex-col gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenu(false)}
                  className="tap-row flex items-center justify-between rounded-xl px-3 py-2.5 text-sm hover:bg-elevated"
                >
                  {item.label}
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              ))}
              <Link to="/auth" onClick={() => setMenu(false)} className="tap-row rounded-xl px-3 py-2.5 text-sm hover:bg-elevated">
                Log in
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        <section
          ref={heroRef}
          className="hero-parallax relative mx-auto w-full max-w-6xl px-4 pt-14 pb-14 sm:pt-20 lg:pt-24"
        >
          <div className="hero-layer" aria-hidden>
            <span className="hero-glow hero-glow-a" />
            <span className="hero-glow hero-glow-b" />
            <PitchVisual />
            <div className="landing-particles">
              {PARTICLES.map((p, i) => (
                <span
                  key={i}
                  style={
                    {
                      left: p.left,
                      width: p.size,
                      height: p.size,
                      animationDelay: p.delay,
                      animationDuration: p.duration,
                      "--drift": p.drift,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>

          <div className="hero-content relative z-10 mx-auto max-w-3xl text-center">
            <p className="hero-in inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-primary">
              <span className="live-dot size-1.5 rounded-full bg-primary" />
              Model probability · Market price
              <Link to="/predictions" className="inline-flex items-center gap-1 text-foreground underline decoration-primary/40 underline-offset-2">
                Compare <ArrowRight className="size-3" />
              </Link>
            </p>
            <p className="hero-in mt-6 font-mono text-[0.72rem] uppercase tracking-[0.22em] text-muted-foreground" style={{ animationDelay: "90ms" }}>
              Sports intelligence. A different perspective.
            </p>
            <h1 className="hero-in mt-4 font-display text-[3rem] font-semibold leading-[0.98] sm:text-[4.6rem] lg:text-[5.4rem]" style={{ animationDelay: "180ms" }}>
              <span className="block text-foreground/90">ODD-Vantage</span>
              <span className="block">See beyond <span className="text-primary">the odds.</span></span>
            </h1>
            <p className="hero-in mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg" style={{ animationDelay: "270ms" }}>
              Form. Injuries. Market prices. A clearer picture of every match — with uncertainty in plain sight.
            </p>
            <div className="hero-in mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "360ms" }}>
              <Link
                to="/home"
                className="press inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Enter the app
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/predictions"
                className="press inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-semibold"
              >
                Browse predictions
              </Link>
            </div>
          </div>

          <div className="hero-board relative z-10 mx-auto mt-10 max-w-3xl">
            <ScrollReveal delay={150}>
              <MatchBoard />
            </ScrollReveal>
          </div>

          <div className="relative z-10 mt-10 overflow-hidden border-y border-border/60 py-3">
            <div className="marquee flex w-max gap-6 text-sm text-muted-foreground">
              {[...MARQUEE, ...MARQUEE].map((sport, i) => (
                <span key={`${sport}-${i}`} className="inline-flex items-center gap-6 whitespace-nowrap">
                  <span>{sport}</span>
                  <span className="text-primary">✦</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section">
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <p className="landing-eyebrow">The bigger picture</p>
              <h2 className="landing-h2">An edge. Not a guess.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Research, model probability and market context in one place — designed to help you read the game, not chase it.
              </p>
            </ScrollReveal>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((item, i) => (
                <ScrollReveal key={item.title} delay={i * 90} className="h-full">
                  <article className="glass spot-card h-full rounded-2xl p-4" onPointerMove={spot}>
                    <span className="grid size-9 place-items-center rounded-xl bg-primary/12 text-primary">
                      <item.icon className="size-4" />
                    </span>
                    <p className="mt-3 font-mono text-[0.64rem] uppercase tracking-[0.18em] text-primary">{item.kicker}</p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold">{item.title}</h3>
                    <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{item.body}</p>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section">
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <p className="landing-eyebrow">Our team</p>
              <h2 className="landing-h2">People behind the model.</h2>
            </ScrollReveal>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM.map((person, i) => (
                <ScrollReveal key={person.name} delay={i * 90} className="h-full">
                  <article className="glass spot-card h-full rounded-2xl p-4" onPointerMove={spot}>
                    <div className="grid size-10 place-items-center rounded-full border border-primary/25 bg-primary/10 font-display text-xs font-semibold text-primary">
                      {person.initials}
                    </div>
                    <p className="mt-3 font-semibold">{person.name}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{person.role}</p>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section">
          <div className="mx-auto w-full max-w-6xl px-4">
            <ScrollReveal>
              <p className="landing-eyebrow">What users say</p>
              <h2 className="landing-h2">A little clarity goes a long way.</h2>
            </ScrollReveal>
            <div className="mt-6 grid gap-2.5 md:grid-cols-3">
              {TESTIMONIALS.map((item, i) => (
                <ScrollReveal key={item.name} delay={i * 90} className="h-full">
                  <blockquote className="glass spot-card h-full rounded-2xl p-4" onPointerMove={spot}>
                    <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">“{item.quote}”</p>
                    <footer className="mt-3 text-sm">
                      <span className="font-semibold text-foreground">{item.name}</span>
                      <span className="text-muted-foreground"> · {item.place}</span>
                    </footer>
                  </blockquote>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section pb-8">
          <div className="mx-auto grid w-full max-w-6xl gap-2.5 px-4 lg:grid-cols-2">
            <ScrollReveal className="h-full">
              <article className="glass spot-card h-full rounded-2xl p-5" onPointerMove={spot}>
                <div className="flex items-center gap-2 text-primary">
                  <MessageCircle className="size-5" />
                  <p className="font-mono text-[0.66rem] uppercase tracking-[0.18em]">Support bot</p>
                </div>
                <h2 className="mt-3 font-display text-xl font-semibold">Ask the Vantage assistant</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Ask about predictions, the app or your account. Honest answers, no hype.
                </p>
                <Link
                  to="/support"
                  className="press mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Chat now
                  <ArrowRight className="size-4" />
                </Link>
              </article>
            </ScrollReveal>

            <ScrollReveal delay={120} className="h-full">
              <article className="glass spot-card h-full rounded-2xl p-5" onPointerMove={spot}>
                <div className="flex items-center gap-2 text-primary">
                  <Mail className="size-5" />
                  <p className="font-mono text-[0.66rem] uppercase tracking-[0.18em]">Help centre</p>
                </div>
                <h2 className="mt-3 font-display text-xl font-semibold">Weekly picks by mail</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Our best research and news, once a week. Or write to{" "}
                  <a href="mailto:support@oddvantage.app" className="text-primary hover:underline">support@oddvantage.app</a>.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Link
                  to="/support"
                  className="press inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold"
                >
                  <LifeBuoy className="size-4" />
                  Visit support
                </Link>
                  <Link
                    to="/auth"
                    className="press inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold"
                  >
                    Join
                  </Link>
                </div>
              </article>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border bg-surface/40">
        <ScrollReveal>
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Model probabilities, market comparison and research for people who want the reasoning, not a tip.
            </p>
          </div>
          <FooterCol title="Product" links={[{ to: "/home", label: "Home" }, { to: "/predictions", label: "Predictions" }, { to: "/news", label: "News" }, { to: "/live", label: "Live" }]} />
          <FooterCol title="Company" links={[{ to: "/about", label: "About" }, { to: "/how-to-use", label: "Guide" }, { to: "/support", label: "Support" }, { to: "/status", label: "Status" }]} />
          <FooterCol title="Legal" links={[{ to: "/disclaimer", label: "Disclaimer" }, { to: "/terms", label: "Terms" }, { to: "/privacy", label: "Privacy" }, { to: "/how-to-use", label: "Responsible use" }]} />
        </div>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 border-t border-border px-4 py-5 text-[0.68rem] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ODD-Vantage. 18+ · Research and estimates only, never guaranteed outcomes. Bet responsibly.</p>
          <p>Not affiliated with any bookmaker or league.</p>
        </div>
        </ScrollReveal>
      </footer>
    </div>
  );
}

function MatchBoard() {
  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % BOARDS.length);
      setTick((t) => t + 1);
    }, 3600);
    return () => window.clearInterval(id);
  }, [paused]);

  const board = BOARDS[index];
  const drift = ((tick + index) % 3 - 1) * 0.01;
  const market = Math.min(0.95, Math.max(0.05, board.market + drift));
  const edge = Math.round((board.model - market) * 100);

  return (
    <div
      className="glass overflow-hidden rounded-3xl text-left"
      role="region"
      aria-roledescription="carousel"
      aria-label="Sample match boards"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="live-dot size-1.5 rounded-full bg-primary" />
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-primary">Sample board</p>
          <p className="text-xs text-muted-foreground">· {board.league}</p>
        </div>
        <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-primary">
          {board.tier}
        </span>
      </div>

      <div key={board.id} className="board-enter grid gap-4 px-4 py-4 sm:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground">{board.kickoff}</p>
          <p className="mt-2 font-display text-xl font-semibold leading-tight">
            {board.home}
            <span className="mt-0.5 block text-sm font-normal text-muted-foreground">vs {board.away}</span>
          </p>
          <div className="mt-4 flex items-end gap-2">
            <span className={`font-display text-2xl font-semibold ${edge >= 0 ? "text-primary" : "text-accent"}`}>
              {edge > 0 ? "+" : ""}
              {edge}%
            </span>
            <span className="pb-1 text-xs text-muted-foreground">model edge</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <BoardBar label="Model" value={board.model} primary />
          <BoardBar label="Market" value={market} />
          <p className="text-[0.68rem] text-muted-foreground">Sample price {board.price}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-4 py-2.5">
        <p className="text-[0.66rem] text-muted-foreground">Sample data — illustrative only, not live odds.</p>
        <div className="flex items-center gap-1.5">
          {BOARDS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show sample board ${i + 1}: ${item.home} vs ${item.away}`}
              aria-current={i === index}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-5 bg-primary" : "w-1.5 bg-foreground/25 hover:bg-foreground/40"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function BoardBar({ label, value, primary = false }: { label: string; value: number; primary?: boolean }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-[0.68rem] text-muted-foreground">
        <span>{label}</span>
        <span className="font-mono text-foreground/80">{Math.round(value * 100)}%</span>
      </div>
      <div className="board-track">
        <span className={`board-fill${primary ? " is-primary" : ""}`} style={{ width: `${Math.round(value * 100)}%` }} />
      </div>
    </div>
  );
}

function PitchVisual() {
  return (
    <svg className="hero-pitch" viewBox="0 0 900 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <rect x="24" y="20" width="852" height="380" rx="4" />
        <path d="M450 20v380" />
        <circle cx="450" cy="210" r="62" />
        <circle cx="450" cy="210" r="3" fill="currentColor" stroke="none" />
        <rect x="24" y="118" width="120" height="184" />
        <rect x="756" y="118" width="120" height="184" />
        <rect x="24" y="156" width="44" height="108" />
        <rect x="832" y="156" width="44" height="108" />
      </g>
    </svg>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{title}</p>
      <ul className="mt-3 space-y-2 text-sm">
        {links.map((link) => (
          <li key={`${link.to}-${link.label}`}>
            <Link to={link.to} className="press text-muted-foreground hover:text-foreground">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
