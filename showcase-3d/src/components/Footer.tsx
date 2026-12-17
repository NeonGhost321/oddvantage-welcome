import { ArrowUp, Mail } from "lucide-react";
import { AppLink, Brand, COMPANY_LINKS, KEY_LINKS, LEGAL_LINKS, appHref } from "@/lib/brand";

const COLUMNS = [
  { title: "Product", links: KEY_LINKS },
  { title: "Company", links: COMPANY_LINKS },
  { title: "Legal", links: LEGAL_LINKS },
] as const;

export function Footer() {
  return (
    <footer className="relative border-t border-ink/[0.08] pt-14 pb-10">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <a href="#top" className="inline-flex items-center gap-2.5" aria-label="ODD-Vantage, back to top">
              <Brand size="2.6rem" />
              <span className="font-display text-[1.05rem] font-semibold tracking-tight">ODD-Vantage</span>
            </a>
            <p className="mt-4 max-w-xs text-[0.84rem] leading-relaxed text-ink/45">
              Sports intelligence with uncertainty in plain sight. Predictions, slip analysis and
              research in one app.
            </p>
            <a
              href={appHref("/support")}
              className="mt-5 inline-flex items-center gap-2 text-[0.82rem] text-ink/60 transition hover:text-primary"
            >
              <Mail className="size-4" aria-hidden />
              Talk to support
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-ink/30">
                  {column.title}
                </p>
                <ul className="mt-3.5 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.to}>
                      <AppLink
                        to={link.to}
                        className="text-[0.82rem] text-ink/55 transition hover:text-foreground"
                      >
                        {link.label}
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="hairline mt-12" />

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.68rem] leading-relaxed text-ink/30">
            © {new Date().getFullYear()} ODD-Vantage. For adults 18+. No guaranteed wins — bet only
            what you can afford to lose. Sample and illustrative data is labelled wherever it
            appears.
          </p>
          <a
            href="#top"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-ink/12 px-3 py-1.5 font-mono text-[0.56rem] uppercase tracking-[0.14em] text-ink/40 transition hover:border-ink/30 hover:text-foreground"
          >
            Back to top
            <ArrowUp className="size-3" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
