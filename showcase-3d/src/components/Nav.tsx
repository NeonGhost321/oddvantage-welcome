import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppLink, Brand, appHref, KEY_LINKS } from "@/lib/brand";
import { useMagnetic } from "@/lib/motion";
import { useTheme } from "@/lib/use-theme";
import type { Theme } from "@/lib/theme";

const SECTIONS = [
  { href: "#story", label: "Story" },
  { href: "#how", label: "How it works" },
  { href: "#inside", label: "Inside" },
  { href: "#plans", label: "Plans" },
] as const;

const MENU_APP_LINKS = KEY_LINKS.filter((link) =>
  ["/predictions", "/news", "/slip", "/vip", "/cashback"].includes(link.to),
);

function ThemeSwitch({ theme, onSelect }: { theme: Theme; onSelect: (next: Theme) => void }) {
  const options: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
  ];

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="grid grid-cols-2 gap-1 rounded-full border border-ink/10 bg-ink/[0.05] p-1"
    >
      {options.map((option) => {
        const active = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onSelect(option.value)}
            aria-pressed={active}
            className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[0.78rem] font-medium transition ${
              active
                ? "bg-background text-foreground shadow-[0_1px_0_var(--color-primary)]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <option.icon className="size-3.5" aria-hidden />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Nav() {
  const cta = useMagnetic<HTMLAnchorElement>(0.18);
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && setOpen(false);

    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onDesktop);
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  return (
    <>
      <header className="nav-shell">
        <div className="nav-inner">
          <a href="#top" className="flex shrink-0 items-center gap-2.5" aria-label="ODD-Vantage, back to top">
            <Brand size="2.1rem" />
            <span className="hidden font-display text-[0.95rem] font-semibold tracking-tight sm:block">
              ODD-Vantage
            </span>
          </a>

          <nav aria-label="Page sections" className="ml-auto hidden items-center gap-0.5 lg:flex">
            {SECTIONS.map((link) => (
              <a key={link.href} href={link.href} className="nav-link">
                {link.label}
              </a>
            ))}
          </nav>

          <a
            href={appHref("/status")}
            className="ml-auto hidden items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground transition hover:border-ink/25 hover:text-foreground xl:flex"
            title="Live feed configuration status"
          >
            <span className="live-dot" aria-hidden />
            data status
          </a>

          <AppLink
            to="/home"
            className="btn btn-primary ml-auto lg:ml-0"
            magnetic
            ref={cta.ref}
            onPointerMove={cta.onPointerMove}
            onPointerLeave={cta.onPointerLeave}
          >
            Open the app
            <ArrowUpRight className="size-4" aria-hidden />
          </AppLink>

          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="hidden size-10 shrink-0 place-items-center rounded-full border border-ink/10 text-muted-foreground transition hover:border-ink/25 hover:text-foreground lg:grid"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? (
              <Sun className="size-4" aria-hidden />
            ) : (
              <Moon className="size-4" aria-hidden />
            )}
          </button>

          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/10 text-foreground transition hover:border-ink/25 lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          </button>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-background/75 backdrop-blur-[3px]" aria-hidden />
          <div className="nav-shell" style={{ top: "4.9rem" }}>
            <div
              ref={panelRef}
              id="site-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="lg max-h-[calc(100svh-6.5rem)] w-full max-w-[34rem] overflow-y-auto p-5"
            >
              <nav aria-label="Page sections" className="grid gap-1">
                {SECTIONS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[0.95rem] text-ink/75 transition hover:bg-ink/[0.05] hover:text-foreground"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3.5 text-ink/30" aria-hidden />
                  </a>
                ))}
              </nav>

              <div className="hairline my-3" />

              <p className="px-3 font-mono text-[0.56rem] uppercase tracking-[0.2em] text-ink/30">
                In the app
              </p>
              <nav aria-label="App pages" className="mt-2 grid grid-cols-2 gap-1">
                {MENU_APP_LINKS.map((link) => (
                  <AppLink
                    key={link.to}
                    to={link.to}
                    className="rounded-xl px-3 py-2 text-[0.86rem] text-ink/65 transition hover:bg-ink/[0.05] hover:text-foreground"
                  >
                    {link.label}
                  </AppLink>
                ))}
              </nav>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-ink/[0.03] p-2 pl-3">
                <span className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-ink/40">
                  Theme
                </span>
                <ThemeSwitch
                  theme={theme}
                  onSelect={(next) => {
                    setTheme(next);
                  }}
                />
              </div>

              <AppLink to="/home" className="btn btn-primary mt-3 w-full">
                Open the app
                <ArrowUpRight className="size-4" aria-hidden />
              </AppLink>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
