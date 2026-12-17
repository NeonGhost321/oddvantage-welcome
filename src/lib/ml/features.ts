/**
 * Skill 2 — Deep Learning for Sports Prediction
 *
 * Feature engineering pipeline: extracts ML-ready features from the database
 * and produces TrainingExample objects.
 *
 * All features are computed from data available at kickoff — no leakage.
 * Categorical features are encoded via a shared FeatureVocabulary.
 * Continuous features are normalized using training-set statistics.
 */

import type { Sql } from "@/lib/db";
import type {
  Sport,
  TrainingExample,
  FeatureVocabulary,
  MatchResult,
} from "@/lib/ml/types";

/** Result of fetching raw match data for feature computation. */
interface RawMatch {
  id: string;
  league_id: string;
  season_id: string;
  kickoff_utc: string;
  home_id: string;
  away_id: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
  result: string | null;
}

/** Team strength snapshot as of a given date. */
interface TeamStrength {
  team_id: string;
  elo_rating: number;
  attack_rating: number;
  defence_rating: number;
  home_advantage: number;
  matches_played: number;
  as_of_date: string;
}

/** Recent match for form computation. */
interface RecentMatch {
  match_id: string;
  kickoff_utc: string;
  home_id: string;
  away_id: string;
  home_score: number | null;
  away_score: number | null;
  result: string | null; // from perspective of home team
}

/** Head-to-head match between two teams. */
interface H2HMatch {
  match_id: string;
  kickoff_utc: string;
  home_id: string;
  away_id: string;
  home_score: number | null;
  away_score: number | null;
}

/** Market snapshot for a match. */
interface MarketSnapshot {
  match_id: string;
  bookmaker: string;
  market: string;
  selection: string;
  odds_decimal: number;
  captured_at: string;
  is_closing: boolean;
}

/**
 * Build a FeatureVocabulary from training data.
 * Scans all teams, leagues, referees, venues in the training set.
 */
export async function buildVocabulary(
  sql: Sql,
  sport: Sport,
): Promise<FeatureVocabulary> {
  const teams = await sql.query<{ id: string }>(
    "select distinct id from teams where sport = $1 order by id",
    [sport],
  );
  const leagues = await sql.query<{ id: string }>(
    "select distinct id from leagues where sport = $1 order by id",
    [sport],
  );
  const referees = await sql.query<{ referee: string }>(
    `select distinct referee from matches m
     join leagues l on m.league_id = l.id
     where l.sport = $1 and m.referee is not null
     order by m.referee`,
    [sport],
  );
  const venues = await sql.query<{ venue: string }>(
    `select distinct venue from matches m
     join leagues l on m.league_id = l.id
     where l.sport = $1 and m.venue is not null
     order by m.venue`,
    [sport],
  );

  const teamMap = new Map<string, number>();
  teams.forEach((t, i) => teamMap.set(t.id, i));

  const leagueMap = new Map<string, number>();
  leagues.forEach((l, i) => leagueMap.set(l.id, i));

  const refereeMap = new Map<string, number>();
  referees.forEach((r, i) => refereeMap.set(r.referee, i));

  const venueMap = new Map<string, number>();
  venues.forEach((v, i) => venueMap.set(v.venue, i));

  return {
    teams: teamMap,
    leagues: leagueMap,
    referees: refereeMap,
    venues: venueMap,
    numTeams: teamMap.size,
    numLeagues: leagueMap.size,
  };
}

/** Serialize vocabulary to JSON. */
export function vocabularyToJson(vocab: FeatureVocabulary): string {
  return JSON.stringify({
    teams: Array.from(vocab.teams.entries()),
    leagues: Array.from(vocab.leagues.entries()),
    referees: Array.from(vocab.referees.entries()),
    venues: Array.from(vocab.venues.entries()),
    numTeams: vocab.numTeams,
    numLeagues: vocab.numLeagues,
  });
}

/** Deserialize vocabulary from JSON. */
export function vocabularyFromJson(json: string): FeatureVocabulary {
  const obj = JSON.parse(json);
  return {
    teams: new Map(obj.teams as [string, number][]),
    leagues: new Map(obj.leagues as [string, number][]),
    referees: new Map(obj.referees as [string, number][]),
    venues: new Map(obj.venues as [string, number][]),
    numTeams: obj.numTeams,
    numLeagues: obj.numLeagues,
  };
}

/**
 * Fetch all finished matches for a sport, ordered by kickoff, for training.
 * Returns matches with their raw data plus derived features.
 */
export async function fetchTrainingMatches(
  sql: Sql,
  sport: Sport,
  limit?: number,
): Promise<RawMatch[]> {
  const limitClause = limit ? `limit ${Math.floor(limit)}` : "";
  return sql.query<RawMatch>(
    `select m.id, m.league_id, m.season_id, m.kickoff_utc,
            m.home_id, m.away_id, m.home_score, m.away_score,
            m.status, m.result
     from matches m
     join leagues l on m.league_id = l.id
     where l.sport = $1 and m.status = 'finished'
     order by m.kickoff_utc asc
     ${limitClause}`,
    [sport],
  );
}

/**
 * Fetch team strength ratings as of a given date (most recent on/before).
 */
export async function fetchTeamStrengthAsOf(
  sql: Sql,
  teamId: string,
  asOfDate: string,
): Promise<TeamStrength | null> {
  const rows = await sql.query<TeamStrength>(
    `select team_id, elo_rating, attack_rating, defence_rating,
            home_advantage, matches_played, as_of_date
     from team_strength
     where team_id = $1 and as_of_date <= $2
     order by as_of_date desc
     limit 1`,
    [teamId, asOfDate],
  );
  return rows[0] ?? null;
}

/** Fetch recent matches for a team before a given date (for form). */
export async function fetchRecentMatches(
  sql: Sql,
  teamId: string,
  beforeDate: string,
  n: number = 5,
): Promise<RecentMatch[]> {
  return sql.query<RecentMatch>(
    `select m.id, m.kickoff_utc, m.home_id, m.away_id,
            m.home_score, m.away_score, m.result
     from matches m
     where (m.home_id = $1 or m.away_id = $1)
       and m.status = 'finished'
       and m.kickoff_utc < $2
     order by m.kickoff_utc desc
     limit $3`,
    [teamId, beforeDate, n],
  );
}

/** Fetch head-to-head matches between two teams before a given date. */
export async function fetchH2H(
  sql: Sql,
  homeId: string,
  awayId: string,
  beforeDate: string,
  n: number = 6,
): Promise<H2HMatch[]> {
  return sql.query<H2HMatch>(
    `select m.id, m.kickoff_utc, m.home_id, m.away_id,
            m.home_score, m.away_score
     from matches m
     where ((m.home_id = $1 and m.away_id = $2)
            or (m.home_id = $2 and m.away_id = $1))
       and m.status = 'finished'
       and m.kickoff_utc < $3
     order by m.kickoff_utc desc
     limit $4`,
    [homeId, awayId, beforeDate, n],
  );
}

/** Fetch market snapshots for a match. */
export async function fetchMarketSnapshots(
  sql: Sql,
  matchId: string,
): Promise<MarketSnapshot[]> {
  return sql.query<MarketSnapshot>(
    `select match_id, bookmaker, market, selection, odds_decimal,
            captured_at, is_closing
     from odds_snapshots
     where match_id = $1
     order by captured_at asc`,
    [matchId],
  );
}

/** Convert match result string to numeric target (0=home_win, 1=draw, 2=away_win). */
export function resultToTarget(result: string | null): number {
  if (!result) return -1; // unknown
  switch (result) {
    case "won":
      return 0; // home won
    case "lost":
      return 2; // home lost = away won
    case "draw":
    case "void":
      return 1; // draw
    default:
      return -1;
  }
}

/** Compute form points from recent matches (from team's perspective). */
export function computeFormPoints(
  matches: RecentMatch[],
  teamId: string,
): { points: number; goalsFor: number; goalsAgainst: number; formString: string } {
  let points = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  const formChars: string[] = [];

  for (const m of matches) {
    const isHome = m.home_id === teamId;
    const teamScore = isHome ? m.home_score : m.away_score;
    const oppScore = isHome ? m.away_score : m.home_score;

    if (teamScore === null || oppScore === null) {
      formChars.push("?");
      continue;
    }

    goalsFor += teamScore;
    goalsAgainst += oppScore;

    if (teamScore > oppScore) {
      points += 3;
      formChars.push("W");
    } else if (teamScore === oppScore) {
      points += 1;
      formChars.push("D");
    } else {
      formChars.push("L");
    }
  }

  return {
    points,
    goalsFor,
    goalsAgainst,
    formString: formChars.join(""),
  };
}

/** Compute H2H stats from the perspective of the home team. */
export function computeH2HStats(
  matches: H2HMatch[],
  homeId: string,
  awayId: string,
): {
  homeWins: number;
  draws: number;
  awayWins: number;
  homeGoals: number;
  awayGoals: number;
  total: number;
} {
  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  let homeGoals = 0;
  let awayGoals = 0;

  for (const m of matches) {
    if (m.home_score === null || m.away_score === null) continue;

    homeGoals += m.home_score;
    awayGoals += m.away_score;

    if (m.home_id === homeId) {
      // homeId is the home team in this match
      if (m.home_score > m.away_score) homeWins++;
      else if (m.home_score === m.away_score) draws++;
      else awayWins++;
    } else {
      // homeId is the away team in this match
      if (m.away_score > m.home_score) homeWins++;
      else if (m.away_score === m.home_score) draws++;
      else awayWins++;
    }
  }

  return { homeWins, draws, awayWins, homeGoals, awayGoals, total: matches.length };
}

/** Compute devigged fair probabilities from market snapshots (proportional method). */
export function computeDeviggedProbabilities(
  snapshots: MarketSnapshot[],
): { home: number; draw: number; away: number; overround: number } | null {
  const closing = snapshots.filter((s) => s.is_closing && s.market === "match_result");
  if (closing.length === 0) return null;

  // Use the best (highest) odds per selection across bookmakers.
  const bestHome = Math.max(
    ...closing.filter((s) => s.selection === "home").map((s) => s.odds_decimal),
    0,
  );
  const bestDraw = Math.max(
    ...closing.filter((s) => s.selection === "draw").map((s) => s.odds_decimal),
    0,
  );
  const bestAway = Math.max(
    ...closing.filter((s) => s.selection === "away").map((s) => s.odds_decimal),
    0,
  );

  if (bestHome <= 0 || bestDraw <= 0 || bestAway <= 0) return null;

  const invHome = 1 / bestHome;
  const invDraw = 1 / bestDraw;
  const invAway = 1 / bestAway;
  const invSum = invHome + invDraw + invAway;
  const overround = invSum - 1;

  return {
    home: invHome / invSum,
    draw: invDraw / invSum,
    away: invAway / invSum,
    overround,
  };
}

/** Compute rest days for a team before a match. */
export function computeRestDays(
  kickoffUtc: string,
  recentMatches: RecentMatch[],
): number {
  if (recentMatches.length === 0) return 7; // default assumption
  const lastKickoff = new Date(recentMatches[0].kickoff_utc).getTime();
  const kickoff = new Date(kickoffUtc).getTime();
  return Math.max(0, Math.round((kickoff - lastKickoff) / (1000 * 60 * 60 * 24)));
}

/**
 * Build a FeatureVocabulary and export all training examples for a sport.
 * This is the main entry point for preparing training data.
 */
export async function exportTrainingData(
  sql: Sql,
  sport: Sport,
  options: { limit?: number; includeMarket?: boolean } = {},
): Promise<{
  examples: TrainingExample[];
  vocabulary: FeatureVocabulary;
  continuousStats: Record<string, { mean: number; std: number }>;
}> {
  const { limit, includeMarket = true } = options;

  const matches = await fetchTrainingMatches(sql, sport, limit);
  const vocab = await buildVocabulary(sql, sport);

  const examples: TrainingExample[] = [];

  // First pass: compute all features, collect continuous stats.
  const rawExamples: Array<{
    example: TrainingExample;
    continuous: Record<string, number>;
  }> = [];

  for (const m of matches) {
    const kickoff = new Date(m.kickoff_utc);
    const kickoffStr = m.kickoff_utc;

    // Team strength as of kickoff.
    const homeStrength = await fetchTeamStrengthAsOf(
      sql,
      m.home_id,
      kickoff.toISOString().split("T")[0],
    );
    const awayStrength = await fetchTeamStrengthAsOf(
      sql,
      m.away_id,
      kickoff.toISOString().split("T")[0],
    );

    // Recent matches (form) for each team.
    const homeRecent = await fetchRecentMatches(sql, m.home_id, kickoffStr, 5);
    const awayRecent = await fetchRecentMatches(sql, m.away_id, kickoffStr, 5);

    const homeForm = computeFormPoints(homeRecent, m.home_id);
    const awayForm = computeFormPoints(awayRecent, m.away_id);

    // H2H.
    const h2h = await fetchH2H(sql, m.home_id, m.away_id, kickoffStr, 6);
    const h2hStats = computeH2HStats(h2h, m.home_id, m.away_id);

    // Rest days.
    const homeRest = computeRestDays(kickoffStr, homeRecent);
    const awayRest = computeRestDays(kickoffStr, awayRecent);

    // Market data.
    let marketData: TrainingExample["market"] | undefined;
    let devigged: { home: number; draw: number; away: number; overround: number } | null = null;
    if (includeMarket) {
      const snapshots = await fetchMarketSnapshots(sql, m.id);
      devigged = computeDeviggedProbabilities(snapshots);
      if (devigged) {
        const closing = snapshots.filter((s) => s.is_closing && s.market === "match_result");
        const rawHome = closing.find((s) => s.selection === "home")?.odds_decimal;
        const rawDraw = closing.find((s) => s.selection === "draw")?.odds_decimal;
        const rawAway = closing.find((s) => s.selection === "away")?.odds_decimal;
        marketData = {
          homeOdds: rawHome,
          drawOdds: rawDraw,
          awayOdds: rawAway,
          deviggedHome: devigged.home,
          deviggedDraw: devigged.draw,
          deviggedAway: devigged.away,
        };
      }
    }

    // Build continuous features.
    const continuous: Record<string, number> = {
      // Team strength (normalized later)
      homeElo: homeStrength?.elo_rating ?? 1500,
      awayElo: awayStrength?.elo_rating ?? 1500,
      homeAttack: homeStrength?.attack_rating ?? 1.0,
      awayAttack: awayStrength?.attack_rating ?? 1.0,
      homeDefence: homeStrength?.defence_rating ?? 1.0,
      awayDefence: awayStrength?.defence_rating ?? 1.0,
      homeHomeAdv: homeStrength?.home_advantage ?? 1.0,
      awayHomeAdv: awayStrength?.home_advantage ?? 1.0,
      // Form
      homeFormPoints: homeForm.points,
      awayFormPoints: awayForm.points,
      homeGF: homeForm.goalsFor,
      awayGF: awayForm.goalsFor,
      homeGA: homeForm.goalsAgainst,
      awayGA: awayForm.goalsAgainst,
      // H2H
      h2hHomeWins: h2hStats.homeWins,
      h2hDraws: h2hStats.draws,
      h2hAwayWins: h2hStats.awayWins,
      h2hHomeGoals: h2hStats.homeGoals,
      h2hAwayGoals: h2hStats.awayGoals,
      h2hTotal: h2hStats.total,
      // Rest
      homeRestDays: homeRest,
      awayRestDays: awayRest,
      // Time features
      month: kickoff.getUTCMonth() + 1, // 1-12
      hour: kickoff.getUTCHours(), // 0-23
      weekday: kickoff.getUTCDay(), // 0-6
    };

    // Market features.
    if (devigged) {
      continuous.marketHomeProb = devigged.home;
      continuous.marketDrawProb = devigged.draw;
      continuous.marketAwayProb = devigged.away;
      continuous.marketOverround = devigged.overround;
    } else {
      continuous.marketHomeProb = 1 / 3;
      continuous.marketDrawProb = 1 / 3;
      continuous.marketAwayProb = 1 / 3;
      continuous.marketOverround = 0;
    }

    const example: TrainingExample = {
      matchId: m.id,
      leagueId: m.league_id,
      seasonId: m.season_id,
      kickoffUtc: kickoffStr,
      homeTeamId: m.home_id,
      awayTeamId: m.away_id,
      categorical: {
        team_home: vocab.teams.get(m.home_id) ?? -1,
        team_away: vocab.teams.get(m.away_id) ?? -1,
        league: vocab.leagues.get(m.league_id) ?? -1,
      },
      continuous,
      target: resultToTarget(m.result),
    };

    if (marketData) example.market = marketData;

    rawExamples.push({ example, continuous });
  }

  // Compute continuous feature statistics for normalization.
  const continuousStats: Record<string, { mean: number; std: number }> = {};
  if (rawExamples.length > 0) {
    const keys = Object.keys(rawExamples[0].continuous);
    for (const key of keys) {
      const values = rawExamples.map((re) => re.continuous[key]);
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const variance =
        values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
      continuousStats[key] = { mean, std: Math.sqrt(variance) || 1 };
    }
  }

  // Apply normalization to continuous features.
  for (const { example, continuous } of rawExamples) {
    const normalized: Record<string, number> = {};
    for (const [key, value] of Object.entries(continuous)) {
      const stats = continuousStats[key];
      if (stats) {
        normalized[key] = (value - stats.mean) / stats.std;
      } else {
        normalized[key] = value;
      }
    }
    example.continuous = normalized;
    examples.push(example);
  }

  return { examples, vocabulary: vocab, continuousStats };
}

/** Normalize a single continuous value using stored statistics. */
export function normalizeValue(
  value: number,
  stats: { mean: number; std: number },
): number {
  return (value - stats.mean) / (stats.std || 1);
}

/** Denormalize a continuous value. */
export function denormalizeValue(
  normalized: number,
  stats: { mean: number; std: number },
): number {
  return normalized * (stats.std || 1) + stats.mean;
}
