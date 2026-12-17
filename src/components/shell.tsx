import { Link } from "@tanstack/react-router";
import { ChevronLeft, LayoutGrid, Crown, Bell, User } from "lucide-react";
import { HeaderWordmark } from "@/components/logo";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useUI } from "@/lib/ui-store";
import { subscribeScrollY } from "@/lib/scroll-hub";

export function Shell({
  title,
  subtitle,
  children,
  action,
  back,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  back?: { to: string; label?: string };
  wide?: boolean;
}) {
  const xp = useUI((s) => s.xp);
  const vip = useUI((s) => s.vip);
  const unseen = useUI((s) => s.seen.length);
  const [scrolled, setScrolled] = useState(false);

  // One scroll state drives the whole simultaneous morph: Vantage script
  // shrinks into the odd (which grows 20%), the floating menu/profile
  // buttons lose their circular outline, and the dock shrinks (its own
  // listener) revealing the odd + Vantage lockup.
  useEffect(() => subscribeScrollY((y) => setScrolled((prev) => (prev === y > 40 ? prev : y > 40))), []);

  return (
    <div
      className={cn(
        "relative min-h-screen bg-background text-foreground",
        scrolled && "is-scrolled",
      )}
    >
      <div className="aurora pointer-events-none fixed inset-0 opacity-60" />
      <div className="field-grid pointer-events-none fixed inset-0 opacity-40" />
      <div className={cn("relative z-10 mx-auto min-h-screen pb-28", wide ? "max-w-5xl" : "max-w-3xl")}>
        <header className="glass-nav sticky top-0 z-20 px-[0.7rem] py-[0.55rem]">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="flex min-w-0 items-center gap-1 justify-self-start">
              {back && (
                <Link
                  to={back.to}
                  aria-label={back.label ?? "Back"}
                  className="press -ml-1 grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover-lift"
                >
                  <ChevronLeft className="size-4" />
                </Link>
              )}
            </div>
            <HeaderWordmark to="/home" className="justify-self-center" />
            <div className="flex shrink-0 items-center justify-end gap-1.5">
              {action}
              <Link
                to="/alerts"
                aria-label="Alerts"
                className={cn(
                  "press relative grid size-9 place-items-center rounded-full border border-border/60 text-muted-foreground hover-lift bg-surface-2/40 hover:bg-surface-2/60",
                  unseen > 0 ? "border-accent/40 text-accent bg-accent/5" : "",
                )}
              >
                <Bell className={cn("size-4", unseen > 0 && "text-accent animate-pulse-slow")} />
                {unseen > 0 && (
                  <span className="absolute top-1 right-1 size-2 rounded-full bg-negative"></span>
                )}
              </Link>
              <Link
                to="/vip"
                aria-label="VIP"
                className={cn(
                  "press grid size-9 place-items-center rounded-full border border-primary/20 bg-primary/5 text-primary hover-lift",
                  vip ? "border-primary/40 bg-primary/10 shadow-[0_0_12px_-4px_color-mix(in_oklab,var(--color-primary)_60%_transparent)]" : "",
                )}
              >
                <Crown className={cn("size-4", vip && "animate-pulse-slow")} />
              </Link>
            </div>
          </div>
          <div className="mt-1 min-w-0 text-center">
            {subtitle && (
              <p className="font-mono text-[0.55rem] uppercase tracking-widest text-primary">{subtitle}</p>
            )}
            <h1 className="truncate font-display text-[0.9rem] font-semibold leading-tight">{title}</h1>
          </div>
        </header>

        {/* Floating menu (left) + profile (right), just below the header.
            Icon-only, icons 25% smaller than the old header buttons
            (size-3 vs size-4); the circular outline softly fades out on
            scroll, simultaneously with the logo morph above. */}
        <Link
          to="/more"
          aria-label="Menu — all pages"
          className="float-btn float-btn-left press"
        >
          <LayoutGrid className="size-[0.94rem]" />
        </Link>
        <Link
          to="/profile"
          aria-label="Profile"
          className="float-btn float-btn-right press"
        >
          <User className="size-[0.94rem]" />
        </Link>

        <main className="px-5 py-6">{children}</main>
      </div>
    </div>
  );
}
