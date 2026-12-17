import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { TrendingUp, Flame, Zap } from "lucide-react";
import { DemoTag, Panel, Section, Stat } from "@/components/app-ui";
import { useUI } from "@/lib/ui-store";
import { levelFor, LEVELS, BADGES } from "@/lib/insights";

export const Route = createFileRoute("/progression")({
  component: Progression,
});

function Progression() {
  const xp = useUI((s) => s.xp);
  const streak = useUI((s) => s.streak);
  const checkIn = useUI((s) => s.checkIn);
  const lastCheckIn = useUI((s) => s.lastCheckIn);
  const level = levelFor(xp);

  return (
    <Shell title="Progression X" subtitle="Research habits, not volume">
      <DemoTag>Sample board</DemoTag>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Level" value={level.current.name} hint={`XP ${xp}`} tone="primary" />
        <Stat label="XP" value={String(xp)} hint="Earned by reading and picking" />
        <Stat label="Streak" value={String(streak)} hint={lastCheckIn ? `Last: ${lastCheckIn}` : "Not started"} tone="accent" />
        <Stat label="Next" value={level.next ? level.next.name : "Top"} hint={level.next ? `${level.next.at - xp} XP to go` : "—"} />
      </div>

      <Section title="Level progress" hint="Each level rewards research activity, not betting.">
        <Panel className="p-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="text-sm font-semibold">{level.current.name}</span>
            <span className="text-sm font-mono text-muted-foreground">{level.next ? `Level ${level.index + 1}` : "Max"}</span>
          </div>
          <div className="dual-bar mb-3">
            <span style={{ width: `${level.progress * 100}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">
            {level.progress * 100}% to {level.next?.name ?? "the top level"}. XP is earned by reading matches, adding picks and checking slip analysis.
          </p>
        </Panel>
      </Section>

      <Section title="Daily check-in" hint="Keep your streak alive. One check-in per day.">
        <Panel className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">{streak > 0 ? `${streak}-day streak` : "Not started"}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {lastCheckIn ? `Last checked in: ${lastCheckIn}` : "Check in to start your streak."}
              </p>
            </div>
            <button
              type="button"
              onClick={checkIn}
              disabled={lastCheckIn === new Date().toISOString().slice(0, 10)}
              className="press inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-40"
            >
              <Flame className="size-4" />
              Check in
            </button>
          </div>
          <p className="mt-3 text-[0.64rem] text-muted-foreground">
            Streaks reward research habits. +25 XP per check-in. This is stored in your browser only.
          </p>
        </Panel>
      </Section>

      <Section title="Badges" hint="Unlocked by research activity.">
        <div className="grid grid-cols-3 gap-3">
          {BADGES.map((badge) => (
            <div key={badge.id} className="glass rounded-xl p-3">
              <p className="text-xs font-semibold">{badge.name}</p>
              <p className="mt-0.5 text-[0.62rem] text-muted-foreground">{badge.detail}</p>
              <p className="mt-1 text-[0.58rem] text-muted-foreground">Need {badge.need} action{badge.need > 1 ? "s" : ""}</p>
            </div>
          ))}
        </div>
      </Section>

      <p className="mt-5 text-[0.68rem] text-center text-muted-foreground">
        Levels and XP are a gamified research layer. They do not reflect betting skill or predict outcomes. Sample data only.
      </p>
    </Shell>
  );
}
