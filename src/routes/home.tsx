import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  ChevronRight,
  Flame,
  LineChart,
  Radar,
  Sparkles,
  Ticket,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { BrandLockup } from "@/components/logo";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SplashGate } from "@/components/splash-gate";
import { DisclaimerGate } from "@/components/disclaimer-gate";
import { Onboarding } from "@/components/onboarding";
import { useAccounts, useSessionUser } from "@/lib/accounts";
import { Chip, DemoTag, Panel, Section, Stat, TierBadge } from "@/components/app-ui";
import { edgeOf, NEWS, pct, upcomingWindow } from "@/lib/board";
import { usePrefs } from "@/lib/prefs";
import { useUI } from "@/lib/ui-store";
import { levelFor, RELEASES, TIERS, tierFixtures } from "@/lib/insights";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/home")({
  component: Home,
});

const QUICK = [
  { to: "/predictions", label: "Tier board", icon: Radar, tone: "primary" as const },
  { to: "/feed", label: "Feed", icon: Flame, tone: "default" as const },
  { to: "/capture", label: "Capture slip", icon: Sparkles, tone: "accent" as const },
  { to: "/analytics", label: "Analytics", icon: LineChart, tone: "default" as const },
];

function Home() {
  const name = usePrefs((s) => s.name);
  const slip = usePrefs((s) => s.slip);
  const xp = useUI((s) => s.xp);
  const level = levelFor(xp);
  const board = upcomingWindow();
  const live = board.filter((f) => f.status === "live");
  const topEdges = [...board].sort((a, b) => edgeOf(b.model, b.odds) - edgeOf(a.model, a.odds)).slice(0, 3);
  const sessionUser = useSessionUser();
  const completeOnboarding = useAccounts((s) => s.completeOnboarding);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const showOnboarding = Boolean(sessionUser && !sessionUser.onboarded && !onboardingDone);

  return (
    <>
      <SplashGate />
      <DisclaimerGate />
      {showOnboarding && sessionUser && (
        <Onboarding
          name={sessionUser.name}
          onDone={(data) => {
            completeOnboarding(data);
            if (data.sport) {
              const has = usePrefs.getState().sports.includes(data.sport);
              if (!has) usePrefs.getState().toggleSport(data.sport);
            }
            setOnboardingDone(true);
          }}
        />
      )}
    <Shell title="Today's desk" subtitle="Model vs market" wide>
      <ScrollReveal>
      <section className="glass relative overflow-hidden rounded-2xl p-4">
        <div className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-primary/15 blur-3xl" aria-hidden />
        {sessionUser && (
          <BrandLockup className="home-hero-logo relative z-[1] mb-4" />
        )}
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-primary">
              {name ? `Welcome back, ${name.split(" ")[0]}` : "Research-led matchday"}
            </p>
            <h2 className="mt-1.5 font-display text-xl font-semibold leading-tight sm:text-2xl">
              Read the game before the whistle.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Probabilities, market prices and the risks behind every selection.
              Nothing here is guaranteed — and the board says so.
            </p>
          </div>
          <DemoTag>Sample board</DemoTag>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-2">
          <Link
            to="/predictions"
            className="press inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Open tier board
            <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/slip"
            className="press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-semibold"
          >
            <Ticket className="size-4" />
            Slip {slip.length > 0 && <span className="font-mono text-primary">{slip.length}</span>}
          </Link>
        </div>
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="On the board" value={String(board.length)} hint="Research fixtures" />
        <Stat label="Live now" value={String(live.length)} hint="In-play reads" tone="live" />
        <Stat label="Top edge" value={topEdges[0] ? `${pct(edgeOf(topEdges[0].model, topEdges[0].odds), 1)}` : "—"} hint={topEdges[0]?.homeShort} tone="primary" />
        <Stat label="Slip" value={String(slip.length)} hint="Selections held" tone={slip.length ? "accent" : "default"} />
      </div>
      </ScrollReveal>

      <Section title="Tier board" hint="Four tiers, capped at four selections each." action={<Link to="/predictions" className="text-xs text-primary">All tiers</Link>}>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {TIERS.map((tier, i) => {
            const picks = tierFixtures(tier);
            return (
              <ScrollReveal key={tier} delay={i * 70} className="h-full">
                <Link to="/predictions" className="tap-row glass block h-full rounded-2xl p-3">
                  <TierBadge tier={tier} />
                  <p className="mt-2 font-display text-lg font-semibold">{picks.length}<span className="text-sm text-muted-foreground">/{4}</span></p>
                  <p className="mt-0.5 text-[0.66rem] leading-snug text-muted-foreground">selections released</p>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </Section>

      <Section title="Where the price looks off" hint="Model probability minus market implied probability." action={<Link to="/research" className="text-xs text-primary">Research</Link>}>
        <div className="space-y-2.5">
          {topEdges.map((event, i) => {
            const edge = edgeOf(event.model, event.odds);
            return (
              <ScrollReveal key={event.id} delay={i * 80}>
              <Link
                to="/match/$eventId"
                params={{ eventId: event.id }}
                className="tap-row glass flex items-center gap-3 rounded-2xl p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {event.homeShort} <span className="text-muted-foreground">vs</span> {event.awayShort}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {event.competition} · {event.selection}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm text-primary">{pct(event.model)}</p>
                  <p className={cn("font-mono text-[0.66rem]", edge >= 0 ? "text-primary" : "text-negative")}>
                    {edge >= 0 ? "+" : ""}{pct(edge, 1)} edge
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </Section>

      <Section title="Release schedule" hint="Two daily releases in the VIP concept.">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {RELEASES.map((release, i) => (
            <ScrollReveal key={release.id} delay={i * 80} className="h-full">
            <div className="glass h-full rounded-2xl p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-2 text-sm font-semibold">
                  <CalendarClock className="size-4 text-primary" />
                  {release.label}
                </p>
                <span className={cn("rounded-full px-2 py-0.5 text-[0.6rem] font-semibold", release.status === "Published" ? "bg-primary/15 text-primary" : "bg-surface-2 text-muted-foreground")}>
                  {release.status}
                </span>
              </div>
              <p className="mt-2 font-mono text-base font-semibold">{release.time}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{release.detail}</p>
            </div>
            </ScrollReveal>
          ))}
        </div>
      </Section>

      <Section title="Jump back in" hint="The short path to everything else.">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {QUICK.map((item, i) => (
            <ScrollReveal key={item.to} delay={i * 70} className="h-full">
              <Link to={item.to} className="tap-row glass flex h-full flex-col gap-2 rounded-2xl p-3">
                <item.icon className={cn("size-4", item.tone === "primary" ? "text-primary" : item.tone === "accent" ? "text-accent" : "text-foreground")} />
                <span className="text-xs font-semibold">{item.label}</span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </Section>

      <Section title="Progression X" hint="Research habits, not betting volume." action={<Link to="/progression" className="text-xs text-primary">Open</Link>}>
        <ScrollReveal>
        <Panel className="p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold">
                <Zap className="size-4 text-primary" />
                {level.current.name}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {xp} XP {level.next ? `· ${level.next.at - xp} to ${level.next.name}` : "· top level"}
              </p>
            </div>
            <TrendingUp className="size-5 text-primary" />
          </div>
          <div className="mt-3">
            <div className="dual-bar"><span style={{ width: `${level.progress * 100}%` }} /></div>
          </div>
        </Panel>
        </ScrollReveal>
      </Section>

      <Section title="Desk notes" hint="Sample headlines, not a live wire." action={<Link to="/news" className="text-xs text-primary">News</Link>}>
        <div className="space-y-2.5">
          {NEWS.slice(0, 2).map((story, i) => (
            <ScrollReveal key={story.id} delay={i * 80}>
              <Link to="/news" className="tap-row glass block rounded-2xl p-3.5">
                <p className="text-[0.62rem] uppercase tracking-wider text-primary">{story.tag} · {story.source} · {story.ago}</p>
                <p className="mt-1 text-sm font-semibold">{story.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{story.summary}</p>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </Section>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[0.68rem] text-muted-foreground">
        <Sparkles className="size-3.5 text-primary" />
        Research and estimates only. 18+. No guaranteed outcomes.
      </p>
    </Shell>
    </>
  );
}
