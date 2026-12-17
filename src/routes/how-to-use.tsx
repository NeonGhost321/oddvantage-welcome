import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/how-to-use")({
  component: Guide,
});

const STEPS = [
  ["Read the edge", "Each pick shows our probability vs the bookmaker's. A positive edge means the odds may be generous."],
  ["Open a match", "Tap any card for form, injuries, odds movement and the 'Why this prediction?' explainer."],
  ["Build a slip", "Add picks, then use Analyze on Profile to see shared risks between them."],
  ["Ask the assistant", "Open Chat now on the landing page or profile. One question at a time."],
  ["Refresh anytime", "Tap Refresh at the top of a desk page to reload the board."],
];

function Guide() {
  return (
    <Shell title="How to use" subtitle="Five moves">
      <ol className="mx-auto max-w-2xl space-y-3">
        {STEPS.map(([title, body], i) => (
          <li key={title} className="glass reveal flex gap-4 rounded-2xl p-4" style={{ animationDelay: `${i * 70}ms` }}>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/15 font-mono text-sm text-primary">
              {i + 1}
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
