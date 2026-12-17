import type { CSSProperties } from "react";
import { Quote } from "lucide-react";
import { useTilt } from "@/lib/motion";

const TEAM = [
  { initials: "NN", name: "Nuel Nathanel", role: "Founder & product lead" },
  { initials: "AO", name: "Ada Okafor", role: "Head of modelling" },
  { initials: "TL", name: "Tobi Lawal", role: "Data engineering" },
  { initials: "GM", name: "Grace Mensah", role: "Community & support" },
] as const;

const VOICES = [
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

function PersonCard({ person, index }: { person: (typeof TEAM)[number]; index: number }) {
  const tilt = useTilt<HTMLElement>(5);

  return (
    <article
      ref={tilt.ref}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      className="lg tilt p-5"
      data-reveal
      style={{ "--delay": `${index * 70}ms` } as CSSProperties}
    >
      <div className="grid size-12 place-items-center rounded-full border border-primary/25 bg-primary/10 font-display text-[0.82rem] font-semibold text-primary">
        {person.initials}
      </div>
      <p className="mt-4 text-[0.92rem] font-semibold">{person.name}</p>
      <p className="mt-1 text-[0.78rem] text-ink/45">{person.role}</p>
    </article>
  );
}

export function People() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div data-reveal>
            <p className="eyebrow">04 — The people</p>
            <h2 className="h2">
              Behind
              <br />
              the model.
            </h2>
            <p className="lede">
              A small, independent team building a sports intelligence tool that says what it knows —
              and what it doesn't.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3">
              {TEAM.map((person, index) => (
                <PersonCard key={person.name} person={person} index={index} />
              ))}
            </div>
          </div>

          <div className="lg p-6 sm:p-8" data-reveal style={{ "--delay": "120ms" } as CSSProperties}>
            <p className="eyebrow">What people say</p>
            <h2 className="mt-4 font-display text-[clamp(1.5rem,2.6vw,2.2rem)] font-semibold leading-tight tracking-[-0.02em]">
              A little clarity goes a long way.
            </h2>

            <div className="mt-7 space-y-3">
              {VOICES.map((voice, index) => (
                <blockquote
                  key={voice.name}
                  className="rounded-2xl border border-ink/10 bg-ink/[0.035] p-4"
                  data-reveal
                  style={{ "--delay": `${160 + index * 80}ms` } as CSSProperties}
                >
                  <Quote className="size-4 text-primary/70" aria-hidden />
                  <p className="mt-2 text-[0.86rem] leading-relaxed text-ink/65">“{voice.quote}”</p>
                  <footer className="mt-3 text-[0.76rem]">
                    <span className="font-semibold text-ink/85">{voice.name}</span>
                    <span className="text-ink/35"> · {voice.place}</span>
                  </footer>
                </blockquote>
              ))}
            </div>

            <p className="mt-6 border-t border-ink/10 pt-4 text-[0.68rem] leading-relaxed text-ink/30">
              Quotes appear as published on the ODD-Vantage landing page. No results or winnings are
              promised anywhere in this product.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
