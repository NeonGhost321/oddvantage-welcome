import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { DemoTag, Panel, Section, Stat } from "@/components/app-ui";
import { useUI } from "@/lib/ui-store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/cashback")({
  component: Cashback,
});

function Cashback() {
  const cashbackPct = useUI((s) => s.cashbackPct);
  const setCashbackPct = useUI((s) => s.setCashbackPct);
  const vip = useUI((s) => s.vip);

  return (
    <Shell title="Cashback rule" subtitle="Configurable, not a guarantee">
      <DemoTag>Sample board</DemoTag>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Configured rule" value={`${cashbackPct}%`} hint="Of eligible stake" tone="primary" />
        <Stat label="VIP status" value={vip ? "Active" : "Inactive"} hint="₦500/day concept" tone={vip ? "primary" : "default"} />
      </div>

      <Section title="How the rule works" hint="Cashback is a configurable percentage, not automatic profit.">
        <Panel className="p-4">
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>
              The rule is set to <strong>{cashbackPct}%</strong> of eligible stake in this preview.
            </li>
            <li>
              Cashback does <strong>not</strong> offset losses automatically and is not a guarantee of profit.
            </li>
            <li>
              Only VIP plan members are eligible in the VIP concept (₦500/day, two daily releases).
            </li>
            <li>
              Adjust the percentage below to see how the rule would scale — this is a model, not a payout promise.
            </li>
          </ul>
        </Panel>
      </Section>

      <Section title="Configure the rule" hint="Range 0–50%. Stored in your browser only.">
        <Panel className="p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">Cashback %</span>
              <span className="font-mono text-sm text-primary">{cashbackPct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={cashbackPct}
              onChange={(e) => setCashbackPct(Number(e.target.value))}
              className="w-full h-2 bg-surface-2 rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <p className="text-[0.64rem] text-muted-foreground">
              Changing this updates your stored preference only. It does not trigger any payout.
            </p>
          </div>
        </Panel>
      </Section>

      <p className="mt-5 text-[0.68rem] text-center text-muted-foreground">
        This preview does not place bets or process cashback. The rule is a UI model, not a financial commitment.
      </p>
    </Shell>
  );
}
