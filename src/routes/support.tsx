import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Assistant } from "@/components/assistant";

export const Route = createFileRoute("/support")({
  component: Support,
});

const FAQ = [
  ["Why do I see sample fixtures?", "This preview runs on a seeded research board so every screen works without a live odds feed. Each card is labelled as research, not a cash tip."],
  ["Are predictions guaranteed?", "No. They are estimates with stated uncertainty. Only stake what you can afford to lose."],
  ["How do I open the assistant?", "Use Chat now on the landing page, a match, or your profile. Questions are sent one at a time."],
  ["How do I change my sports?", "Go to Profile and pick your favourite sports."],
];

function Support() {
  return (
    <Shell title="Support" subtitle="Help centre">
      <div className="mx-auto max-w-2xl space-y-4">
        <Assistant />
        <div className="space-y-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="glass rounded-2xl p-4">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Or write to support@oddvantage.app.
        </p>
      </div>
    </Shell>
  );
}
