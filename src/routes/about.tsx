import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { BrandLockup } from "@/components/logo";
import { ScrollReveal } from "@/components/scroll-reveal";
import { TEAM } from "@/lib/board";

export const Route = createFileRoute("/about")({
  component: About,
});

const TIERS = [
  ["Tier 1", "Strong agreement between model and data. Uncertainty is tight."],
  ["Tier 2", "A real gap versus the price, with a few open questions."],
  ["Tier 3", "The value is there, but variance is high."],
  ["Tier 4", "Exploratory. Interesting, not a confident stake."],
];

function About() {
  return (
    <Shell title="About us" subtitle="ODD-Vantage">
      <div className="mx-auto max-w-2xl space-y-4">
        <ScrollReveal>
          <section className="glass rounded-2xl p-5">
            <BrandLockup className="mb-4 w-28" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              ODD-Vantage is a research desk. We set a model probability next to the market price and say, in plain language, what we do not know. Nothing here is a tipster guarantee.
            </p>
          </section>
        </ScrollReveal>
        <ScrollReveal>
          <section className="glass rounded-2xl p-5">
            <h2 className="font-semibold">How tiers work</h2>
            <ul className="mt-3 space-y-3">
              {TIERS.map(([name, body]) => (
                <li key={name}>
                  <p className="text-sm font-semibold text-primary">{name}</p>
                  <p className="text-sm text-muted-foreground">{body}</p>
                </li>
              ))}
            </ul>
          </section>
        </ScrollReveal>
        <ScrollReveal>
          <section className="glass rounded-2xl p-5">
            <h2 className="font-semibold">The desk</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {TEAM.map((person) => (
                <div key={person.name}>
                  <p className="text-sm font-semibold">{person.name}</p>
                  <p className="text-xs text-muted-foreground">{person.role}</p>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
        <div className="flex gap-4 text-sm">
          <Link to="/how-to-use" className="text-primary">
            Read the guide
          </Link>
          <Link to="/news" className="text-primary">
            News
          </Link>
        </div>
      </div>
    </Shell>
  );
}
