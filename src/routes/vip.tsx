import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Crown, Zap, ShieldCheck, Clock } from "lucide-react";
import { DemoTag, Panel, Section, LinkRow } from "@/components/app-ui";
import { VIP_PLANS } from "@/lib/insights";
import { useUI } from "@/lib/ui-store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/vip")({
  component: Vip,
});

function Vip() {
  const vip = useUI((s) => s.vip);
  const setVip = useUI((s) => s.setVip);

  return (
    <Shell title="VIP & Royalty" subtitle="₦500/day · concept">
      <DemoTag>Sample board</DemoTag>

      <Section title="Choose a plan" hint="The VIP concept is a preview model — no payments are processed here.">
        <div className="grid gap-3 sm:grid-cols-3">
          {VIP_PLANS.map((plan) => {
            const isVip = plan.id === "vip";
            return (
              <Panel
                key={plan.id}
                className={cn(
                  "p-5 relative",
                  plan.highlight ? "ring-1 ring-primary/50" : "",
                )}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-wider text-primary-foreground">
                    Featured
                  </span>
                )}
                <div className="flex items-end gap-1 mb-4">
                  <span className="font-display text-2xl font-semibold">{plan.price}</span>
                  <span className="text-xs text-muted-foreground">{plan.cadence.includes("concept") ? "/day" : ""}</span>
                </div>
                <p className="text-sm font-semibold">{plan.name}</p>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className="shrink-0 text-[0.6rem]">{isVip || plan.id === "royalty" ? "✓" : "○"}</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to={plan.to}
                  className="press mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  {plan.cta}
                </Link>
              </Panel>
            );
          })}
        </div>
      </Section>

      <Section title="VIP concept" hint="₦500 per day, two daily releases, up to 10 selections.">
        <Panel className="p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <div className="grid size-8 place-items-center rounded-full bg-primary/15 text-primary">
                <Crown className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">Two daily releases</p>
                <p className="text-xs text-muted-foreground">Morning (11:00) and evening (18:00). Tier 1–4 in the morning, Tier 3–4 plus VIP second release in the evening.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="grid size-8 place-items-center rounded-full bg-primary/15 text-primary">
                <Zap className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">Up to 10 selections</p>
                <p className="text-xs text-muted-foreground">Across Tier 1–4, with full breakdown and slip intelligence.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="grid size-8 place-items-center rounded-full bg-primary/15 text-primary">
                <ShieldCheck className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">25% cashback rule</p>
                <p className="text-xs text-muted-foreground">Configurable percentage of eligible stake. Not a guarantee of profit.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="grid size-8 place-items-center rounded-full bg-primary/15 text-primary">
                <Clock className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">Royalty tier</p>
                <p className="text-xs text-muted-foreground">Invite-only. Early release access and direct desk notes.</p>
              </div>
            </div>
          </div>
        </Panel>
      </Section>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setVip(!vip)}
          className={cn(
            "press inline-flex min-h-10 items-center justify-center gap-1 rounded-full px-4 text-sm font-semibold",
            vip ? "bg-primary text-primary-foreground" : "bg-surface-2 text-foreground",
          )}
        >
          {vip ? "Leave VIP" : "Join VIP (concept)"}
        </button>
        <Link to="/progression" className="press text-xs text-primary underline underline-offset-4">
          See Progression X
        </Link>
      </div>

      <p className="mt-5 text-[0.68rem] text-center text-muted-foreground">
        This preview does not process payments. VIP is a concept model at ₦500/day. No guaranteed wins — ever.
      </p>
    </Shell>
  );
}
