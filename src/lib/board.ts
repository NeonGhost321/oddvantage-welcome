export type Sport =
  | "Football"
  | "Basketball"
  | "Tennis"
  | "Golf"
  | "NFL"
  | "Ice hockey"
  | "Cricket"
  | "MMA";

export type Status = "upcoming" | "live" | "finished";

export type Fixture = {
  id: string;
  sport: Sport;
  competition: string;
  shortName: string;
  country: string;
  home: string;
  away: string;
  homeShort: string;
  awayShort: string;
  kickoff: string;
  status: Status;
  minute?: string;
  score?: [number, number];
  market: string;
  selection: string;
  model: number;
  odds: number;
  tier: 1 | 2 | 3 | 4;
  formHome: string;
  formAway: string;
  injuries: string[];
  why: string;
  risks: string[];
  movement: { label: string; odds: number }[];
  result?: "won" | "lost" | "void";
};

export const SPORTS: Sport[] = [
  "Football",
  "Basketball",
  "Tennis",
  "Golf",
  "NFL",
  "Ice hockey",
  "Cricket",
  "MMA",
];

export const FIXTURES: Fixture[] = [
  {
    id: "ars-che",
    sport: "Football",
    competition: "Premier League",
    shortName: "EPL",
    country: "England",
    home: "Arsenal",
    away: "Chelsea",
    homeShort: "ARS",
    awayShort: "CHE",
    kickoff: "2026-11-16T16:30:00.000Z",
    status: "live",
    minute: "63'",
    score: [1, 1],
    market: "Match result",
    selection: "Arsenal",
    model: 0.48,
    odds: 2.35,
    tier: 2,
    formHome: "WWDWW",
    formAway: "WDLLW",
    injuries: ["Chelsea missing a first-choice full-back.", "Arsenal striker is a late fitness check."],
    why: "Home chance creation has outpaced Chelsea's away xG for six weeks. The market still prices a coin-flip after the equaliser.",
    risks: ["A red card swings this hard.", "Set-piece reliance if the game stays level."],
    movement: [
      { label: "Open", odds: 2.1 },
      { label: "−6h", odds: 2.2 },
      { label: "KO", odds: 2.28 },
      { label: "Now", odds: 2.35 },
    ],
  },
  {
    id: "rma-bar",
    sport: "Football",
    competition: "La Liga",
    shortName: "La Liga",
    country: "Spain",
    home: "Real Madrid",
    away: "Barcelona",
    homeShort: "RMA",
    awayShort: "BAR",
    kickoff: "2026-11-17T20:00:00.000Z",
    status: "upcoming",
    market: "Both teams to score",
    selection: "Yes",
    model: 0.67,
    odds: 1.72,
    tier: 1,
    formHome: "WWWDW",
    formAway: "WDWWW",
    injuries: ["Barcelona wide forward rated doubtful.", "Madrid centre-back returns from suspension."],
    why: "Both attacks rank top-three for shots in the box. Clean sheets have been rare in this fixture for three seasons.",
    risks: ["A cagey first half if the returnee starts deep.", "Weather: evening rain in Madrid."],
    movement: [
      { label: "Open", odds: 1.8 },
      { label: "−24h", odds: 1.76 },
      { label: "−6h", odds: 1.74 },
      { label: "Now", odds: 1.72 },
    ],
  },
  {
    id: "mci-liv",
    sport: "Football",
    competition: "Premier League",
    shortName: "EPL",
    country: "England",
    home: "Manchester City",
    away: "Liverpool",
    homeShort: "MCI",
    awayShort: "LIV",
    kickoff: "2026-11-18T19:45:00.000Z",
    status: "upcoming",
    market: "Over 2.5 goals",
    selection: "Over 2.5",
    model: 0.61,
    odds: 1.85,
    tier: 2,
    formHome: "WWWWW",
    formAway: "WWDWL",
    injuries: ["Liverpool missing a holding midfielder."],
    why: "City's home games are clearing 2.5 at a high rate, and Liverpool still concede transition chances without the holder.",
    risks: ["If Liverpool sit in a mid-block the total can die.", "Early red card is unpriced."],
    movement: [
      { label: "Open", odds: 1.91 },
      { label: "−12h", odds: 1.88 },
      { label: "Now", odds: 1.85 },
    ],
  },
  {
    id: "lal-bos",
    sport: "Basketball",
    competition: "NBA",
    shortName: "NBA",
    country: "USA",
    home: "Los Angeles Lakers",
    away: "Boston Celtics",
    homeShort: "LAL",
    awayShort: "BOS",
    kickoff: "2026-11-17T03:00:00.000Z",
    status: "upcoming",
    market: "Spread",
    selection: "Celtics −3.5",
    model: 0.56,
    odds: 1.91,
    tier: 2,
    formHome: "LWLWW",
    formAway: "WWWLW",
    injuries: ["Lakers starting guard is questionable."],
    why: "Boston's half-court defence travels. The number has barely moved despite the questionable guard.",
    risks: ["If the guard plays, the edge shrinks.", "Pace could spike in a small-ball lineup."],
    movement: [
      { label: "Open", odds: 1.87 },
      { label: "−8h", odds: 1.9 },
      { label: "Now", odds: 1.91 },
    ],
  },
  {
    id: "djo-alc",
    sport: "Tennis",
    competition: "ATP Finals",
    shortName: "ATP",
    country: "Italy",
    home: "Djokovic",
    away: "Alcaraz",
    homeShort: "DJO",
    awayShort: "ALC",
    kickoff: "2026-11-16T18:00:00.000Z",
    status: "live",
    minute: "Set 2",
    score: [1, 0],
    market: "Match winner",
    selection: "Alcaraz",
    model: 0.58,
    odds: 1.95,
    tier: 3,
    formHome: "WWLWW",
    formAway: "WWWWW",
    injuries: ["No injury flags. Djokovic had a long semi."],
    why: "Alcaraz has won the longer-rally share in their last four meetings. The live price still leans on the first-set score.",
    risks: ["Tiebreaks are near coin-flips.", "Fatigue read could be wrong."],
    movement: [
      { label: "Open", odds: 1.8 },
      { label: "Set 1", odds: 2.15 },
      { label: "Now", odds: 1.95 },
    ],
  },
  {
    id: "kc-buf",
    sport: "NFL",
    competition: "NFL",
    shortName: "NFL",
    country: "USA",
    home: "Kansas City Chiefs",
    away: "Buffalo Bills",
    homeShort: "KC",
    awayShort: "BUF",
    kickoff: "2026-11-18T01:20:00.000Z",
    status: "upcoming",
    market: "Spread",
    selection: "Bills +2.5",
    model: 0.55,
    odds: 1.91,
    tier: 3,
    formHome: "WWLWW",
    formAway: "WLWWW",
    injuries: ["Chiefs tackle listed as limited."],
    why: "Buffalo's pressure rate against this protection style is the gap. The market still treats Arrowhead as a full field goal.",
    risks: ["Wind above 20 mph kills the passing edge.", "Turnovers are high variance."],
    movement: [
      { label: "Open", odds: 1.87 },
      { label: "−24h", odds: 1.9 },
      { label: "Now", odds: 1.91 },
    ],
  },
  {
    id: "tor-bos-nhl",
    sport: "Ice hockey",
    competition: "NHL",
    shortName: "NHL",
    country: "Canada",
    home: "Toronto Maple Leafs",
    away: "Boston Bruins",
    homeShort: "TOR",
    awayShort: "BOS",
    kickoff: "2026-11-17T00:00:00.000Z",
    status: "upcoming",
    market: "Moneyline",
    selection: "Maple Leafs",
    model: 0.52,
    odds: 2.15,
    tier: 3,
    formHome: "WWLWL",
    formAway: "LWLWW",
    injuries: ["Bruins second-pair defenceman is out."],
    why: "Toronto's power play against a shortened blue line is the whole case. The price has not fully adjusted.",
    risks: ["Goaltending variance is the largest unknown.", "If the power play stays cold, there is no edge."],
    movement: [
      { label: "Open", odds: 2.05 },
      { label: "Now", odds: 2.15 },
    ],
  },
  {
    id: "ind-aus",
    sport: "Cricket",
    competition: "ODI series",
    shortName: "ODI",
    country: "India",
    home: "India",
    away: "Australia",
    homeShort: "IND",
    awayShort: "AUS",
    kickoff: "2026-11-19T08:00:00.000Z",
    status: "upcoming",
    market: "Match winner",
    selection: "India",
    model: 0.62,
    odds: 1.78,
    tier: 2,
    formHome: "WWWLL",
    formAway: "WLWLW",
    injuries: ["Australia fast bowler is racing the clock."],
    why: "Home spin conditions plus a thin away pace attack. Model is only modestly above the implied price.",
    risks: ["Dew in the second innings flips the chase.", "Toss is not in the model."],
    movement: [
      { label: "Open", odds: 1.7 },
      { label: "Now", odds: 1.78 },
    ],
  },
  {
    id: "ufc-main",
    sport: "MMA",
    competition: "UFC",
    shortName: "UFC",
    country: "USA",
    home: "Pereira",
    away: "Adesanya",
    homeShort: "PER",
    awayShort: "ADE",
    kickoff: "2026-11-16T04:00:00.000Z",
    status: "finished",
    score: [1, 0],
    market: "Fight winner",
    selection: "Pereira",
    model: 0.6,
    odds: 1.83,
    tier: 2,
    formHome: "WWWWW",
    formAway: "WLWWL",
    injuries: [],
    why: "Range and southpaw power were the pre-fight case. Result landed inside the distance.",
    risks: ["Grappling minutes were the stated hole."],
    movement: [
      { label: "Open", odds: 1.95 },
      { label: "Weigh-in", odds: 1.83 },
    ],
    result: "won",
  },
  {
    id: "psg-bay",
    sport: "Football",
    competition: "Champions League",
    shortName: "UCL",
    country: "Europe",
    home: "Paris Saint-Germain",
    away: "Bayern Munich",
    homeShort: "PSG",
    awayShort: "BAY",
    kickoff: "2026-11-15T20:00:00.000Z",
    status: "finished",
    score: [2, 2],
    market: "Both teams to score",
    selection: "Yes",
    model: 0.7,
    odds: 1.66,
    tier: 1,
    formHome: "WDWWW",
    formAway: "WWWDW",
    injuries: [],
    why: "Both sides conceded in four of their last five European nights. The price was still short of the model.",
    risks: ["A locked midfield would have killed the pick."],
    movement: [
      { label: "Open", odds: 1.72 },
      { label: "KO", odds: 1.66 },
    ],
    result: "won",
  },
  {
    id: "gol-open",
    sport: "Golf",
    competition: "DP World Tour",
    shortName: "DPWT",
    country: "UAE",
    home: "Rahm",
    away: "Field",
    homeShort: "RAH",
    awayShort: "FLD",
    kickoff: "2026-11-18T06:00:00.000Z",
    status: "upcoming",
    market: "Top 10",
    selection: "Rahm top 10",
    model: 0.41,
    odds: 2.9,
    tier: 4,
    formHome: "T8 T4 MC T12",
    formAway: "—",
    injuries: ["No withdrawal note."],
    why: "Course history is strong, but the outright field is deep. This is exploratory, not a confident stake.",
    risks: ["One bad round ends a top-10.", "Weather delay changes tee times."],
    movement: [
      { label: "Open", odds: 3.1 },
      { label: "Now", odds: 2.9 },
    ],
  },
  {
    id: "nap-int",
    sport: "Football",
    competition: "Serie A",
    shortName: "Serie A",
    country: "Italy",
    home: "Napoli",
    away: "Inter",
    homeShort: "NAP",
    awayShort: "INT",
    kickoff: "2026-11-14T19:45:00.000Z",
    status: "finished",
    score: [0, 1],
    market: "Match result",
    selection: "Napoli",
    model: 0.44,
    odds: 2.6,
    tier: 3,
    formHome: "WDLWW",
    formAway: "WWWLW",
    injuries: ["Napoli lost their No. 10 in the warm-up — not in the pre-match card."],
    why: "The pre-match edge assumed a full attack. The late withdrawal was the miss.",
    risks: ["Late team news. That is what hit."],
    movement: [
      { label: "Open", odds: 2.45 },
      { label: "KO", odds: 2.6 },
    ],
    result: "lost",
  },
  {
    id: "cel-lal",
    sport: "Basketball",
    competition: "NBA",
    shortName: "NBA",
    country: "USA",
    home: "Boston Celtics",
    away: "Los Angeles Lakers",
    homeShort: "BOS",
    awayShort: "LAL",
    kickoff: "2026-11-19T01:30:00.000Z",
    status: "upcoming",
    market: "Moneyline",
    selection: "Boston Celtics",
    model: 0.66,
    odds: 1.68,
    tier: 2,
    formHome: "WWLWW",
    formAway: "LWLWL",
    injuries: ["Lakers starting guard remains questionable (knee).", "Celtics rotation at full strength."],
    why: "Boston's home defence has held four straight opponents under their season average. The price still carries a coin-flip tax from the rivalry narrative.",
    risks: ["Star-player load management on a back-to-back.", "Three-point variance swings single games."],
    movement: [
      { label: "Open", odds: 1.78 },
      { label: "−24h", odds: 1.74 },
      { label: "Now", odds: 1.68 },
    ],
  },
  {
    id: "alc-med",
    sport: "Tennis",
    competition: "ATP Finals",
    shortName: "ATP",
    country: "Italy",
    home: "Carlos Alcaraz",
    away: "Daniil Medvedev",
    homeShort: "ALC",
    awayShort: "MED",
    kickoff: "2026-11-18T18:00:00.000Z",
    status: "live",
    minute: "Set 2",
    score: [6, 4],
    market: "Match winner",
    selection: "Carlos Alcaraz",
    model: 0.64,
    odds: 1.8,
    tier: 2,
    formHome: "WWWWW",
    formAway: "WDWWL",
    injuries: ["No medical timeouts recorded.", "Medvedev heavy strapping on the left knee."],
    why: "Return-game numbers favour Alcaraz on second serve this week. The in-play price moved against him after the first set anyway.",
    risks: ["A five-set swing if the second set flips.", "Indoor hard-court pace compresses the edge."],
    movement: [
      { label: "Open", odds: 1.72 },
      { label: "Set 1", odds: 1.62 },
      { label: "Now", odds: 1.8 },
    ],
  },
  {
    id: "bay-dor",
    sport: "Football",
    competition: "Bundesliga",
    shortName: "BL",
    country: "Germany",
    home: "Bayern Munich",
    away: "Borussia Dortmund",
    homeShort: "BAY",
    awayShort: "BVB",
    kickoff: "2026-11-15T17:30:00.000Z",
    status: "finished",
    score: [3, 1],
    market: "Over 2.5 goals",
    selection: "Over 2.5",
    model: 0.71,
    odds: 1.66,
    tier: 1,
    formHome: "WWWWW",
    formAway: "WDLWW",
    injuries: ["Dortmund rotated two starters midweek in Europe."],
    why: "Both sides average over three combined goals in this fixture over the last five meetings. The line barely moved all week.",
    risks: ["An early red card kills the pace."],
    movement: [
      { label: "Open", odds: 1.74 },
      { label: "KO", odds: 1.66 },
    ],
    result: "won",
  },
];

export const NEWS = [
  {
    id: "haas",
    source: "BBC Sport",
    title: "Camara to race again for Haas in Las Vegas",
    summary:
      "Rafael Camara will again race for Haas in the Las Vegas Grand Prix following the sacking of Esteban Ocon.",
    ago: "2h ago",
    tag: "Motorsport",
  },
  {
    id: "arsenal",
    source: "Sky Sports",
    title: "Arsenal striker a doubt for the Chelsea derby",
    summary: "A tight hamstring in training puts the home line-up in doubt an hour before the team sheet.",
    ago: "38m ago",
    tag: "Football",
  },
  {
    id: "nba",
    source: "The Athletic",
    title: "Celtics defence is travelling — Lakers guard still questionable",
    summary: "Boston has held four straight road opponents under their season average. Los Angeles has not named a starter.",
    ago: "1h ago",
    tag: "NBA",
  },
  {
    id: "atp",
    source: "ATP",
    title: "Alcaraz takes the first set after a long rally stretch",
    summary: "The live market moved against him anyway. ODD-Vantage still has the match-winner edge on the longer exchanges.",
    ago: "12m ago",
    tag: "Tennis",
  },
  {
    id: "nfl-chiefs",
    source: "ESPN NFL",
    title: "Chiefs guard room thin ahead of the Sunday slate",
    summary: "Two interior linemen are limited in practice. The run game has scored on nine straight red-zone trips regardless — the desk is watching the injury report, not the narrative.",
    ago: "44m ago",
    tag: "NFL",
  },
  {
    id: "crickets",
    source: "Cricinfo",
    title: "T20 chase math: dew factor flips the toss value",
    summary: "Evening dew is expected for the second innings. Captains winning the toss have chased eight of the last ten at this ground.",
    ago: "3h ago",
    tag: "Cricket",
  },
  {
    id: "golf-final",
    source: "PGA Tour",
    title: "Final-round pairing sets up a Sunday shootout",
    summary: "The last three leaders have all come from the chasing pack this season. Wind picks up after noon, which usually compresses scores late.",
    ago: "5h ago",
    tag: "Golf",
  },
  {
    id: "ufc-weighin",
    source: "MMA Junkie",
    title: "Championship weigh-in passes without drama",
    summary: "Both fighters made weight early. The desk's model still leans to the champion on takedown defence, but the price drifted toward the challenger all week.",
    ago: "1h ago",
    tag: "MMA",
  },
];

export const TEAM = [
  { initials: "NN", name: "Nuel Nathanel", role: "Founder & product lead" },
  { initials: "AO", name: "Ada Okafor", role: "Head of modelling" },
  { initials: "TL", name: "Tobi Lawal", role: "Data engineering" },
  { initials: "GM", name: "Grace Mensah", role: "Community & support" },
];

export const QUOTES = [
  {
    quote: "The explanations finally tell me why a pick is rated, not just that it is.",
    name: "Chidi E.",
    place: "Lagos",
  },
  {
    quote: "Slip analysis caught two picks that relied on the same thing. Saved me.",
    name: "Sarah K.",
    place: "London",
  },
  {
    quote: "Clean, fast and honest about uncertainty. Rare in this space.",
    name: "Marco R.",
    place: "Milan",
  },
];

export const HIGHLIGHTS = [
  {
    kicker: "AI predictions",
    title: "See the edge before kickoff",
    body: "Our model weighs form, injuries and market prices to show where the odds look off.",
  },
  {
    kicker: "Live news",
    title: "Every headline, as it breaks",
    body: "Fresh stories from top sports desks, refreshed all day.",
  },
  {
    kicker: "Slip analysis",
    title: "Know how your picks connect",
    body: "AI spots shared risks between selections so one bad result doesn't sink the lot.",
  },
];

export function implied(odds: number) {
  return 1 / odds;
}

export function edgeOf(model: number, odds: number) {
  return model - implied(odds);
}

export function pct(n: number, digits = 0) {
  return `${(n * 100).toFixed(digits)}%`;
}

export function byId(id: string) {
  return FIXTURES.find((f) => f.id === id);
}

export function upcomingWindow(list = FIXTURES) {
  return list.filter((f) => f.status !== "finished");
}
