/**
 * Small, dependency-free SVG charts used by the match intelligence cards.
 */

import type { Fixture } from "@/lib/board";
import { confidenceOf, formEntries, pricePath, probabilityStory, weatherFor, windAngle } from "@/lib/match-detail";

const TONE = {
  model: "var(--color-primary)",
  implied: "var(--color-muted-foreground)",
  accent: "var(--color-accent)",
  negative: "var(--color-negative)",
};

/** Model vs implied probability for the priced selection, with a fair-price tick. */
export function ProbBars({ event }: { event: Fixture }) {
  const { model, implied, fairImplied } = probabilityStory(event);
  const rows = [
    { label: "Model", value: model, color: TONE.model },
    { label: "Market", value: implied, color: TONE.implied },
  ];
  const max = Math.max(model, implied) * 1.15;
  return (
    <div className="space-y-2" role="img" aria-label={`Model ${(model * 100).toFixed(1)} percent versus market ${(implied * 100).toFixed(1)} percent`}>
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-2">
          <span className="w-12 shrink-0 font-mono text-[0.55rem] uppercase tracking-wider text-muted-foreground">{row.label}</span>
          <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-surface-2">
            <span
              className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500"
              style={{ width: `${Math.min(100, (row.value / max) * 100)}%`, background: row.color }}
            />
            <span
              className="absolute inset-y-0 w-px bg-foreground/60"
              style={{ left: `${Math.min(100, (fairImplied / max) * 100)}%` }}
              title="Fair implied (margin stripped)"
            />
          </div>
          <span className="w-11 shrink-0 text-right font-mono text-[0.62rem] tabular-nums">{(row.value * 100).toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}

/** Odds movement as a line chart with an area fill. */
export function PriceLine({ event }: { event: Fixture }) {
  const { steps, open, now } = pricePath(event);
  if (steps.length < 2) {
    return <p className="text-[0.72rem] text-muted-foreground">No movement recorded yet.</p>;
  }
  const w = 260;
  const h = 64;
  const pad = 6;
  const values = steps.map((s) => s.odds);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 0.01;
  const points = steps.map((s, i) => {
    const x = pad + (i / (steps.length - 1)) * (w - pad * 2);
    const y = pad + (1 - (s.odds - min) / span) * (h - pad * 2);
    return { x, y, ...s };
  });
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${path} L${points[points.length - 1].x.toFixed(1)},${h - pad} L${points[0].x.toFixed(1)},${h - pad} Z`;
  const rising = now > open;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full" role="img" aria-label={`Odds moved from ${open.toFixed(2)} to ${now.toFixed(2)}`}>
      <defs>
        <linearGradient id="price-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={rising ? TONE.accent : TONE.model} stopOpacity="0.35" />
          <stop offset="100%" stopColor={rising ? TONE.accent : TONE.model} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#price-fill)" />
      <path d={path} fill="none" stroke={rising ? TONE.accent : TONE.model} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p) => (
        <circle key={p.label + p.odds} cx={p.x} cy={p.y} r="2.4" fill={rising ? TONE.accent : TONE.model} />
      ))}
      <text x={pad} y={h - 2} fontSize="7" fill="var(--color-muted-foreground)" fontFamily="monospace">
        {open.toFixed(2)}
      </text>
      <text x={w - pad} y={h - 2} textAnchor="end" fontSize="7" fill="var(--color-muted-foreground)" fontFamily="monospace">
        {now.toFixed(2)}
      </text>
    </svg>
  );
}

const FORM_TONE: Record<string, string> = {
  W: "bg-primary text-primary-foreground",
  D: "bg-muted-foreground/60 text-background",
  L: "bg-negative/80 text-foreground",
};

/** Last-six form for both teams as result chips plus a points tally bar. */
export function FormStrip({ event }: { event: Fixture }) {
  const rows = [
    { team: event.homeShort, form: event.formHome },
    { team: event.awayShort, form: event.formAway },
  ];
  return (
    <div className="space-y-2.5">
      {rows.map((row) => {
        const entries = formEntries(row.form).slice(0, 6);
        const points = entries.reduce((s, e) => s + (e.result === "W" ? 3 : e.result === "D" ? 1 : 0), 0);
        return (
          <div key={row.team} className="flex items-center gap-2">
            <span className="w-12 shrink-0 truncate font-mono text-[0.58rem] font-semibold">{row.team}</span>
            <div className="flex gap-1">
              {entries.map((e, i) => (
                <span key={i} className={`grid size-4 place-items-center rounded-[4px] text-[0.5rem] font-bold ${FORM_TONE[e.result]}`}>
                  {e.result}
                </span>
              ))}
            </div>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (points / 18) * 100)}%` }} />
            </div>
            <span className="w-8 text-right font-mono text-[0.58rem] text-muted-foreground">{points}pt</span>
          </div>
        );
      })}
    </div>
  );
}

/** Semicircular confidence gauge. */
export function Gauge({ event }: { event: Fixture }) {
  const value = confidenceOf(event);
  const angle = -90 + (value / 100) * 180;
  const r = 34;
  const cx = 48;
  const cy = 44;
  const arc = (a: number) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };
  const start = arc(-90);
  const end = arc(90);
  const needle = arc(angle);
  return (
    <svg viewBox="0 0 96 52" className="h-14 w-full max-w-[9rem]" role="img" aria-label={`Confidence ${value} percent`}>
      <path d={`M${start.x},${start.y} A${r},${r} 0 0 1 ${end.x},${end.y}`} fill="none" stroke="var(--color-surface-2)" strokeWidth="7" strokeLinecap="round" />
      <path
        d={`M${start.x},${start.y} A${r},${r} 0 0 1 ${needle.x.toFixed(1)},${needle.y.toFixed(1)}`}
        fill="none"
        stroke={value >= 60 ? TONE.model : value >= 45 ? TONE.accent : TONE.negative}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-foreground)" fontFamily="monospace">
        {value}%
      </text>
    </svg>
  );
}

/** Compass dial for wind direction and speed. */
export function WindDial({ event }: { event: Fixture }) {
  const weather = weatherFor(event);
  const angle = windAngle(weather.windDir);
  return (
    <svg viewBox="0 0 96 96" className="size-24" role="img" aria-label={`Wind ${weather.windKph} km/h from ${weather.windDir}`}>
      <circle cx="48" cy="48" r="40" fill="none" stroke="var(--color-border)" strokeWidth="1" />
      <circle cx="48" cy="48" r="30" fill="none" stroke="var(--color-border)" strokeWidth="0.5" strokeDasharray="2 3" />
      {["N", "E", "S", "W"].map((dir, i) => {
        const rad = ((i * 90 - 90) * Math.PI) / 180;
        return (
          <text
            key={dir}
            x={48 + 46 * Math.cos(rad)}
            y={48 + 46 * Math.sin(rad) + 2}
            textAnchor="middle"
            fontSize="7"
            fill="var(--color-muted-foreground)"
            fontFamily="monospace"
          >
            {dir}
          </text>
        );
      })}
      <g transform={`rotate(${angle} 48 48)`}>
        <path d="M48 18 L52 52 L48 48 L44 52 Z" fill={TONE.model} opacity="0.9" />
      </g>
      <circle cx="48" cy="48" r="3" fill="var(--color-foreground)" />
      <text x="48" y="88" textAnchor="middle" fontSize="8" fill="var(--color-muted-foreground)" fontFamily="monospace">
        {weather.windKph ? `${weather.windKph} km/h` : "indoor"}
      </text>
    </svg>
  );
}
