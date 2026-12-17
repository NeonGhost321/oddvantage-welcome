import { Link } from "@tanstack/react-router";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("glass-pane-strong rounded-2xl p-5 hover-lift", className)}>{children}</section>;
}

export function Section({
  title,
  hint,
  action,
  children,
  className,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("mt-6 reveal-on-scroll stagger-1", className)}>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
          {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const TONES = {
  default: "text-foreground",
  primary: "text-primary",
  accent: "text-accent",
  negative: "text-negative",
  live: "text-live",
} as const;

export function Stat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <div className={cn("glass-pane rounded-2xl p-4 hover-lift border-b-2", tone === "primary" ? "border-primary/20" : tone === "accent" ? "border-accent/20" : "border-border/40")}>
      <p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-display text-2xl font-semibold leading-none", TONES[tone])}>{value}</p>
      {hint && <p className="mt-1.5 text-[0.68rem] leading-snug text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Chip({
  active,
  onClick,
  children,
  className,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "press min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-semibold transition-all duration-200",
        active
          ? "border-primary bg-primary/20 text-primary shadow-[0_0_12px_-4px_color-mix(in_oklab,var(--color-primary)_50%_transparent)]"
          : "border-border/50 text-muted-foreground hover:text-foreground hover:border-border/80 hover:bg-surface-2/60",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function DemoTag({ children = "Sample data" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-wider text-accent shimmer">
      {children}
    </span>
  );
}

export function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { to: string; label: string };
}) {
  return (
    <div className="glass-pane-strong rounded-2xl p-8 text-center reveal-on-scroll stagger-2">
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && (
        <Link
          to={action.to}
          className="press mt-5 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover-lift"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

const TIER_STYLE: Record<1 | 2 | 3 | 4, string> = {
  1: "bg-primary/15 text-primary border-primary/30",
  2: "bg-positive/15 text-positive border-positive/30",
  3: "bg-accent/15 text-accent border-accent/30",
  4: "bg-muted text-muted-foreground border-border",
};

export function TierBadge({ tier, className }: { tier: 1 | 2 | 3 | 4; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.62rem] font-semibold hover-lift",
        TIER_STYLE[tier],
        className,
      )}
    >
      Tier {tier}
    </span>
  );
}

export function Bar({ value, tone = "primary" }: { value: number; tone?: "primary" | "accent" | "negative" }) {
  const fill =
    tone === "accent"
      ? "linear-gradient(90deg, var(--color-accent), var(--color-primary))"
      : tone === "negative"
        ? "linear-gradient(90deg, var(--color-negative), var(--color-accent))"
        : "linear-gradient(90deg, var(--color-accent), var(--color-primary))";
  return (
    <div className="edge-bar reveal-on-scroll stagger-3">
      <span style={{ width: `${Math.max(0, Math.min(100, value * 100))}%`, background: fill }} />
    </div>
  );
}

export function LinkRow({
  to,
  title,
  body,
  icon: Icon,
  meta,
  tone = "default",
}: {
  to: string;
  title: string;
  body?: string;
  icon: LucideIcon;
  meta?: string;
  tone?: "default" | "primary" | "accent";
}) {
  return (
    <Link
      to={to}
      className={cn("tap-row glass-pane rounded-2xl p-3.5 card-lift", tone === "primary" && "border-primary/10", tone === "accent" && "border-accent/10")}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl transition-colors duration-200",
          tone === "primary" ? "bg-primary/15 text-primary" : tone === "accent" ? "bg-accent/15 text-accent" : "bg-surface-2 text-foreground",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{title}</span>
        {body && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{body}</span>}
      </span>
      {meta && <span className="shrink-0 font-mono text-[0.65rem] text-muted-foreground">{meta}</span>}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:rotate-90" />
    </Link>
  );
}
