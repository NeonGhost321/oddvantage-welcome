# ODD-Vantage × live-scores structure — page topology

Source reference: a 74 s portrait screen recording of a football live-scores app.
Frames in `docs/design-references/ref-*.jpg`.

The reference is used for **information architecture only** (what exists, in what
order, and how the match centre is segmented). Visual language stays ODD-Vantage:
dark liquid-glass system, lime primary, amber accent, Archivo/Inter Tight.

## 1. Football hub (`/feed`)

Order, top to bottom:

1. `app-bar` — wordmark, search action, title "Football", subtitle "Live scores".
2. `segmented` — All / Live / Following (underline indicator, not pills).
3. `league-group` (repeated) — league header strip (`England · Premier League`)
   followed by match rows.
4. `match-row` — status/minute column, two team lines, score column, follow star.
   The entire row except the star is one link to the match centre.
5. `desk-releases` — compact ODD-Vantage desk activity, below the scores.
6. `footnote` — sample-data disclosure.

Interaction model: click-driven. Tabs filter the list; stars persist in
`usePrefs.follow`.

## 2. Match centre (`/match/$eventId`)

1. `match-hero` — back, competition name, follow star; centred crests, score or
   kick-off time, "Today" line.
2. `match-tabs` — scrollable underline tabs: Info · Live Ticker · Line-ups ·
   Table · H2H · Stats · AI Analysis.
3. Tab body (one at a time, query param `?tab=`). Back/forward and deep links
   preserve the active tab.

### 2.1 Info (`?tab=info`, default)

- `win-poll` — "Who will win?", total votes, three options, one vote per device.
- `match-facts` — kick-off, referee, venue rows with icons.
- `table-snippet` — competition + season, table header, the two fixture rows,
  "See full table" → Table tab.
- `last-meetings` — crest pair, "Last N matches", W/D/L stacked bar and counts,
  "See all H2H" → H2H tab.
- `volt-read` — model probability, implied probability, edge, selection, add to
  slip. This is ODD-Vantage's own layer, kept in the reference's card slot.

### 2.2 Live Ticker (`?tab=ticker`)

Vertical timeline: minute chip, event icon (goal, yellow, red, substitution,
whistle), team side, player line. Half-time and full-time dividers.
Pre-match fixtures show a "not started" note instead of a timeline.

### 2.3 Line-ups (`?tab=lineups`)

Formation label per team, starting XI by role group, bench list, availability
note. Two columns on desktop, stacked on mobile.

### 2.4 Table (`?tab=table`)

Full competition table: pos, club, P, W, D, L, F/A, GD, Pts. The fixture's two
clubs are highlighted. Non-league events (UFC, ATP Finals) get a compact
standings note instead of an invented league table.

### 2.5 H2H (`?tab=h2h`)

Filter chips (All meetings, Home, Away), a W/D/L summary bar, then past meetings
grouped by competition and date, with an FT/W/D/L badge.

### 2.6 Stats (`?tab=stats`)

Possession ring, then paired metric rows (shots on/off target, corners, fouls,
cards, xG, pass accuracy) with split bars, plus the model read.

### 2.7 AI Analysis (`?tab=ai`)

Existing ODD-Vantage analysis: model vs implied, VOLT band (HOLD/TRIM/SCRATCH),
open risks, assistant hand-off.

## 3. Global chrome

Unchanged: splash gate, centred wordmark header, 3-icon pill dock, page
transitions, type-fit scale, liquid glass, water warp.

## Responsive

- 390 px: single column; hero crests 56 px; tabs scroll horizontally; table
  columns P/W/D/L hidden below 380 px, F/A and Pts kept; stat bars full width.
- 768 px: two-column line-ups; info cards keep 16 px gutters.
- 1440 px: match body max-width 900 px, hero max-width 760 px, cards on the
  same left/right edge.
