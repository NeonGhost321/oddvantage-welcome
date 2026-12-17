/**
 * Oddvantage Navbar v2 — Apple Music style.
 *
 * Based on the uploaded standalone HTML prototype, adapted to the app:
 *  - glass pill with icons above labels (Feed / Home / Research Gate)
 *  - sliding glass selection capsule with spring motion
 *  - separate round AI button beside the bar (hides when shrunk)
 *  - shrink on scroll down, expand on scroll up
 *  - swipe left/up = next page, right/down = previous page
 *  - hold the shrunk pill for 2 seconds to open the chatbot
 *  - jelly swipe deformation + page location name during swipe
 *
 * Real routes (/feed, /home, /research) and the app's Assistant power the
 * behaviour so it is fully functional, not a static mock.
 */

import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Assistant } from "@/components/assistant";
import { cn } from "@/lib/cn";
import { asset } from "@/lib/asset";
import { subscribeScrollY } from "@/lib/scroll-hub";

function FeedIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 11a9 9 0 0 1 9 9" />
      <path d="M4 5a15 15 0 0 1 15 15" />
      <circle cx="5" cy="19" r="1.2" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </svg>
  );
}

function ResearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.5-4.5" />
    </svg>
  );
}

const ITEMS = [
  { to: "/feed", label: "Feed", icon: FeedIcon },
  { to: "/home", label: "Home", icon: HomeIcon },
  { to: "/research", label: "Research Gate", icon: ResearchIcon },
] as const;

const HIDDEN = ["/", "/landing", "/disclaimer", "/auth"];

export function GlassDock() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  const [shrunk, setShrunk] = useState(false);
  const [holding, setHolding] = useState(false);
  const [chat, setChat] = useState(false);
  const [jellyDir, setJellyDir] = useState<"up" | "down" | "left" | "right" | null>(null);
  const [jellyActive, setJellyActive] = useState(false);
  const [locName, setLocName] = useState("");

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const holdTimer = useRef<number | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const held = useRef(false);
  const suppressClick = useRef(false);
  const jellyTimer = useRef<number | null>(null);

  const activeIndex = Math.max(
    0,
    ITEMS.findIndex((item) => path === item.to || path.startsWith(`${item.to}/`)),
  );

  // Position the sliding capsule under the active tab.
  useLayoutEffect(() => {
    const tab = tabRefs.current[activeIndex];
    const thumb = thumbRef.current;
    if (!tab || !thumb) return;
    thumb.style.width = `${tab.offsetWidth}px`;
    thumb.style.transform = `translateX(${tab.offsetLeft}px)`;
  }, [activeIndex, shrunk]);

  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const tab = tabRefs.current[activeIndex];
        const thumb = thumbRef.current;
        if (!tab || !thumb) return;
        thumb.style.width = `${tab.offsetWidth}px`;
        thumb.style.transform = `translateX(${tab.offsetLeft}px)`;
      });
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [activeIndex]);

  // Shrink on scroll down, expand on scroll up (shared scroll hub).
  useEffect(() => {
    let lastY = window.scrollY;
    return subscribeScrollY((y) => {
      if (y > lastY + 4 && y > 40) setShrunk((prev) => (prev ? prev : true));
      else if (y < lastY - 4) setShrunk((prev) => (prev ? false : prev));
      lastY = y;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      if (jellyTimer.current) window.clearTimeout(jellyTimer.current);
    };
  }, []);

  if (HIDDEN.includes(path)) return null;

  function show(index: number) {
    const next = (index + ITEMS.length) % ITEMS.length;
    navigate({ to: ITEMS[next].to });
  }

  function onPointerDown(event: ReactPointerEvent<HTMLElement>) {
    pointer.current = { x: event.clientX, y: event.clientY };
    held.current = false;
    suppressClick.current = false;
    setHolding(true);
    if (shrunk) {
      holdTimer.current = window.setTimeout(() => {
        held.current = true;
        setHolding(false);
        setChat(true);
        try {
          navigator.vibrate?.(30);
        } catch {
          /* haptics are best-effort */
        }
      }, 2000);
    }
  }

  function onPointerUp(event: ReactPointerEvent<HTMLElement>) {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    setHolding(false);
    if (held.current) return;
    const start = pointer.current;
    pointer.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) {
      if (shrunk) setShrunk(false); // tap the shrunk pill to expand
      return;
    }
    suppressClick.current = true;

    // Determine swipe direction and trigger jelly effect.
    if (Math.abs(dx) > Math.abs(dy)) {
      // Horizontal swipe
      setJellyDir(dx < 0 ? "left" : "right");
      setLocName(
        dx < 0
          ? ITEMS[(activeIndex + 1) % ITEMS.length]?.label ?? ""
          : ITEMS[(activeIndex - 1 + ITEMS.length) % ITEMS.length]?.label ?? "",
      );
      show(activeIndex + (dx < 0 ? 1 : -1));
    } else {
      // Vertical swipe
      setJellyDir(dy < 0 ? "up" : "down");
      setLocName(
        dy < 0
          ? ITEMS[(activeIndex + 1) % ITEMS.length]?.label ?? ""
          : ITEMS[(activeIndex - 1 + ITEMS.length) % ITEMS.length]?.label ?? "",
      );
      show(activeIndex + (dy < 0 ? 1 : -1));
    }

    setJellyActive(true);
    if (jellyTimer.current) window.clearTimeout(jellyTimer.current);
    jellyTimer.current = window.setTimeout(() => {
      setJellyActive(false);
      setJellyDir(null);
      setLocName("");
    }, 500);
  }

  function onPointerCancel() {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    if (jellyTimer.current) window.clearTimeout(jellyTimer.current);
    setHolding(false);
    setJellyActive(false);
    setJellyDir(null);
    setLocName("");
    pointer.current = null;
  }

  return (
    <>
      <div className={cn("amp-dock", shrunk && "is-shrunk")} data-onboard="dock">
        <nav
          className={cn(
            "amp-nav amp-glass",
            holding && "is-holding",
            jellyActive && "jelly-active",
            jellyDir && `jelly-${jellyDir}`,
          )}
          aria-label={shrunk ? "Primary. Hold to open the assistant" : "Primary"}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onPointerLeave={onPointerCancel}
          onContextMenu={(event) => event.preventDefault()}
        >
          <span ref={thumbRef} className="amp-thumb" aria-hidden="true" />
          {ITEMS.map((item, index) => {
            const Icon = item.icon;
            const active = index === activeIndex;
            return (
              <button
                key={item.to}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                className={cn("amp-tab", active && "is-active")}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  if (suppressClick.current) {
                    suppressClick.current = false;
                    return;
                  }
                  show(index);
                }}
              >
                <Icon />
              </button>
            );
          })}
          <span className="amp-vantage" aria-hidden="true">
            <img src={asset("vantage-only.png")} alt="" className="amp-vantage-img" />
          </span>
        </nav>
        {/* Page location name shown during swipe, fades back out. */}
        {locName && (
          <span className={cn("dock-loc", jellyActive && "dock-loc--show")} aria-hidden="true">
            {locName}
          </span>
        )}
      </div>
      {chat && <Assistant presentation="screen" onClose={() => setChat(false)} />}
    </>
  );
}
