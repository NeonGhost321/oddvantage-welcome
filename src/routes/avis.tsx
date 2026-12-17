import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Bot, Sparkles } from "lucide-react";
import { DemoTag, Panel, Section, LinkRow } from "@/components/app-ui";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/avis")({
  component: Avis,
});

function Avis() {
  return (
    <Shell title="AVIS Intelligence" subtitle="Vantage assistant">
      <DemoTag>Sample board</DemoTag>

      <div className="mt-4 flex flex-col gap-3">
        <Panel className="p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-primary/15 text-primary">
              <Bot className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Ask Vantage</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                The assistant answers questions about the board, tiers and slip risk. It works with seeded sample data only — no live feed.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <LinkRow
              to="/predictions"
              title="What's on the board?"
              body="Tier 1–4 selections and their model edges"
              icon={Sparkles}
              tone="primary"
            />
            <LinkRow
              to="/slip"
              title="Analyse my slip"
              body="Shared competitions, combined probability, risk"
              icon={Sparkles}
              tone="accent"
            />
            <LinkRow
              to="/analytics"
              title="Model read"
              body="Sample performance metrics, not a guarantee"
              icon={Sparkles}
              tone="default"
            />
          </div>
        </Panel>

        <Section title="Sample questions" hint="Try asking about any of these.">
          <div className="space-y-2">
            <Link to="/predictions" className="tap-row glass block rounded-xl p-3.5">
              <p className="text-sm font-semibold">What selections are in Tier 1?</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Four picks, capped, with model edges.</p>
            </Link>
            <Link to="/slip" className="tap-row glass block rounded-xl p-3.5">
              <p className="text-sm font-semibold">What's the risk on my slip?</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Shared competitions and combined probability.</p>
            </Link>
            <Link to="/cashback" className="tap-row glass block rounded-xl p-3.5">
              <p className="text-sm font-semibold">How does cashback work?</p>
              <p className="mt-0.5 text-xs text-muted-foreground">25% configurable rule, VIP only, not a guarantee.</p>
            </Link>
          </div>
        </Section>

        <p className="mt-5 text-[0.68rem] text-center text-muted-foreground">
          AVIS is a research assistant. Its answers are based on seeded sample data, not live odds or results.
        </p>
      </div>
    </Shell>
  );
}
