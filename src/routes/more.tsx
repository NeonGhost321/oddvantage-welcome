import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { LayoutGrid, ChevronRight } from "lucide-react";
import { DemoTag, Panel, Section, LinkRow } from "@/components/app-ui";
import { ThemeToggle } from "@/components/theme-toggle";

const PAGES = [
  { to: "/home", title: "Home", body: "Today's desk, tier summary and release schedule", icon: LayoutGrid },
  { to: "/predictions", title: "Prediction centre", body: "Tiers 1–4, capped at four selections each", icon: LayoutGrid },
  { to: "/slip", title: "Your slip", body: "Selections held, combined probability and risk", icon: LayoutGrid },
  { to: "/feed", title: "Feed", body: "Desk activity, releases and sample headlines", icon: LayoutGrid },
  { to: "/analytics", title: "History & Analytics", body: "Model read, edge by tier, sample results", icon: LayoutGrid },
  { to: "/analysis", title: "Analysis", body: "AI match and performance analysis, ranked edges", icon: LayoutGrid },
  { to: "/volt-desk", title: "VOLT DESK", body: "Research Desk engines, pipeline and risk signals", icon: LayoutGrid },
  { to: "/alerts", title: "Alerts", body: "Live, strong-edge, Tier 1 and availability alerts", icon: LayoutGrid },
  { to: "/selections", title: "Selections", body: "Manage held predictions and combined probability", icon: LayoutGrid },
  { to: "/cashback", title: "Cashback rule", body: "Configurable 25% rule, VIP concept", icon: LayoutGrid },
  { to: "/notifications", title: "Notifications", body: "Desk alerts and release reminders", icon: LayoutGrid },
  { to: "/avis", title: "AVIS Intelligence", body: "Vantage assistant for board questions", icon: LayoutGrid },
  { to: "/progression", title: "Progression X", body: "Levels, XP, streak and badges", icon: LayoutGrid },
  { to: "/vip", title: "VIP & Royalty", body: "₦500/day concept, two daily releases", icon: LayoutGrid },
  { to: "/capture", title: "Capture slip", body: "Paste selection IDs and parse risk", icon: LayoutGrid },
  { to: "/match/$eventId", title: "Match Centre", body: "Overview, Statistics, Players, Form, H2H, Injuries, AI Analysis", icon: LayoutGrid },
  { to: "/live", title: "Live", body: "Live board and in-play reads", icon: LayoutGrid },
  { to: "/now-playing", title: "Now Playing", body: "Currently playing media and live desk video", icon: LayoutGrid },
  { to: "/browse", title: "Browser", body: "Browse the full fixture board", icon: LayoutGrid },
  { to: "/news", title: "News", body: "Sample headlines from sports desks", icon: LayoutGrid },
  { to: "/weather", title: "Weather", body: "Matchday conditions (sample)", icon: LayoutGrid },
  { to: "/research", title: "Research Gate", body: "Desk notes and methodology", icon: LayoutGrid },
  { to: "/messages", title: "Messages", body: "Desk conversation (sample)", icon: LayoutGrid },
  { to: "/profile", title: "Profile", body: "Your name, sports and slip", icon: LayoutGrid },
  { to: "/history", title: "History", body: "Past picks and outcomes (sample)", icon: LayoutGrid },
  { to: "/status", title: "Data status", body: "Provenance and feed status", icon: LayoutGrid },
  { to: "/about", title: "About", body: "The desk, tiers and team", icon: LayoutGrid },
  { to: "/support", title: "Support", body: "Help and contact", icon: LayoutGrid },
  { to: "/how-to-use", title: "How to use", body: "User guide", icon: LayoutGrid },
  { to: "/browser", title: "Browser tools", body: "App utilities", icon: LayoutGrid },
  { to: "/disclaimer", title: "Disclaimer", body: "Important notices before you enter", icon: LayoutGrid },
] as const;

export const Route = createFileRoute("/more")({
  component: More,
});

function More() {
  return (
    <Shell title="More pages" subtitle="Everything in ODD-Vantage">
      <DemoTag>Sample board</DemoTag>

      <Section title="All routes" hint="Every page in the app is linked here — nothing is orphaned.">
        <div className="space-y-2">
          {PAGES.map((page) => (
            <Link
              key={page.to}
              to={page.to === "/match/$eventId" ? "/match/$eventId" : page.to}
              params={page.to === "/match/$eventId" ? { eventId: "ars-che" } : undefined}
              className="tap-row glass flex items-center gap-3 rounded-2xl p-3.5"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-foreground">
                <page.icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <p className="block truncate text-sm font-semibold">{page.title}</p>
                <p className="mt-0.5 block truncate text-xs text-muted-foreground">{page.body}</p>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </Section>

      <Section title="Appearance" hint="Stored on this device only.">
        <Panel className="flex items-center justify-between gap-3 p-4">
          <p className="text-sm text-muted-foreground">Theme</p>
          <ThemeToggle />
        </Panel>
      </Section>

      <Panel className="mt-5 p-4">
        <p className="text-[0.64rem] text-muted-foreground">
          All numbers on this preview are illustrative sample data. Nothing is a guarantee, no live feed is connected, and no bets are placed.
        </p>
      </Panel>
    </Shell>
  );
}
