import { format, parseISO } from "date-fns";
import type { Fixture } from "@/lib/board";

/** Deterministic sample detail for the match centre, seeded by fixture id. */

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rng(seedStr: string) {
  let a = hash(seedStr);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length)];

/* ---------------------------------------------------------------- crests -- */

const TINTS = [
  { bg: "oklch(46% 0.17 22)", ink: "oklch(98% 0.01 80)" },
  { bg: "oklch(40% 0.15 262)", ink: "oklch(98% 0.01 80)" },
  { bg: "oklch(62% 0.15 232)", ink: "oklch(16% 0.02 250)" },
  { bg: "oklch(38% 0.12 12)", ink: "oklch(98% 0.01 80)" },
  { bg: "oklch(30% 0.07 255)", ink: "oklch(98% 0.01 80)" },
  { bg: "oklch(46% 0.12 152)", ink: "oklch(98% 0.01 80)" },
  { bg: "oklch(78% 0.15 82)", ink: "oklch(20% 0.03 82)" },
  { bg: "oklch(56% 0.11 196)", ink: "oklch(14% 0.02 200)" },
  { bg: "oklch(56% 0.2 27)", ink: "oklch(98% 0.01 80)" },
  { bg: "oklch(44% 0.03 255)", ink: "oklch(98% 0.01 80)" },
  { bg: "oklch(70% 0.13 92)", ink: "oklch(22% 0.04 92)" },
  { bg: "oklch(58% 0.14 160)", ink: "oklch(14% 0.02 160)" },
] as const;

export function crestFor(name: string) {
  return TINTS[hash(name) % TINTS.length];
}

export function initials(name: string) {
  const parts = name.replace(/[^\p{L}\s]/gu, " ").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/* ----------------------------------------------------------- sample maps -- */

const VENUES: Record<string, string> = {
  Arsenal: "Emirates Stadium",
  Chelsea: "Stamford Bridge",
  "Manchester City": "Etihad Stadium",
  Liverpool: "Anfield",
  "Real Madrid": "Santiago Bernabéu",
  Barcelona: "Estadi Olímpic",
  Napoli: "Stadio Diego Armando Maradona",
  Inter: "San Siro",
  "Paris Saint-Germain": "Parc des Princes",
  "Bayern Munich": "Allianz Arena",
  "Borussia Dortmund": "Signal Iduna Park",
};

const REFEREES = [
  "Michael Oliver",
  "Anthony Taylor",
  "Simon Hooper",
  "Jesús Gil Manzano",
  "Daniele Orsato",
  "Felix Zwayer",
  "Szymon Marciniak",
  "Clément Turpin",
];

const SQUADS: Record<string, { number: number; name: string; line: string }[]> = {
  Arsenal: [
    { number: 22, name: "David Raya", line: "Goalkeeper" },
    { number: 12, name: "Jurriën Timber", line: "Defence" },
    { number: 2, name: "William Saliba", line: "Defence" },
    { number: 6, name: "Gabriel Magalhães", line: "Defence" },
    { number: 33, name: "Riccardo Calafiori", line: "Defence" },
    { number: 41, name: "Declan Rice", line: "Midfield" },
    { number: 8, name: "Martin Ødegaard", line: "Midfield" },
    { number: 23, name: "Mikel Merino", line: "Midfield" },
    { number: 7, name: "Bukayo Saka", line: "Attack" },
    { number: 29, name: "Kai Havertz", line: "Attack" },
    { number: 11, name: "Gabriel Martinelli", line: "Attack" },
  ],
  Chelsea: [
    { number: 1, name: "Robert Sánchez", line: "Goalkeeper" },
    { number: 24, name: "Reece James", line: "Defence" },
    { number: 29, name: "Wesley Fofana", line: "Defence" },
    { number: 6, name: "Levi Colwill", line: "Defence" },
    { number: 3, name: "Marc Cucurella", line: "Defence" },
    { number: 25, name: "Moisés Caicedo", line: "Midfield" },
    { number: 8, name: "Enzo Fernández", line: "Midfield" },
    { number: 20, name: "Cole Palmer", line: "Midfield" },
    { number: 7, name: "Noni Madueke", line: "Attack" },
    { number: 15, name: "Nicolas Jackson", line: "Attack" },
    { number: 11, name: "Pedro Neto", line: "Attack" },
  ],
  "Manchester City": [
    { number: 31, name: "Ederson", line: "Goalkeeper" },
    { number: 82, name: "Rico Lewis", line: "Defence" },
    { number: 3, name: "Rúben Dias", line: "Defence" },
    { number: 24, name: "Josko Gvardiol", line: "Defence" },
    { number: 25, name: "Manuel Akanji", line: "Defence" },
    { number: 16, name: "Rodri", line: "Midfield" },
    { number: 20, name: "Bernardo Silva", line: "Midfield" },
    { number: 17, name: "Kevin De Bruyne", line: "Midfield" },
    { number: 47, name: "Phil Foden", line: "Attack" },
    { number: 9, name: "Erling Haaland", line: "Attack" },
    { number: 10, name: "Jack Grealish", line: "Attack" },
  ],
  Liverpool: [
    { number: 1, name: "Alisson Becker", line: "Goalkeeper" },
    { number: 66, name: "Trent Alexander-Arnold", line: "Defence" },
    { number: 5, name: "Ibrahima Konaté", line: "Defence" },
    { number: 4, name: "Virgil van Dijk", line: "Defence" },
    { number: 26, name: "Andy Robertson", line: "Defence" },
    { number: 38, name: "Ryan Gravenberch", line: "Midfield" },
    { number: 10, name: "Alexis Mac Allister", line: "Midfield" },
    { number: 8, name: "Dominik Szoboszlai", line: "Midfield" },
    { number: 11, name: "Mohamed Salah", line: "Attack" },
    { number: 9, name: "Darwin Núñez", line: "Attack" },
    { number: 7, name: "Luis Díaz", line: "Attack" },
  ],
  "Real Madrid": [
    { number: 1, name: "Thibaut Courtois", line: "Goalkeeper" },
    { number: 2, name: "Dani Carvajal", line: "Defence" },
    { number: 3, name: "Éder Militão", line: "Defence" },
    { number: 22, name: "Antonio Rüdiger", line: "Defence" },
    { number: 23, name: "Ferland Mendy", line: "Defence" },
    { number: 8, name: "Federico Valverde", line: "Midfield" },
    { number: 14, name: "Aurélien Tchouaméni", line: "Midfield" },
    { number: 5, name: "Jude Bellingham", line: "Midfield" },
    { number: 11, name: "Rodrygo", line: "Attack" },
    { number: 9, name: "Kylian Mbappé", line: "Attack" },
    { number: 7, name: "Vinícius Júnior", line: "Attack" },
  ],
  Barcelona: [
    { number: 1, name: "Marc-André ter Stegen", line: "Goalkeeper" },
    { number: 23, name: "Jules Koundé", line: "Defence" },
    { number: 4, name: "Ronald Araújo", line: "Defence" },
    { number: 5, name: "Íñigo Martínez", line: "Defence" },
    { number: 3, name: "Alejandro Balde", line: "Defence" },
    { number: 21, name: "Frenkie de Jong", line: "Midfield" },
    { number: 8, name: "Pedri", line: "Midfield" },
    { number: 20, name: "Dani Olmo", line: "Midfield" },
    { number: 10, name: "Lamine Yamal", line: "Attack" },
    { number: 9, name: "Robert Lewandowski", line: "Attack" },
    { number: 11, name: "Raphinha", line: "Attack" },
  ],
};

const SURNAMES = [
  "Ferreira", "Kovač", "Lindqvist", "Mbeki", "Duarte", "Novak", "Hansen",
  "Okafor", "Silva", "Petrov", "Andersen", "Mensah", "Reyes", "Keller",
  "Nakamura", "Bianchi", "García", "Sørensen", "Adeyemi", "Ivanov",
];

function squadFor(name: string, seed: string) {
  if (SQUADS[name]) return SQUADS[name];
  const r = rng(`${seed}-${name}`);
  return Array.from({ length: 11 }, (_, i) => ({
    number: 1 + Math.floor(r() * 40),
    name: pick(r, SURNAMES),
    line:
      i === 0 ? "Goalkeeper" : i < 5 ? "Defence" : i < 8 ? "Midfield" : "Attack",
  }));
}

function benchFor(name: string, seed: string) {
  const r = rng(`${seed}-${name}-bench`);
  const base = new Set(squadFor(name, seed).map((p) => p.name));
  const out: string[] = [];
  while (out.length < 5) {
    const n = pick(r, SURNAMES);
    if (!base.has(n)) out.push(n);
  }
  return out;
}

/* ------------------------------------------------------------- meta bits -- */

const SEASONS = "2026/27";

export function matchMeta(event: Fixture) {
  const r = rng(`${event.id}-meta`);
  const venue = VENUES[event.home] ?? `${event.home} Stadium`;
  return {
    venue,
    referee: pick(r, REFEREES),
    season: SEASONS,
    city: event.country,
    kickoffLabel: format(parseISO(event.kickoff), "EEE d MMM"),
    kickoffTime: format(parseISO(event.kickoff), "HH:mm"),
  };
}

const POLL_BASE = 2319;

export function pollFor(event: Fixture) {
  const r = rng(`${event.id}-poll`);
  const total = POLL_BASE + Math.floor(r() * 5200);
  const home = 0.3 + r() * 0.34;
  const draw = 0.16 + r() * 0.14;
  return {
    total,
    home: Math.round(home * total),
    draw: Math.round(draw * total),
    away: Math.round((1 - home - draw) * total),
  };
}

/* ---------------------------------------------------------------- events -- */

export type MatchEvent = {
  id: string;
  minute: string;
  kind: "goal" | "yellow" | "red" | "sub" | "ht" | "ft";
  side: "home" | "away" | null;
  title: string;
  detail?: string;
  score?: [number, number];
};

export function eventsFor(event: Fixture): MatchEvent[] {
  if (event.status === "upcoming") return [];
  const r = rng(`${event.id}-events`);
  const home = squadFor(event.home, event.id);
  const away = squadFor(event.away, event.id);
  const score: [number, number] = event.score ?? [0, 0];
  const cap = event.status === "live" ? Number.parseInt(event.minute ?? "45", 10) || 45 : 90;

  type Raw = { m: number; e: MatchEvent };
  const raws: Raw[] = [];
  let id = 0;

  const goalMinutes = new Set<number>();
  const addGoal = (side: "home" | "away", idx: number) => {
    let m = 4 + Math.floor(r() * (cap - 6));
    while (goalMinutes.has(m)) m = 2 + Math.floor(r() * (cap - 3));
    goalMinutes.add(m);
    const squad = side === "home" ? home : away;
    const scorer = pick(r, squad.filter((p) => p.line !== "Goalkeeper"));
    const assist = pick(r, squad.filter((p) => p.name !== scorer.name));
    raws.push({
      m,
      e: {
        id: `e${id++}`,
        minute: `${m}'`,
        kind: "goal",
        side,
        title: scorer.name,
        detail: `Assist: ${assist.name}`,
        score: [0, 0],
      },
    });
  };
  for (let i = 0; i < score[0]; i++) addGoal("home", i);
  for (let i = 0; i < score[1]; i++) addGoal("away", i);

  // Running score is assigned after the goals are ordered.
  raws.sort((a, b) => a.m - b.m);
  let h = 0;
  let a = 0;
  for (const raw of raws) {
    if (raw.e.kind === "goal") {
      if (raw.e.side === "home") h += 1;
      else a += 1;
      raw.e.score = [h, a];
    }
  }

  const yellows = 2 + Math.floor(r() * 3);
  for (let i = 0; i < yellows; i++) {
    const side = r() > 0.5 ? "home" : "away";
    const squad = side === "home" ? home : away;
    const m = 12 + Math.floor(r() * (cap - 14));
    raws.push({
      m,
      e: { id: `e${id++}`, minute: `${m}'`, kind: "yellow", side, title: pick(r, squad).name, detail: "Booked" },
    });
  }

  if (r() > 0.72 && cap > 55) {
    const side = r() > 0.5 ? "home" : "away";
    const squad = side === "home" ? home : away;
    const m = 40 + Math.floor(r() * (cap - 42));
    raws.push({
      m,
      e: { id: `e${id++}`, minute: `${m}'`, kind: "red", side, title: pick(r, squad).name, detail: "Sent off" },
    });
  }

  const subs = 2 + Math.floor(r() * 2);
  for (let i = 0; i < subs; i++) {
    const side = r() > 0.5 ? "home" : "away";
    const squad = side === "home" ? home : away;
    const bench = benchFor(side === "home" ? event.home : event.away, event.id);
    const m = 55 + Math.floor(r() * Math.max(2, cap - 57));
    raws.push({
      m,
      e: {
        id: `e${id++}`,
        minute: `${m}'`,
        kind: "sub",
        side,
        title: pick(r, bench),
        detail: `On for ${pick(r, squad).name}`,
      },
    });
  }

  raws.sort((x, y) => x.m - y.m);
  const out: MatchEvent[] = [];
  let htAdded = false;
  for (const raw of raws) {
    if (!htAdded && raw.m > 45) {
      out.push({ id: "ht", minute: "HT", kind: "ht", side: null, title: `Half time · ${h}–${a}` });
      htAdded = true;
    }
    out.push(raw.e);
  }
  if (!htAdded) out.push({ id: "ht", minute: "HT", kind: "ht", side: null, title: `Half time · ${h}–${a}` });
  if (event.status === "finished")
    out.push({ id: "ft", minute: "FT", kind: "ft", side: null, title: `Full time · ${score[0]}–${score[1]}` });
  return out;
}

/* ----------------------------------------------------------------- stats -- */

export type StatRow = { label: string; home: number; away: number; suffix?: string; decimals?: number };

export function statsFor(event: Fixture) {
  const r = rng(`${event.id}-stats`);
  const poss = 42 + Math.floor(r() * 16);
  const home: StatRow[] = [];
  const add = (label: string, lo: number, span: number, suffix?: string, decimals = 0) => {
    home.push({
      label,
      home: Number((lo + r() * span).toFixed(decimals)),
      away: 0,
      suffix,
      decimals,
    });
  };
  add("Shots", 8, 12);
  add("Shots on target", 3, 6);
  add("Corners", 2, 8);
  add("Fouls", 7, 9);
  add("Yellow cards", 0, 4);
  add("Expected goals", 0.6, 2.2, "", 1);
  add("Pass accuracy", 76, 14, "%");
  for (const row of home) {
    const delta = Math.floor((r() - 0.5) * Math.max(2, row.home * 0.5));
    row.away =
      row.decimals === 1
        ? Number(Math.max(0.1, row.home + (r() - 0.5) * 1.4).toFixed(1))
        : Math.max(0, row.home + delta);
  }
  return { possession: { home: poss, away: 100 - poss }, rows: home };
}

/* ----------------------------------------------------------------- table -- */

export type TableRow = {
  pos: number;
  club: string;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
};

const LEAGUES: Record<string, string[]> = {
  "Premier League": [
    "Liverpool", "Arsenal", "Manchester City", "Chelsea", "Aston Villa",
    "Newcastle", "Tottenham", "Manchester United", "Brighton", "West Ham",
  ],
  "La Liga": [
    "Real Madrid", "Barcelona", "Atlético Madrid", "Athletic Club", "Villarreal",
    "Real Sociedad", "Real Betis", "Sevilla", "Valencia", "Girona",
  ],
  "Serie A": [
    "Inter", "Napoli", "Atalanta", "Juventus", "Milan", "Lazio", "Roma",
    "Fiorentina", "Bologna", "Torino",
  ],
  Bundesliga: [
    "Bayern Munich", "Bayer Leverkusen", "Borussia Dortmund", "RB Leipzig",
    "Stuttgart", "Eintracht Frankfurt", "Wolfsburg", "Freiburg", "Mainz", "Werder Bremen",
  ],
  "Champions League": [
    "Real Madrid", "Bayern Munich", "Paris Saint-Germain", "Inter", "Arsenal",
    "Barcelona", "Liverpool", "Manchester City", "Borussia Dortmund", "Napoli",
  ],
};

export function tableFor(event: Fixture): TableRow[] | null {
  if (event.sport !== "Football") return null;
  const clubs = LEAGUES[event.competition];
  if (!clubs) return null;
  const r = rng(`${event.id}-table`);
  const rows = clubs.map((club, i) => {
    const p = 18 + Math.floor(r() * 4);
    const w = Math.max(2, Math.round(p * (0.62 - i * 0.045) + (r() - 0.5) * 3));
    const d = Math.max(1, Math.min(p - w, Math.round((p - w) * (0.3 + r() * 0.4))));
    const l = p - w - d;
    const gf = Math.max(10, Math.round(w * 2.1 + d * 0.8 + r() * 6));
    const ga = Math.max(6, Math.round(l * 1.8 + d * 0.7 + r() * 5));
    const pts = w * 3 + d;
    return { pos: 0, club, p, w, d, l, gf, ga, pts };
  });
  rows.sort((x, y) => y.pts - x.pts || y.gf - y.ga - (x.gf - x.ga));
  // Make sure the fixture's clubs are in the table.
  for (const name of [event.home, event.away]) {
    if (!rows.some((row) => row.club === name)) {
      rows.push({ pos: 0, club: name, p: 19, w: 7, d: 5, l: 7, gf: 24, ga: 25, pts: 26 });
      rows.sort((x, y) => y.pts - x.pts || y.gf - y.ga - (x.gf - x.ga));
    }
  }
  const top = rows.slice(0, 10).map((row, i) => ({ ...row, pos: i + 1 }));
  for (const name of [event.home, event.away]) {
    if (!top.some((row) => row.club === name)) {
      const index = rows.findIndex((row) => row.club === name);
      if (index >= 0) top.push({ ...rows[index], pos: index + 1 });
    }
  }
  return top.sort((a, b) => a.pos - b.pos);
}

/* ------------------------------------------------------------------- h2h -- */

export type Meeting = {
  id: string;
  date: string;
  competition: string;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
};

export function h2hFor(event: Fixture): Meeting[] {
  const r = rng(`${event.id}-h2h`);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return Array.from({ length: 6 }, (_, i) => {
    const flip = r() > 0.5;
    return {
      id: `${event.id}-m${i}`,
      date: `${pick(r, months)} ${2026 - i}`,
      competition: event.competition,
      home: flip ? event.away : event.home,
      away: flip ? event.home : event.away,
      homeScore: Math.floor(r() * 4),
      awayScore: Math.floor(r() * 4),
    };
  });
}

export function h2hSummary(event: Fixture, meetings: Meeting[]) {
  let home = 0;
  let away = 0;
  for (const m of meetings) {
    const fixtureHomeIsHome = m.home === event.home;
    if (m.homeScore === m.awayScore) continue;
    const winner = m.homeScore > m.awayScore ? m.home : m.away;
    if (winner === event.home) home += 1;
    else away += 1;
  }
  return { home, away, draw: meetings.length - home - away };
}

/* -------------------------------------------------------------- line-ups -- */

export type Lineup = {
  formation: string;
  xi: { number: number; name: string; line: string }[];
  bench: string[];
};

export function lineupsFor(event: Fixture): { home: Lineup; away: Lineup } | null {
  if (event.sport !== "Football") return null;
  const r = rng(`${event.id}-lineups`);
  const f = () => pick(r, ["4-3-3", "4-2-3-1", "3-4-3", "4-4-2"]);
  return {
    home: { formation: f(), xi: squadFor(event.home, event.id), bench: benchFor(event.home, event.id) },
    away: { formation: f(), xi: squadFor(event.away, event.id), bench: benchFor(event.away, event.id) },
  };
}
