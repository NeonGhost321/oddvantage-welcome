import type { CSSProperties, ReactNode } from "react";

const RAW_APP_URL = import.meta.env.VITE_APP_URL as string | undefined;
export const APP_URL = (RAW_APP_URL ?? "http://127.0.0.1:8080").replace(/\/$/, "");

export function appHref(path: string) {
  return `${APP_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function Brand({ size = "3rem" }: { size?: string }) {
  return (
    <span className="brand" style={{ "--size": size } as CSSProperties} aria-hidden>
      <span className="brand-mark" />
      <img className="brand-script" src="/vantage-script.png" alt="" width={360} height={120} />
    </span>
  );
}

export function AppLink({
  to,
  className,
  children,
  magnetic = false,
  ariaLabel,
  onPointerMove,
  onPointerLeave,
  ref,
}: {
  to: string;
  className?: string;
  children: ReactNode;
  magnetic?: boolean;
  ariaLabel?: string;
  onPointerMove?: (event: React.PointerEvent<HTMLAnchorElement>) => void;
  onPointerLeave?: () => void;
  ref?: React.Ref<HTMLAnchorElement>;
}) {
  return (
    <a
      ref={ref}
      href={appHref(to)}
      className={className}
      aria-label={ariaLabel}
      data-magnetic={magnetic ? "true" : undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </a>
  );
}

export const KEY_LINKS = [
  { to: "/home", label: "Home" },
  { to: "/predictions", label: "Predictions" },
  { to: "/news", label: "News" },
  { to: "/slip", label: "Slip builder" },
  { to: "/vip", label: "VIP" },
  { to: "/cashback", label: "Cashback" },
  { to: "/analytics", label: "Analytics" },
  { to: "/progression", label: "Progression" },
] as const;

export const COMPANY_LINKS = [
  { to: "/about", label: "About" },
  { to: "/how-to-use", label: "How to use" },
  { to: "/status", label: "Live data status" },
  { to: "/support", label: "Support" },
  { to: "/notifications", label: "Notifications" },
] as const;

export const LEGAL_LINKS = [
  { to: "/terms", label: "Terms" },
  { to: "/privacy", label: "Privacy" },
  { to: "/disclaimer", label: "Disclaimer" },
] as const;
