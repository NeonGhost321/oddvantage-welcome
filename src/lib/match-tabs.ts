export const MATCH_TABS = [
  { id: "info", label: "Info" },
  { id: "ticker", label: "Live Ticker" },
  { id: "lineups", label: "Line-ups" },
  { id: "table", label: "Table" },
  { id: "h2h", label: "H2H" },
  { id: "stats", label: "Stats" },
  { id: "ai", label: "AI Analysis" },
] as const;

export type MatchTab = (typeof MATCH_TABS)[number]["id"];

const ALIASES: Record<string, MatchTab> = {
  overview: "info",
  players: "lineups",
  form: "info",
  injuries: "lineups",
  stats: "stats",
  h2h: "h2h",
  ai: "ai",
  info: "info",
  ticker: "ticker",
  lineups: "lineups",
  table: "table",
};

export function asMatchTab(value: unknown): MatchTab | undefined {
  return typeof value === "string" ? ALIASES[value] : undefined;
}
