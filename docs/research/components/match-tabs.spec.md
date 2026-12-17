# Match tabs — component specs

Shared target folder: `src/components/match/`.
All tabs are dark-glass cards with 16px padding, 18px radius, 12px gaps.

## WinPoll — `info-tab.tsx`
- DOM: heading row (title + votes) → 3 options → footer note.
- Option: 52px tinted disc with team initials (or an X for draw), 12px short
  name under, percentage under that. `aria-pressed`, 44px min target.
- Behaviour: one vote per fixture stored in `usePrefs.votes`; tapping another
  option moves the vote; counts recompute from base totals + the local vote.
- Copy: "Who will win?", "{n} votes", "Your vote is saved on this device."

## MatchFacts — `info-tab.tsx`
- Rows: Kick-off (Clock), Referee (User), Venue (MapPin).
- Label 11px mono uppercase muted; value 14px semibold; 44px row height.

## LeagueTable — `table-tab.tsx`
- Table header: P W D L F/A GD Pts, mono 10px muted.
- Rows 36px; club cell = 24px crest + name; fixture clubs get a lime left
  border and lime-tinted ground.
- 390px: hide P/W/D/L; keep F/A, GD, Pts.
- Footer: "Positions update with the sample board." — no invented live claim.

## LastMeetings — `info-tab.tsx` + `h2h-tab.tsx`
- Bar: 8px tall, flex segments (home wins lime, draws muted, away wins amber),
  min 4px when non-zero.
- Counts: 40px rounded blocks with percentage under.
- Meeting row: competition + date header, two team lines with 20px crests,
  score right, 24px W/D/L badge (lime W, muted D, red L).

## LiveTicker — `ticker-tab.tsx`
- Row: 44px minute chip column (mono 12px, tinted) + 32px icon disc + text.
- Event icons: goal (CircleDot), yellow (square, amber), red (square, red),
  substitution (ArrowLeftRight), whistle (Flag).
- Dividers: HT / FT with hairlines and accent label.
- Upcoming: empty state "Kick-off at 21:00. The ticker starts with the whistle."

## LineUps — `lineups-tab.tsx`
- Formation labels: "4-3-3" mono chip per team.
- Two columns (≥720px); role group label 11px mono muted; player row 32px:
  shirt number 28px mono + name 14px.
- Bench: comma-separated 13px muted.
- Availability: existing fixture injury notes, 13px.

## Stats — `stats-tab.tsx`
- Possession ring: 120px, two arcs lime/amber, centred "50% / 50%" split labels
  outside; crests either side.
- Metric row: value left, label centre, value right; 6px split bar under.
- Groups: Attack, Discipline. Model read card at the end.
