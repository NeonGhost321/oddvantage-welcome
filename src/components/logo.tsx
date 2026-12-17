import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/cn";
import { asset } from "@/lib/asset";

/**
 * ODD-Vantage brand lockup: the real uploaded logo artwork (chrome "odd"
 * over a lime neon script "Vantage"), cropped from the original poster and
 * keyed to a transparent background so it works on any surface.
 */
export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("brand-lockup", className)}>
      <img src={asset("odd-mark.png")} alt="" className="brand-lockup-img" aria-hidden="true" />
    </span>
  );
}

export function Wordmark({ to = "/landing", className }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={cn("press inline-flex", className)} aria-label="ODD-Vantage home">
      <BrandLockup className="w-[2.97rem]" />
    </Link>
  );
}

/**
 * Header-corner logo, 45% larger on every side than the old centred mark
 * (2.97rem → 4.31rem wide). Two layered crops of the artwork — chrome
 * "odd" over the lime "Vantage" script — so on scroll the script shrinks
 * up into the odd and disappears while the odd itself grows 20%.
 * Drive it with an ancestor `.is-scrolled` (see Shell).
 */
export function HeaderWordmark({ to = "/home", className }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={cn("press inline-flex", className)} aria-label="ODD-Vantage home">
      <span className="header-logo">
        <img src={asset("odd-only.png")} alt="" className="header-logo-odd" aria-hidden="true" />
        <img src={asset("vantage-only.png")} alt="" className="header-logo-vantage" aria-hidden="true" />
      </span>
    </Link>
  );
}
