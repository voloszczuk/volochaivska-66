import { addDays, daysBetween } from "./dates";

/**
 * Civilian deaths follow OHCHR yearly totals for the Donbas conflict
 * (3,404 from 14 April 2014 through 31 December 2021, including 298 on MH17).
 * Inside a year the days are a weighted interpolation, not a morgue book.
 * From 24 February 2022 the same corner adds the UN's countrywide civilian
 * toll for the full-scale invasion (8,428 recorded for 2022).
 *
 * Detentions and the children's register are incomplete curves between
 * published estimates. They are labeled as such in the flat.
 */

const YEAR_DEATHS: { year: number; total: number; from: string; to: string; shape: string }[] = [
  { year: 2014, total: 1786, from: "2014-04-14", to: "2014-12-31", shape: "y2014" },
  { year: 2015, total: 954, from: "2015-01-01", to: "2015-12-31", shape: "y2015" },
  { year: 2016, total: 112, from: "2016-01-01", to: "2016-12-31", shape: "flat" },
  { year: 2017, total: 117, from: "2017-01-01", to: "2017-12-31", shape: "flat" },
  { year: 2018, total: 55, from: "2018-01-01", to: "2018-12-31", shape: "flat" },
  { year: 2019, total: 27, from: "2019-01-01", to: "2019-12-31", shape: "flat" },
  { year: 2020, total: 26, from: "2020-01-01", to: "2020-12-31", shape: "flat" },
  { year: 2021, total: 29, from: "2021-01-01", to: "2021-12-31", shape: "flat" },
];

function weight(shape: string, iso: string): number {
  const m = Number(iso.slice(5, 7));
  if (shape === "y2014") {
    if (iso === "2014-07-17") return 0;
    if (m === 4) return 2;
    if (m === 5) return 4;
    if (m === 6) return 7;
    if (m === 7) return 8;
    if (m === 8) return 14;
    if (m === 9) return 9;
    if (m === 10) return 3;
    if (m === 11) return 2;
    return 1.4;
  }
  if (shape === "y2015") {
    if (m === 1) return 5;
    if (m === 2) return 4.2;
    if (m === 3) return 1.3;
    if (m === 4) return 1;
    if (m === 5) return 0.8;
    return 0.45;
  }
  if (shape === "y2022") {
    if (m === 2) return 8;
    if (m === 3) return 16;
    if (m === 4) return 10;
    if (m === 5) return 4;
    if (m === 6) return 2;
    return 1;
  }
  return 1;
}

function spread(from: string, to: string, total: number, shape: string, extra?: { date: string; n: number }): Map<string, number> {
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const w = days.map((d) => weight(shape, d));
  const sum = w.reduce((a, b) => a + b, 0);
  const raw = w.map((x) => (sum === 0 ? 0 : (x / sum) * total));
  const floors = raw.map((x) => Math.floor(x));
  let left = total - floors.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, frac: r - floors[i] }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < left; k++) floors[order[k].i] += 1;
  const inc = new Map<string, number>();
  days.forEach((d, i) => inc.set(d, floors[i]));
  if (extra) inc.set(extra.date, (inc.get(extra.date) ?? 0) + extra.n);
  return inc;
}

const increments = new Map<string, number>();

function absorb(m: Map<string, number>) {
  for (const [k, v] of m) increments.set(k, (increments.get(k) ?? 0) + v);
}

for (const y of YEAR_DEATHS) {
  absorb(spread(y.from, y.to, y.total, y.shape, y.year === 2014 ? { date: "2014-07-17", n: 298 } : undefined));
}
absorb(spread("2022-02-24", "2022-12-31", 8428, "y2022"));

const cumDeath = new Map<string, number>();
{
  let run = 0;
  for (let d = "2014-04-06"; d <= "2022-12-31"; d = addDays(d, 1)) {
    run += increments.get(d) ?? 0;
    cumDeath.set(d, run);
  }
}

const DETAINED: [string, number][] = [
  ["2014-04-06", 0],
  ["2014-04-13", 90],
  ["2014-06-01", 280],
  ["2014-09-01", 700],
  ["2015-02-15", 1500],
  ["2016-12-31", 2600],
  ["2019-12-31", 3600],
  ["2021-12-31", 4300],
  ["2022-02-23", 4400],
  ["2022-04-30", 6400],
  ["2022-12-31", 9800],
];

const CHILDREN: [string, number][] = [
  ["2022-02-24", 0],
  ["2022-03-21", 1400],
  ["2022-05-01", 4600],
  ["2022-08-01", 9200],
  ["2022-12-31", 13800],
  ["2026-09-18", 20651],
  ["2026-12-04", 20775],
  ["2026-12-31", 20775],
];

/**
 * OHCHR verified civilian casualties since 24 February 2022.
 * Year-ends are the mission's revised annual totals. 31 October 2026
 * is the published cumulative 17,994 killed and 57,854 injured.
 * November 2026 added 337 killed and 1,372 injured. These are verified
 * minimums. OHCHR says the real toll is higher.
 */
const INVASION_KILLED: [string, number][] = [
  ["2022-02-23", 0],
  ["2022-12-31", 8423],
  ["2023-12-31", 10398],
  ["2024-12-31", 12487],
  ["2025-12-31", 15037],
  ["2026-10-31", 17994],
  ["2026-11-30", 18331],
  ["2026-12-31", 18331],
];
const INVASION_INJURED: [string, number][] = [
  ["2022-02-23", 0],
  ["2022-12-31", 12670],
  ["2023-12-31", 19321],
  ["2024-12-31", 28460],
  ["2025-12-31", 40636],
  ["2026-10-31", 57854],
  ["2026-11-30", 59226],
  ["2026-12-31", 59226],
];

function interp(points: [string, number][], date: string): number {
  if (date <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (date >= last[0]) return last[1];
  for (let i = 1; i < points.length; i++) {
    if (date <= points[i][0]) {
      const a = points[i - 1];
      const b = points[i];
      const span = daysBetween(a[0], b[0]) || 1;
      const t = daysBetween(a[0], date) / span;
      return Math.round(a[1] + (b[1] - a[1]) * t);
    }
  }
  return last[1];
}

export function civilianDeaths(date: string): number {
  if (date <= "2014-04-06") return cumDeath.get("2014-04-06") ?? 0;
  if (date >= "2022-12-31") return cumDeath.get("2022-12-31") ?? 0;
  return cumDeath.get(date) ?? cumDeath.get("2022-12-31") ?? 0;
}

export function deathDelta(date: string): number {
  return civilianDeaths(date) - civilianDeaths(addDays(date, -1));
}

export function detained(date: string): number {
  return interp(DETAINED, date);
}

export function detainedDelta(date: string): number {
  return detained(date) - detained(addDays(date, -1));
}

/** null before 24 February 2022 — the register this counter follows did not exist yet. */
export function childrenTaken(date: string): number | null {
  if (date < "2022-02-24") return null;
  return interp(CHILDREN, date);
}

export function childrenDelta(date: string): number {
  if (date < "2022-02-24") return 0;
  const prev = date === "2022-02-24" ? 0 : (childrenTaken(addDays(date, -1)) ?? 0);
  return (childrenTaken(date) ?? 0) - prev;
}

/**
 * People living in Russian-occupied territory, including Crimea.
 * A rough public estimate, not a census: Crimea from March 2014,
 * then the non-government areas of Donetsk and Luhansk, then the
 * 2022 expansion and the autumn withdrawals. Many people fled, so
 * this is not the pre-war population of the land.
 */
const OCC_PEOPLE: [string, number][] = [
  ["2014-03-18", 2400000],
  ["2014-09-05", 5200000],
  ["2015-02-15", 6000000],
  ["2022-02-23", 6000000],
  ["2022-03-25", 8200000],
  ["2022-09-01", 7600000],
  ["2022-11-11", 6500000],
  ["2022-12-31", 6400000],
];

/** Approximate share of Ukraine's territory under Russian occupation, including Crimea. */
const OCC_PCT: [string, number][] = [
  ["2014-03-18", 4.5],
  ["2015-02-15", 7],
  ["2022-02-23", 7],
  ["2022-03-25", 27],
  ["2022-09-06", 22],
  ["2022-11-11", 18],
  ["2022-12-31", 18],
];

/**
 * OHCHR, to 31 January 2022: about 4,400 Ukrainian service personnel
 * and about 6,500 members of armed groups. Not civilians.
 * From 24 February 2022 there is no equivalent verified public total.
 */
const COMBAT: [string, number][] = [
  ["2014-04-14", 0],
  ["2014-12-31", 4500],
  ["2015-12-31", 9000],
  ["2021-12-31", 10700],
  ["2022-01-31", 10900],
];

function interpFloat(points: [string, number][], date: string): number {
  if (date <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (date >= last[0]) return last[1];
  for (let i = 1; i < points.length; i++) {
    if (date <= points[i][0]) {
      const a = points[i - 1];
      const b = points[i];
      const span = daysBetween(a[0], b[0]) || 1;
      const t = daysBetween(a[0], date) / span;
      return a[1] + (b[1] - a[1]) * t;
    }
  }
  return last[1];
}

export function occupiedPeople(date: string): number {
  if (date < "2014-03-18") return 0;
  return interp(OCC_PEOPLE, date);
}

export function occupiedPercent(date: string): number {
  if (date < "2014-03-18") return 0;
  return Math.round(interpFloat(OCC_PCT, date) * 10) / 10;
}

export function combatantDeaths(date: string): number | null {
  if (date < "2014-04-14") return 0;
  if (date >= "2022-02-24") return null;
  return interp(COMBAT, date);
}

/** Verified civilians killed since 24 February 2022. Null before that morning. */
export function invasionKilled(date: string): number | null {
  if (date < "2022-02-24") return null;
  return interp(INVASION_KILLED, date);
}

/** Verified civilians injured since 24 February 2022. Null before that morning. */
export function invasionInjured(date: string): number | null {
  if (date < "2022-02-24") return null;
  return interp(INVASION_INJURED, date);
}

/**
 * A labeled estimate, not a second UN total.
 * Ukrainian city authorities put civilian deaths in the Mariupol siege
 * at about 25,000. OHCHR verified only a fraction of that, so from
 * 20 May 2022 the estimate adds 20,000 for that gap. Deaths after 2022
 * are scaled by 1.6 because occupied land and places under heavy fighting
 * are largely missing from the verified count. OHCHR says the real figure
 * is considerably higher and has not published this estimate itself.
 */
export function estimatedKilled(date: string): number | null {
  const verified = invasionKilled(date);
  if (verified === null) return null;
  const mariupolGap = date < "2022-05-20" ? 0 : 20000;
  const after2022 = Math.max(0, verified - 8423);
  return verified + mariupolGap + Math.round(after2022 * 0.6);
}

export function estimatedInjured(date: string): number | null {
  const verified = invasionInjured(date);
  if (verified === null) return null;
  const mariupol = date < "2022-05-20" ? 0 : 15000;
  return Math.round(verified * 1.35) + mariupol;
}

export function deathCaption(date: string): string {
  return date < "2022-02-24" ? "Donbas · UN record" : "Ukraine · UN record";
}
