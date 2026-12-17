# MatchHero + MatchTabs spec

## Overview
- Target: `src/components/match/hero.tsx`
- Reference: `docs/design-references/ref-match-info.jpg`,
  `ref-match-ticker.jpg`
- Interaction model: click-driven (tabs are links; star toggles follow)

## DOM structure
```
<header class="match-hero">
  <div class="match-bar">back | competition | star</div>
  <div class="match-scoreline">crest | score/time + Today | crest</div>
  <nav class="match-tabs">Info, Live Ticker, Line-ups, Table, H2H, Stats, AI
</header>
```

## Computed intent (dark theme)
- Hero padding: 12px top, 8px bottom; card radius 20px, glass surface.
- Bar: 13px muted competition label, uppercase mono kicker under it; back and
  star 44×44 tap targets.
- Crests: 56px circle (390px), 64px ≥640px; initials in display semibold;
  deterministic two-tone fill from club name.
- Score/time: display 2.2rem, tabular; "Today · 21:00" 12px muted beneath.
- Names: 13px semibold, max one line, ellipsis.
- Tabs: 13px semibold labels, min-height 44px, horizontal scroll, active =
  foreground + 2px lime underline; inactive = muted. Underline row is a single
  hairline across the card bottom.

## States
- Follow: outline star → filled lime star, `aria-pressed`.
- Live: minute chip pulses subtly (reduced-motion safe).
- Finished: "FT" instead of minute.
- Upcoming: kick-off time instead of score.

## Responsive
- 390px: crest 56px, score 2rem, tabs scroll.
- 768px+: crest 64px, score 2.4rem, tabs wrap or scroll, hero max-width 760px.

## Text content
Competition name, team names, score/time, "Today", tab labels. No captions.
