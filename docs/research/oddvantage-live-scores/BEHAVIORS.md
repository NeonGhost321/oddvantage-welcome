# Reference behaviours (extracted)

From `Record_2026-12-11-15-18-15.mp4`, 720×1600, 74 s. Frames in
`docs/design-references/`.

## Global

- Light, near-white page ground; cards are pure white with 12–16 px radius and a
  1 px hairline or a very soft shadow. Purple is the only accent (links, active
  tab, primary button, favourite star).
- App bar: back chevron (left), competition name centred (20 px semibold),
  outline star (right). No wordmark in the match view.
- Header is not sticky in the recording; tabs sit directly under the hero and
  scroll away with the content.
- Body text 15–16 px; secondary text 13 px grey; heavy use of 14 px semibold for
  row titles. Numbers are tabular.
- One main action per screen, full-width, 52 px tall, 26 px radius.

## Match hero

- Two crests 48–56 px, aligned to the outer edges of the content column.
- Centre: score ("4 - 0") or kick-off ("21:00") at 34–36 px, with "Today" or the
  date at 13 px grey beneath.
- Team names under the crests at 15 px semibold, single line, ellipsis.
- Tabs: text only, 16 px, 4 px vertical gap to a 2 px active underline. The row
  scrolls horizontally when it overflows (visible in the Championship frame).

## Info tab

- Vote card: title "Who will win?" + vote count on the right; three circular
  crests 48 px on a tinted disc, labels under; tapping records a vote.
- Facts card: three rows, leading outline icon, small grey label, 16 px value.
- Table card: league crest + name + season line, then a real table with a
  header row (`TABLE P W D L F/A GD Pts`) and 2–3 highlighted rows, then a
  centred "See full table" text button.
- Last N card: both crests, "Last 10 matches" centred, a 6 px stacked win/draw/
  loss bar, then three columns (Won/Drawn/Won) with a coloured count block and
  percentage.

## H2H tab

- Filter chips at the top: "✓ H2H", team A, team B (rounded 8 px, 1 px border).
- Summary: last 10 meetings bar + counts.
- Meeting list: competition header with date on the right (`Spain - LaLiga`,
  `19 Jan`), then crest + team rows with score right and a round W/D/L badge at
  the far right. Rows are separated by 1 px lines inside one white card.

## Live ticker (frame 1)

- Minute chips (`71'`, `74'`, `90+1'`) in a tinted rounded 8 px block on the
  left; event icon and player name in the row; substitution shows two lines
  (green in-arrow, red out-arrow); goal rows add the running score.
- "Full Time 4 - 0" divider in accent colour with hairlines either side.

## Stats (frame 1)

- Possession row: 50% / ring / 50%, crests on both ends.
- Paired rows: number left, label centred, number right; a two-segment 6 px bar
  under each row. Grey segment = smaller side, accent = larger.
- "See all stats" centred text button.

## Motion

- Tab switches are instant content swaps (no slide); the underline indicator
  moves.
- Poll selection shows a filled state immediately; counts update without a
  reload.
- Nothing animates on scroll. Hero entrance is a single fade/rise on open.
