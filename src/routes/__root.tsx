import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PageLoad } from "@/components/page-load";
import { PageShell } from "@/components/page-transition";
import { GlassDock } from "@/components/dock";
import { TypeFit } from "@/components/type-fit";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { asset } from "@/lib/asset";
import appCss from "../styles.css?url";

const APP_NAME = "ODD-Vantage";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ODD-Vantage — AI sports prediction & research" },
      {
        name: "description",
        content:
          "ODD-Vantage is a research-driven sports intelligence platform: model probabilities, market comparison, form, injuries and curated selections.",
      },
      { name: "theme-color", content: "#16181c" },
      { name: "author", content: APP_NAME },
      { property: "og:title", content: "ODD-Vantage — AI sports prediction & research" },
      { property: "og:description", content: "Model probability vs market price. 65K+ matches across 20 leagues." },
      { property: "og:image", content: asset("og.svg") },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: asset("favicon.svg") },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: asset("manifest.webmanifest") },
      { rel: "apple-touch-icon", href: asset("__grok/icon-180.png") },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Kaushan+Script&display=swap",
      },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('oddvantage.theme');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t}catch(e){}",
          }}
        />
        <HeadContent />
      </head>
      <body>
        <TypeFit />
        <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
          <filter id="water-warp" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap id="warp-map" in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="lens" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
            <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
            <feDisplacementMap in="SourceGraphic" in2="soft" scale="26" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <PreviewHostBridge />
        <AuthProvider>
          <PageShell>
            <Outlet />
          </PageShell>
          <GlassDock />
          <PageLoad />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
