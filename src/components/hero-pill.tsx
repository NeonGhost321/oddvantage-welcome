/**
 * Hero pill notification panel — flat edge-to-edge pill with 10% spacing
 * on both sides. When a notification is active, the pill height increases
 * by 10% and width reduces by an extra 5%; the ODDVantage logo rolls up
 * the notification, and the Advantage logo rolls in from below as the
 * pill shrinks back to its original state.
 */
import { useEffect, useState } from "react";
import { BrandLockup } from "@/components/logo";
import { cn } from "@/lib/cn";

export function HeroPill({
  active = false,
  children,
}: {
  active?: boolean;
  children?: React.ReactNode;
}) {
  const [rolled, setRolled] = useState(false);

  useEffect(() => {
    if (active && !rolled) {
      setRolled(true);
    } else if (!active && rolled) {
      setRolled(false);
    }
  }, [active, rolled]);

  return (
    <section
      className={cn(
        "hero-pill relative overflow-hidden rounded-3xl p-4",
        active && "hero-pill--active",
      )}
      aria-label={active ? "New notification" : "Hero panel"}
    >
      {/* Notification content — visible only when active */}
      <div
        className={cn(
          "hero-pill-notify absolute inset-0 flex items-center justify-between px-6 py-4",
          active ? "hero-pill-notify--show" : "hero-pill-notify--hide",
        )}
        aria-hidden={!active}
      >
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-live animate-pulse" />
          <span className="font-display text-sm font-semibold tracking-tight">
            New match intelligence available
          </span>
        </div>
        <button
          type="button"
          className="press inline-flex items-center gap-2 text-xs font-semibold text-primary hover:text-primary/80"
          aria-label="View notification"
          onClick={() => {}}
        >
          View →
        </button>
      </div>

      {/* Default hero content — always present */}
      <div className="hero-pill-content relative z-10">
        {children}
        <span className="hero-pill-odd-logo">
          <BrandLockup className="w-[14rem] h-auto" />
        </span>
        <span className="hero-pill-advantage-logo">
          <img src="/odd-mark.png" alt="Advantage" className="w-[14rem] h-auto" />
        </span>
      </div>
    </section>
  );
}
