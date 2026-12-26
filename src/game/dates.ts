const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  const ms = Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad);
  return Math.round(ms / 86400000);
}

export function weekday(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function monthName(iso: string): string {
  return MONTHS[Number(iso.slice(5, 7)) - 1];
}

export function ageOn(date: string, born = "2010-01-12"): number {
  const [y, m, d] = date.split("-").map(Number);
  const [by, bm, bd] = born.split("-").map(Number);
  let age = y - by;
  if (m < bm || (m === bm && d < bd)) age--;
  return age;
}

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function unit(seed: string): number {
  return (hash(seed) % 100000) / 100000;
}

export type Phase = "uprising" | "hot" | "winter" | "occupation" | "closed" | "invasion" | "held";

export function phaseOf(date: string): Phase {
  if (date < "2014-05-26") return "uprising";
  if (date < "2014-09-05") return "hot";
  if (date < "2015-02-20") return "winter";
  if (date < "2020-03-16") return "occupation";
  if (date < "2022-02-24") return "closed";
  if (date < "2022-05-16") return "invasion";
  return "held";
}

export function isWinter(date: string): boolean {
  const m = date.slice(5, 7);
  return m === "11" || m === "12" || m === "01" || m === "02" || m === "03";
}
