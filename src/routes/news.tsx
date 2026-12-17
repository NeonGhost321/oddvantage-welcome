import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { ScrollReveal } from "@/components/scroll-reveal";
import { NEWS } from "@/lib/board";

export const Route = createFileRoute("/news")({
  component: NewsPage,
});

function NewsPage() {
  const [lead, ...rest] = NEWS;
  return (
    <Shell title="News" subtitle="Research desk">
      <ScrollReveal>
        <article className="glass overflow-hidden rounded-2xl md:grid md:grid-cols-2">
          <div className="relative min-h-48 bg-[radial-gradient(circle_at_30%_20%,var(--color-accent),transparent_46%),radial-gradient(circle_at_80%_80%,var(--color-primary),transparent_42%)]">
            <p className="absolute bottom-4 left-4 font-mono text-xs uppercase tracking-widest text-primary-foreground">
              {lead.tag}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Top story · {lead.source} · {lead.ago}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold">{lead.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{lead.summary}</p>
          </div>
        </article>
      </ScrollReveal>
      <div className="mt-4 space-y-3">
        {rest.map((story, i) => (
          <ScrollReveal key={story.id} delay={i * 60}>
            <article className="glass rounded-2xl p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                {story.tag} · {story.source} · {story.ago}
              </p>
              <h3 className="mt-1 font-semibold">{story.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{story.summary}</p>
            </article>
          </ScrollReveal>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Headlines are a research set, not a live wire.{" "}
        <Link to="/support" className="text-primary">
          Questions go to support.
        </Link>
      </p>
    </Shell>
  );
}
