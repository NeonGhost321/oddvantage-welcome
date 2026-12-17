import { Link } from "@tanstack/react-router";
import { BrandLockup } from "@/components/logo";
import { cn } from "@/lib/cn";

/**
 * START page — the new / entry point. Shows the ODDVANTAGE brand
 * with a "Begin" CTA that goes to /home (app mode) or /landing (guest).
 */
export function START() {
  return (
    <main className="start min-h-screen flex flex-col items-center justify-center px-6 bg-splash">
      <div className="start-aurora" aria-hidden="true" />
      <div className="start-vignette" aria-hidden="true" />

      <div className="relative z-10 text-center space-y-8">
        <BrandLockup className="start-logo mx-auto" />
        
        <p className="start-tagline font-mono text-[0.7rem] uppercase tracking-[0.22em] text-primary/70">
          Sports intelligence
        </p>

        <Link
          to="/home"
          className="start-cta press inline-flex items-center gap-3 px-8 py-4 rounded-full border border-border/60 bg-surface/60 text-foreground font-semibold text-[0.8rem] uppercase tracking-[0.1em]"
        >
          Begin
          <span aria-hidden="true">→</span>
        </Link>

        <p className="start-hint text-[0.6rem] uppercase tracking-wider text-muted-foreground/60">
          Or continue as guest <Link to="/landing" className="text-primary hover:underline">→</Link>
        </p>
      </div>
    </main>
  );
}
