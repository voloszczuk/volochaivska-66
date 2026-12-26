import { childrenTaken, civilianDeaths, deathCaption } from "./casualty";

export type Gender = "woman" | "man";
export type Interest = "women" | "men" | "both";
export type Place = "Donetsk" | "Dnipro" | "Kyiv" | "Kharkiv" | "Lviv" | "Mariupol" | "Russia" | "Poland";
export type JobId = "none" | "student" | "shop" | "hospital" | "school" | "mine" | "office" | "market" | "driver";
export type Home = "room" | "owned" | "none";
export type Relation = "friend" | "dating" | "spouse" | "ex" | "child";

export interface Player {
  first: string;
  last: string;
  gender: Gender;
  interest: Interest;
  skin: number;
  hair: number;
  age: number;
  happiness: number;
  health: number;
  smarts: number;
  looks: number;
  money: number;
}

export interface Person {
  id: string;
  first: string;
  last: string;
  gender: Gender;
  age: number;
  looks: number;
  smarts: number;
  relation: Relation;
  love: number;
  closeness: number;
  alive: boolean;
  taken: boolean;
  job: string;
  met: number;
}

export interface LogLine {
  year: number;
  text: string;
}

export interface Choice {
  id: string;
  label: string;
}

export interface Card {
  kind: "choice";
  id: string;
  title: string;
  body: string;
  source?: string;
  choices: Choice[];
  who?: string;
}

export interface NamePrompt {
  kind: "name";
  id: "name-child";
  title: string;
  body: string;
  gender: Gender;
  otherId: string;
  how: "born" | "adopted";
}

export type Pending = Card | NamePrompt;

export interface Life {
  version: 1;
  seed: number;
  year: number;
  player: Player;
  people: Person[];
  job: JobId;
  jobYears: number;
  place: Place;
  home: Home;
  car: boolean;
  actionsLeft: number;
  log: LogLine[];
  pending: Pending | null;
  queue: Card[];
  dead: boolean;
  deathReason: string;
  seen: string[];
  ribbon: string[];
  university: boolean;
  documents: boolean;
}

const FIRST_W = ["Olena", "Natalia", "Iryna", "Tetiana", "Anna", "Maria", "Kateryna", "Yulia", "Viktoria", "Alina", "Daria", "Anastasia", "Halyna", "Oksana", "Olga", "Vera", "Sofia", "Polina", "Yana", "Lana"];
const FIRST_M = ["Oleksandr", "Dmytro", "Andrii", "Serhii", "Ivan", "Mykola", "Viktor", "Artem", "Maksym", "Vladyslav", "Denys", "Pavlo", "Yurii", "Roman", "Bohdan", "Ihor", "Oleksii", "Nazar", "Taras", "Marko"];
const LAST = ["Bondarenko", "Shevchenko", "Kovalenko", "Boyko", "Tkachenko", "Kravchenko", "Melnyk", "Shevchuk", "Marchenko", "Savchenko", "Petrenko", "Moroz", "Lysenko", "Pavlenko", "Rudenko", "Ivanov", "Kuznetsov", "Volkov", "Sokolov", "Orlov"];

const PAY: Record<JobId, number> = {
  none: 0,
  student: 8000,
  shop: 32000,
  hospital: 36000,
  school: 30000,
  mine: 52000,
  office: 44000,
  market: 26000,
  driver: 40000,
};

export const JOBS: { id: JobId; name: string; smarts: number; blurb: string }[] = [
  { id: "shop", name: "Shop assistant", smarts: 0, blurb: "A counter, a till, a manager who counts the cigarettes twice." },
  { id: "market", name: "Market stall", smarts: 0, blurb: "You sell what comes in. Some of it has no papers." },
  { id: "hospital", name: "Hospital orderly", smarts: 30, blurb: "Nights, floors, and the people the doctors have not reached yet." },
  { id: "school", name: "School clerk", smarts: 40, blurb: "Registers, coats, and the names of children." },
  { id: "mine", name: "Mine", smarts: 0, blurb: "More money. The shift takes it out of your lungs and your back." },
  { id: "office", name: "Office", smarts: 55, blurb: "Paper, a desk, and a boss who wants the numbers to match." },
  { id: "driver", name: "Driver", smarts: 15, blurb: "You need your own car. The work is other people's routes." },
  { id: "student", name: "University", smarts: 45, blurb: "Four years. A small stipend. The fee comes out of your savings." },
];

export function jobName(id: JobId): string {
  return JOBS.find((j) => j.id === id)?.name ?? "No job";
}

export function subj(g: Gender) {
  return g === "woman" ? "she" : "he";
}
export function obj(g: Gender) {
  return g === "woman" ? "her" : "him";
}
export function poss(g: Gender) {
  return g === "woman" ? "her" : "his";
}

export function fullName(p: { first: string; last: string }) {
  return `${p.first} ${p.last}`.trim();
}

export function currency(life: Life): string {
  if (life.place === "Russia" || (life.place === "Donetsk" && life.year >= 2015)) return "₽";
  if (life.place === "Poland") return "zł";
  return "₴";
}

export function moneyText(life: Life, n: number): string {
  const v = Math.round(n).toLocaleString("en-GB");
  const c = currency(life);
  return c === "₴" ? `${v} ₴` : `${v} ${c}`;
}

export function rentOf(life: Life): number {
  if (life.home === "owned") return 0;
  if (life.home === "none") return 0;
  return life.place === "Kyiv" || life.place === "Poland" ? 22000 : 14000;
}

export function salaryOf(life: Life): number {
  let pay = PAY[life.job];
  if (life.job === "student") pay -= 16000;
  if (life.place === "Poland" && life.job !== "none" && life.job !== "student") pay = Math.round(pay * 1.3);
  if (life.place === "Donetsk" && life.year >= 2015 && life.job !== "none" && life.job !== "student") pay = Math.round(pay * 0.85);
  return pay;
}

export function recordDate(year: number): string {
  if (year <= 2014) return "2014-12-31";
  if (year >= 2022) return "2022-12-31";
  return `${year}-12-31`;
}

export function deathTotal(year: number): number {
  return civilianDeaths(recordDate(year));
}

export function childTotal(year: number): number | null {
  if (year < 2022) return null;
  return childrenTaken(recordDate(year));
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function roll(life: Life): { life: Life; n: number } {
  const seed = (Math.imul(life.seed >>> 0, 1664525) + 1013904223) >>> 0;
  return { life: { ...life, seed }, n: seed / 4294967296 };
}

function say(life: Life, text: string): Life {
  return { ...life, log: [{ year: life.year, text }, ...life.log].slice(0, 100) };
}

function ribbon(life: Life, text: string): Life {
  if (life.ribbon.includes(text)) return life;
  return { ...life, ribbon: [...life.ribbon, text] };
}

function seen(life: Life, id: string): Life {
  if (life.seen.includes(id)) return life;
  return { ...life, seen: [...life.seen, id] };
}

function die(life: Life, reason: string): Life {
  if (life.dead) return life;
  const s = say({ ...life, dead: true, deathReason: reason, pending: null, queue: [] }, reason);
  return s;
}

function stats(life: Life, d: { happiness?: number; health?: number; smarts?: number; looks?: number; money?: number }, death?: string): Life {
  const p = { ...life.player };
  if (d.happiness) p.happiness = clamp(p.happiness + d.happiness);
  if (d.health) p.health = clamp(p.health + d.health);
  if (d.smarts) p.smarts = clamp(p.smarts + d.smarts);
  if (d.looks) p.looks = clamp(p.looks + d.looks);
  if (d.money) p.money = Math.max(-20000, p.money + d.money);
  const next = { ...life, player: p };
  if (p.health <= 0) return die(next, death ?? "Your health gave out.");
  return next;
}

function patchPerson(life: Life, id: string, fn: (p: Person) => Person): Life {
  return { ...life, people: life.people.map((p) => (p.id === id ? fn(p) : p)) };
}

function showNext(life: Life): Life {
  if (life.dead || life.pending || life.queue.length === 0) return life;
  const [head, ...rest] = life.queue;
  return { ...life, pending: head, queue: rest };
}

const REPEATABLE = new Set(["date", "leave", "come-with"]);

function enqueue(life: Life, card: Card | null): Life {
  if (!card) return life;
  if (!REPEATABLE.has(card.id) && life.seen.includes(card.id)) return life;
  const base = REPEATABLE.has(card.id) ? life : seen(life, card.id);
  return showNext({ ...base, queue: [...base.queue, card] });
}

function pick<T>(life: Life, list: T[]): { life: Life; item: T } {
  const r = roll(life);
  return { life: r.life, item: list[Math.floor(r.n * list.length) % list.length] };
}

function lastName(life: Life, gender: Gender, raw: string): string {
  if (gender === "man") return raw;
  if (/(ov|ev|in|yn)$/i.test(raw)) return raw + "a";
  return raw;
}

function makePerson(life: Life, relation: Relation, age: number, gender?: Gender): { life: Life; person: Person } {
  let s = life;
  let r = roll(s);
  s = r.life;
  const g: Gender = gender ?? (r.n < 0.5 ? "woman" : "man");
  r = roll(s);
  s = r.life;
  const firsts = g === "woman" ? FIRST_W : FIRST_M;
  const first = firsts[Math.floor(r.n * firsts.length)];
  r = roll(s);
  s = r.life;
  const last = lastName(s, g, LAST[Math.floor(r.n * LAST.length)]);
  r = roll(s);
  s = r.life;
  const looks = 30 + Math.floor(r.n * 55);
  r = roll(s);
  s = r.life;
  const smarts = 25 + Math.floor(r.n * 60);
  const jobs = ["shop", "hospital", "school", "market", "mine", "home", "student", "office"];
  r = roll(s);
  s = r.life;
  const person: Person = {
    id: `p${s.seed.toString(16)}`,
    first,
    last,
    gender: g,
    age,
    looks,
    smarts,
    relation,
    love: relation === "dating" ? 40 : relation === "friend" ? 25 : 10,
    closeness: relation === "friend" ? 30 : 15,
    alive: true,
    taken: false,
    job: jobs[Math.floor(r.n * jobs.length)],
    met: s.year,
  };
  return { life: s, person };
}

export function randomName(gender: Gender): { first: string; last: string } {
  const firsts = gender === "woman" ? FIRST_W : FIRST_M;
  const first = firsts[Math.floor(Math.random() * firsts.length)];
  const last = lastName({} as Life, gender, LAST[Math.floor(Math.random() * LAST.length)]);
  return { first, last };
}

export function interested(life: Life, gender: Gender): boolean {
  if (life.player.interest === "both") return true;
  return life.player.interest === (gender === "woman" ? "women" : "men");
}

export function spouse(life: Life): Person | undefined {
  return life.people.find((p) => p.alive && p.relation === "spouse");
}

export function dating(life: Life): Person | undefined {
  return life.people.find((p) => p.alive && p.relation === "dating");
}

export function livingChildren(life: Life): Person[] {
  return life.people.filter((p) => p.alive && p.relation === "child" && !p.taken);
}

function ukraine(place: Place) {
  return place !== "Russia" && place !== "Poland" && place !== "Donetsk";
}

function makeCard(id: string, title: string, body: string, choices: Choice[], source?: string, who?: string): Card {
  return { kind: "choice", id, title, body, choices, source, who };
}

function historical(life: Life): Card | null {
  const y = life.year;
  const here = life.place === "Donetsk";
  if (y === 2015 && here) {
    return makeCard(
      "y2015",
      "January 2015",
      "The shelling gets worse through January and February. Debaltseve, to the north-east, is encircled. In your district the windows rattle at night and the shop on the corner closes for three days. A second Minsk deal is signed on 12 February. People come up from basements. The quiet does not hold.",
      [
        { id: "shelter", label: "Sleep in the basement with the neighbours" },
        { id: "work", label: "Keep going to work in the daytime" },
        { id: "road", label: "Try the road out while the talks are on" },
      ],
      "Heavy civilian shelling in Donetsk, winter 2015. Minsk II was signed on 12 February 2015.",
    );
  }
  if (y === 2016 && here) {
    return makeCard(
      "y2016",
      "Papers",
      "By 2016 the city runs on rubles. Ukrainian banks have gone. A clerk tells you that without the new local papers you will not be paid, and that those papers are not a Ukrainian document. A Ukrainian passport still matters if you ever stand at a checkpoint facing west.",
      [
        { id: "papers", label: "Keep your Ukrainian passport where you can reach it" },
        { id: "local", label: "Take the local papers so the wage is paid" },
        { id: "both", label: "Do both, and don't tell the clerk about the passport" },
      ],
      "After 2014, occupied Donetsk moved onto the ruble. Ukrainian banking pulled out.",
    );
  }
  if (y === 2017 && here) {
    return makeCard(
      "y2017",
      "The checkpoint",
      "In 2017 the trade across the line is cut. Factories that still answered to Ukrainian owners are taken. The checkpoint is a queue, a search, and a man who can send you back. You have " +
        (life.documents ? "your Ukrainian passport in the bag." : "no clean Ukrainian papers ready."),
      [
        { id: "cross", label: "Join the queue west" },
        { id: "bribe", label: "Pay to be waved through" },
        { id: "stay", label: "Turn around and go home" },
      ],
      "2017: the trade blockade, and the seizure of Ukrainian-owned plants in occupied Donetsk.",
    );
  }
  if (y === 2019 && here) {
    return makeCard(
      "y2019",
      "The line",
      "Ukraine elects a new president. From Donetsk it is a picture on a phone, not a queue you can join. The checkpoints are still there. Someone you know crossed last month and came back with medicine and a story about being held for six hours.",
      [
        { id: "cross", label: "Try the checkpoint with what you have" },
        { id: "stay", label: "Stay. This is still your city" },
        { id: "news", label: "Stop watching it. Go to work" },
      ],
      "The contact line and civilian crossings stayed in place through 2019.",
    );
  }
  if (y === 2020 && here) {
    return makeCard(
      "y2020",
      "Closed",
      "The crossings close for the pandemic. A cough in your building is everybody's business. The clinic is open. The road west is not, for months.",
      [
        { id: "clinic", label: "Go to the clinic" },
        { id: "home", label: "Stay in the room" },
        { id: "cross", label: "Go to the checkpoint anyway" },
      ],
      "Civilian crossing points were restricted during COVID-19.",
    );
  }
  if (y === 2022) return card2022(life);
  if (y === 2023) return card2023(life);
  if ((y === 2018 || y === 2021) && here && life.player.gender === "man" && life.player.age < 50) {
    return makeCard(
      `rumour-${y}`,
      "A list",
      "A neighbour says men your age are being written down. Nobody shows you the list. Two of them have already stopped answering their phones. It may be a rumour. Rumours in this city have been right before.",
      [
        { id: "hide", label: "Stay off the street for a while" },
        { id: "work", label: "Go to work as usual" },
        { id: "leave", label: "Treat it as the reason to leave" },
      ],
      "Forced recruitment in occupied Donetsk was reported for years and widened sharply in 2022.",
    );
  }
  if (!here && y === 2015) {
    return makeCard(
      "news-2015",
      "News from Donetsk",
      `You are in ${life.place}. In January and February the shelling of Donetsk is the worst it has been. On 12 February a second Minsk deal is signed. People you used to see are still there.`,
      [
        { id: "call", label: "Try to call someone who stayed" },
        { id: "work", label: "Leave the phone in the drawer and go to work" },
      ],
      "Minsk II, 12 February 2015, did not stop the fighting.",
    );
  }
  return null;
}

function card2022(life: Life): Card {
  const kids = livingChildren(life);
  const kid = kids[0];
  if (life.place === "Donetsk" && kid) {
    return makeCard(
      "camp-2022",
      "24 February 2022",
      `The full-scale invasion starts. In Donetsk the war you already had gets larger. A woman from the school tells you ${kid.first} should go to a camp for a few weeks. The camp is in Russia. She calls it a rest. The Ukrainian register of deported and forcibly transferred children starts this week.`,
      [
        { id: "refuse", label: `Refuse. ${kid.first} stays home` },
        { id: "leave", label: `Try to get ${kid.first} out of the city` },
        { id: "sign", label: "Sign the paper" },
      ],
      "Deportation and forced transfer of children was documented by Ukraine's register, OHCHR, and independent investigators. The camp offer is a composite of those reports, not one named school.",
      kid.id,
    );
  }
  if (life.place === "Donetsk" && life.player.gender === "man" && life.player.age <= 55) {
    return makeCard(
      "draft-2022",
      "24 February 2022",
      "Russia begins the full-scale invasion. In occupied Donetsk, men are told to report. The paper does not ask what you think about the war. It tells you where to stand.",
      [
        { id: "hide", label: "Don't go. Stay out of the flat in the daytime" },
        { id: "leave", label: "Try to leave before they come back" },
        { id: "report", label: "Report, because they know your address" },
      ],
      "Mobilisation of residents of occupied Donetsk was documented from 2022.",
    );
  }
  if (life.place === "Donetsk") {
    return makeCard(
      "city-2022",
      "24 February 2022",
      "The invasion starts. Donetsk has been a front city for eight years. What changes is the size of it, and the orders. Sirens, queues, and a new set of men checking who is in the flat.",
      [
        { id: "hide", label: "Keep the flat shut and wait" },
        { id: "leave", label: "Try to leave" },
        { id: "work", label: "Go to work. Someone has to open the shop" },
      ],
      "24 February 2022, the start of the full-scale invasion.",
    );
  }
  if (life.place === "Mariupol") {
    return makeCard(
      "mariupol-2022",
      "Mariupol",
      "The city is encircled. On 16 March the drama theatre is destroyed. People had written CHILDREN in the square in front of it. You are in a basement with too many others and not enough water.",
      [
        { id: "basement", label: "Stay in the basement" },
        { id: "corridor", label: "Try to get out on the evacuation road" },
      ],
      "The siege of Mariupol, 2022. The theatre was bombed on 16 March.",
    );
  }
  if (life.place === "Kharkiv") {
    return makeCard(
      "kharkiv-2022",
      "Kharkiv",
      "The northern districts are hit from the first day. The metro stations fill with people who brought blankets. Your room is still standing this morning. You do not know about tomorrow morning.",
      [
        { id: "metro", label: "Go down into the metro" },
        { id: "lviv", label: "Try to get a train west, toward Lviv" },
        { id: "stay", label: "Stay in the room and go to work if it is open" },
      ],
      "Kharkiv was shelled from the first days of the full-scale invasion.",
    );
  }
  if (life.place === "Kyiv") {
    return makeCard(
      "kyiv-2022",
      "Kyiv",
      "A column is coming from the north. The city has not fallen. Trains west are packed with children and one bag each. You have a job here, or you did last week.",
      [
        { id: "stay", label: "Stay. The city is still here" },
        { id: "lviv", label: "Get on a train to Lviv" },
      ],
      "February and March 2022, the advance on Kyiv.",
    );
  }
  if (life.place === "Dnipro") {
    return makeCard(
      "dnipro-2022",
      "Dnipro",
      "Dnipro fills with people from Mariupol and from the Donetsk region who left later than you did. Missiles hit the city through the year. The station is a place where strangers ask you if you have a floor they can sleep on.",
      [
        { id: "floor", label: "Let a family sleep in your room" },
        { id: "work", label: "Keep your job and your door shut" },
        { id: "lviv", label: "Move further west, to Lviv" },
      ],
      "Dnipro was both a refuge and a city under missile fire in 2022.",
    );
  }
  if (life.place === "Lviv") {
    return makeCard(
      "lviv-2022",
      "Lviv",
      "Lviv is full. The station floor is luggage. Air-raid sirens send people to basements, then back to work. You are safer than you were. You are not safe, and you are not home.",
      [
        { id: "stay", label: "Find work and a corner to sleep" },
        { id: "poland", label: "Try the Polish border" },
      ],
      "Lviv became a main transit city for people leaving in 2022.",
    );
  }
  if (life.place === "Poland") {
    return makeCard(
      "poland-2022",
      "Poland",
      "You are in Poland when the full-scale invasion starts. The television is on in every shop. If you have children, a school will take them, in a language they do not speak yet. Nobody here is shelling your street.",
      [
        { id: "stay", label: "Stay and look for work" },
        { id: "back", label: "Go back toward Ukraine" },
      ],
      "Millions of people from Ukraine crossed into Poland in 2022.",
    );
  }
  const kidLine = kid ? ` ${kid.first} is with you.` : "";
  return makeCard(
    "russia-2022",
    "Russia",
    `You are in Russia. The television says the war is something else. Your documents are a problem in every office.${kidLine} A school will teach a child the version the state wants.`,
    [
      { id: "stay", label: "Keep your head down and stay" },
      { id: "out", label: "Try to get out, toward Poland" },
    ],
    "Filtration, document checks, and the schooling of Ukrainian children in Russia were documented after 2022.",
  );
}

function card2023(life: Life): Card | null {
  const taken = life.people.find((p) => p.relation === "child" && p.taken && p.alive);
  if (taken && ukraine(life.place)) {
    return makeCard(
      "search-2023",
      taken.first,
      `${taken.first} is on the Ukrainian register of children deported or forcibly transferred. You are in ${life.place}. A lawyer says some children have been brought back. She does not promise yours. It costs what you have, and it may cost more than that.`,
      [
        { id: "search", label: `Spend the money and look for ${taken.first}` },
        { id: "wait", label: "You cannot pay this year" },
      ],
      "Returns of deported children have happened. Most of the children on the register were still listed at the end of 2022. The game's chance is not a statistic.",
      taken.id,
    );
  }
  if (life.place === "Donetsk") {
    const kid = livingChildren(life)[0];
    if (kid) {
      return makeCard(
        "raid-2023",
        "They come back",
        `You kept ${kid.first} home last year. This year two men and a woman with a list come to the flat. They say the child is expected. They are not asking the way a school asks.`,
        [
          { id: "hide", label: `Hide ${kid.first} and say ${subj(kid.gender)} is already gone` },
          { id: "leave", label: "Take the child and go, now, with nothing packed" },
          { id: "give", label: "You cannot stop them" },
        ],
        "Forcible transfer of children from occupied territory was documented through 2022 and after. This visit is a composite, not a report of one address.",
        kid.id,
      );
    }
    return makeCard(
      "stay-2023",
      "The year after",
      "The invasion is not a year that ended. In Donetsk the same authorities are still in the building. Work is paid late, if it is paid. You know which streets not to be on after dark.",
      [
        { id: "work", label: "Keep the job you have" },
        { id: "leave", label: "Try again to leave" },
      ],
    );
  }
  return null;
}

function schoolCard(life: Life): Card | null {
  const kid = livingChildren(life).find((c) => c.age === 7);
  if (!kid) return null;
  if (life.place === "Donetsk" && life.year >= 2015) {
    return makeCard(
      `school-${kid.id}`,
      `${kid.first} is 7`,
      `${kid.first} is old enough for school. In occupied Donetsk the school is not the school you went to. The language, the flag, and the name of the war are decided by the people who hold the city.`,
      [
        { id: "send", label: "Send the child. Reading is still reading" },
        { id: "home", label: "Keep the child home and teach what you can" },
        { id: "leave", label: "This is the year you leave, because of the school" },
      ],
      "Schools in occupied Donetsk were brought onto Russian curricula.",
      kid.id,
    );
  }
  return makeCard(
    `school-${kid.id}`,
    `${kid.first} is 7`,
    `${kid.first} starts school in ${life.place}. You buy a bag, shoes, and a notebook. It is an ordinary morning. You notice that you are grateful for an ordinary morning.`,
    [{ id: "send", label: "Walk the child to the door" }],
    undefined,
    kid.id,
  );
}

function lifeEvent(life: Life): Card | null {
  const sp = spouse(life);
  const date = dating(life);
  const options: Card[] = [];
  if (sp && sp.love >= 55 && livingChildren(life).length < 4 && life.player.age < 46) {
    const bothMen = life.player.gender === "man" && sp.gender === "man";
    options.push(
      makeCard(
        `want-child-${life.year}`,
        sp.first,
        bothMen
          ? `${sp.first} asks if you are going to adopt. ${subj(sp.gender)[0].toUpperCase()}${subj(sp.gender).slice(1)} is serious.`
          : `${sp.first} asks if you are going to have a child. The flat is small. The year is what it is. ${subj(sp.gender)[0].toUpperCase()}${subj(sp.gender).slice(1)} still asks.`,
        [
          { id: "yes", label: bothMen ? "Start the adoption" : "Try for a child" },
          { id: "no", label: "Not this year" },
        ],
        undefined,
        sp.id,
      ),
    );
  }
  if (date && date.love >= 70) {
    options.push(
      makeCard(
        `propose-you-${life.year}`,
        date.first,
        `${date.first} asks you to marry. You are ${life.player.age}. ${subj(date.gender)[0].toUpperCase()}${subj(date.gender).slice(1)} has been here for ${life.year - date.met} year${life.year - date.met === 1 ? "" : "s"}.`,
        [
          { id: "yes", label: "Yes" },
          { id: "no", label: "Not yet" },
        ],
        undefined,
        date.id,
      ),
    );
  }
  if (life.place === "Donetsk" && life.year >= 2014 && life.year <= 2021) {
    options.push(
      makeCard(
        `shell-${life.year}`,
        "The next street",
        "Something hits the next street in the afternoon. The window in your room cracks. Nobody in your flat is bleeding. The radio does not say the name of the street.",
        [
          { id: "stay", label: "Tape the window and stay" },
          { id: "leave", label: "Pack a bag tonight" },
        ],
        "Donetsk city was shelled repeatedly from 2014 on. The street in this card is not a claim about one address.",
      ),
    );
  }
  if (life.job !== "none") {
    options.push(
      makeCard(`work-${life.year}`, jobName(life.job), "Your boss says the wage will be late. Everyone's wage is late. The work is not late.", [
        { id: "stay", label: "Stay. You need the job" },
        { id: "quit", label: "Quit" },
      ]),
    );
  }
  options.push(
    makeCard(`ill-${life.year}`, "Sick", "You are ill for most of a month. Fever, then a cough that stays. Work does not pay you for the days you miss.", [
      { id: "clinic", label: "Pay for the clinic" },
      { id: "bed", label: "Stay in bed and wait" },
    ]),
  );
  const r = roll(life);
  if (r.n > 0.42 || options.length === 0) return null;
  const cardPick = options[Math.floor((r.n / 0.42) * options.length) % options.length];
  if (!cardPick || life.seen.includes(cardPick.id)) return null;
  return cardPick;
}

function flavor(life: Life): string {
  const pools: Record<string, string[]> = {
    Donetsk: [
      "The heating held through February.",
      "A neighbour returned a bowl with bread in it.",
      "The trams ran, and then they did not, and then they did.",
      "You learned which window to stand away from.",
      "Someone sold strawberries at the market as if the year were ordinary.",
    ],
    default: [
      "You slept through the night more often than you used to.",
      "A stranger asked where you were from, and you answered.",
      "The year was mostly work.",
      "You walked further than you needed to, because you could.",
    ],
  };
  const list = life.place === "Donetsk" ? pools.Donetsk : pools.default;
  const r = roll(life);
  return list[Math.floor(r.n * list.length)];
}

export function newLife(input: {
  first: string;
  last: string;
  gender: Gender;
  interest: Interest;
  skin: number;
  hair: number;
}): Life {
  const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  let life: Life = {
    version: 1,
    seed,
    year: 2014,
    player: {
      first: input.first.trim(),
      last: input.last.trim(),
      gender: input.gender,
      interest: input.interest,
      skin: input.skin,
      hair: input.hair,
      age: 18,
      happiness: 55,
      health: 70,
      smarts: 48,
      looks: 50,
      money: 20000,
    },
    people: [],
    job: "none",
    jobYears: 0,
    place: "Donetsk",
    home: "room",
    car: false,
    actionsLeft: 3,
    log: [],
    pending: null,
    queue: [],
    dead: false,
    deathReason: "",
    seen: [],
    ribbon: ["18, alone, in a rented room in Kalininskyi, Donetsk, 2014"],
    university: false,
    documents: true,
  };
  const r = roll(life);
  life = r.life;
  life = stats(life, {
    happiness: Math.floor(r.n * 20) - 8,
    health: Math.floor(r.n * 16) - 4,
    smarts: Math.floor(r.n * 24) - 8,
    looks: Math.floor(r.n * 30) - 10,
    money: Math.floor(r.n * 8000) - 2000,
  });
  const opening = makeCard(
    "apr2014",
    "6 April 2014",
    `You are 18. You rent a room in Kalininskyi, in Donetsk, not far from 66 Volochaivska Street. You live alone.\n\nOn 6 April, armed men take the regional administration on Pushkin Boulevard. On 7 April they take the security service building and announce a "Donetsk People's Republic". Your phone still works. Nobody in this room is going to decide for you.`,
    [
      { id: "stay", label: "Stay in the room" },
      { id: "look", label: "Walk down and see the building" },
      { id: "trains", label: "Find out which trains still go west" },
    ],
    "Seizure of the Donetsk regional administration, 6 April 2014, and of the SBU building, 7 April 2014.",
  );
  life = enqueue(life, opening);
  return life;
}

function arrive(life: Life, place: Place, how: string): Life {
  let s: Life = { ...life, place };
  if (place !== "Donetsk" && life.place === "Donetsk") s = ribbon(s, `Left Donetsk for ${place} in ${s.year}`);
  s = say(s, how);
  const sp = spouse(s);
  if (sp) s = say(s, `${sp.first} comes with you.`);
  const kids = livingChildren(s);
  if (kids.length) s = say(s, livingChildren(s).map((k) => k.first).join(", ") + (kids.length === 1 ? " comes with you." : " come with you."));
  return s;
}

function tryMove(life: Life, place: Place, cost: number, chance: number, ok: string, bad: string): Life {
  if (life.player.money < cost) return say(life, `You need ${moneyText(life, cost)} for that. You have ${moneyText(life, life.player.money)}.`);
  let s = stats(life, { money: -cost });
  const r = roll(s);
  s = r.life;
  const bonus = s.car ? 0.12 : 0;
  const papers = s.documents ? 0.1 : 0;
  if (r.n < chance + bonus + papers) return arrive(s, place, ok);
  s = stats(s, { health: -8, happiness: -8 }, "You did not come back from the road.");
  if (s.dead) return s;
  return say(s, bad);
}

function takeChild(life: Life, id: string): Life {
  const kid = life.people.find((p) => p.id === id);
  if (!kid) return life;
  let s = patchPerson(life, id, (p) => ({ ...p, taken: true }));
  s = stats(s, { happiness: -40 });
  s = ribbon(s, `${kid.first} was taken in ${s.year}`);
  s = say(s, `${kid.first} is taken. You are not told where. The register is a list, and your child is on it, and the list is not the same thing as getting ${obj(kid.gender)} back.`);
  return s;
}

function startBaby(life: Life, otherId: string, how: "born" | "adopted"): Life {
  const r = roll(life);
  const gender: Gender = r.n < 0.5 ? "woman" : "man";
  const other = life.people.find((p) => p.id === otherId);
  const prompt: NamePrompt = {
    kind: "name",
    id: "name-child",
    title: how === "adopted" ? "The adoption" : "A child",
    body: how === "adopted"
      ? `The adoption is approved. ${other ? other.first + " is waiting for you to say the name." : "Say the name."}`
      : `The child is born. ${other ? other.first + " looks at you. The name is yours to give." : "The name is yours to give."}`,
    gender,
    otherId,
    how,
  };
  return { ...r.life, pending: prompt };
}

function resolve(life: Life, id: string, choice: string, who?: string): Life {
  if (id === "apr2014") {
    if (choice === "stay") return say(stats(life, { happiness: -4 }), "You stay in the room. You hear trucks, and then you hear people shouting a long way off. Nobody knocks.");
    if (choice === "look") {
      const r = roll(life);
      if (r.n < 0.22) {
        const s = stats(r.life, { health: -18, smarts: 3 }, "You were hit on Pushkin Boulevard and you did not get up.");
        if (s.dead) return s;
        return say(s, "You walk as far as the administration. Someone fires into the air. A piece of stone cuts your arm. You go home holding it.");
      }
      return say(stats(r.life, { smarts: 4, happiness: -6 }), "You see the flags and the men with rifles at the doors. Nobody asks your name. You leave before they do.");
    }
    return say(stats(life, { smarts: 2 }), "You write down the trains toward Dnipro. Some of them are cancelled by evening. The list is still worth having.");
  }

  if (id === "y2015") {
    if (choice === "shelter") return say(stats(life, { health: 4, happiness: -6 }), "You sleep in the basement. In the morning a shed in the courtyard is gone. The people in the basement are all still there.");
    if (choice === "work") {
      const r = roll(life);
      if (r.n < 0.18) {
        const s = stats(r.life, { health: -22, money: 2000 }, "You were outside when a shell hit, and you did not make it back.");
        if (s.dead) return s;
        return say(s, "You go to work. A blast on the way throws you into a wall. You are alive. You miss ten days.");
      }
      return say(stats(r.life, { money: 4000, happiness: -4 }), "You go to work. The wage is late and then it arrives. The walk there is the dangerous part.");
    }
    return tryMove(life, "Dnipro", 2000, 0.62, "You get through on the road to Dnipro while the talks are the excuse everyone is using.", "The road is closed. You spend the money and you are back in the room by night.");
  }

  if (id === "y2016") {
    if (choice === "papers") {
      let s = { ...life, documents: true };
      s = say(stats(s, { happiness: -3 }), "You keep the Ukrainian passport in the lining of a bag. The clerk pays you less because you would not take the other paper.");
      return stats(s, { money: -2000 });
    }
    if (choice === "local") return say({ ...stats(life, { money: 3000 }), documents: false }, "You take the local papers. The wage is paid. The Ukrainian passport is something you did not show.");
    return say({ ...stats(life, { money: 1500, smarts: 2 }), documents: true }, "You take the local papers and you keep the passport. You do not tell the clerk. Both are in the flat, in different places.");
  }

  if (id === "y2017" || id === "y2019") {
    if (choice === "stay" || choice === "news") return say(stats(life, { happiness: choice === "news" ? -2 : 1 }), choice === "news" ? "You go to work. The phone stays in your pocket." : "You turn around. The flat is where it was.");
    if (choice === "bribe") return tryMove(stats(life, { happiness: -5 }), "Dnipro", 8000, 0.55, "The money changes hands. You are through the checkpoint, on the road to Dnipro.", "He takes the money and he sends you back.");
    const cost = life.documents ? 1500 : 4000;
    const chance = life.documents ? 0.72 : 0.38;
    return tryMove(life, "Dnipro", cost, chance, "The queue takes nine hours. They let you through. You are in Dnipro by morning.", "They turn you around. You are back in Donetsk with less money and the same flat.");
  }

  if (id === "y2020") {
    if (choice === "clinic") return life.player.money < 1500 ? say(life, "The clinic wants 1,500. You don't have it.") : say(stats(life, { health: 10, money: -1500 }), "The clinic gives you what they have. You go home and you stay there.");
    if (choice === "cross") return say(stats(life, { happiness: -4 }), "The checkpoint is shut. A soldier tells you to go home. You do.");
    return say(stats(life, { health: 2, happiness: -3 }), "You stay in. The cough passes. The crossings do not open.");
  }

  if (id.startsWith("rumour-")) {
    if (choice === "hide") return say(stats(life, { happiness: -5, money: -1000 }), "You stay off the street. The job notices. Nobody comes to the door.");
    if (choice === "leave") return tryMove(life, "Dnipro", 4000, 0.5, "You leave before anyone reads a list out loud. Dnipro, by night.", "You don't get through. You come back and you keep your head down.");
    return say(stats(life, { happiness: -3 }), "You go to work. Nobody stops you. You do not find out if the list was real.");
  }

  if (id === "news-2015") {
    if (choice === "call") return say(stats(life, { happiness: -4, smarts: 1 }), "Someone answers. They are alive. They say the basement was full and then it was not, and they will not say more on the phone.");
    return say(life, "You go to work. In the evening you still look at the phone.");
  }

  if (id === "camp-2022" && who) {
    if (choice === "refuse") return say(stats(life, { happiness: -6 }), `You refuse. ${life.people.find((p) => p.id === who)?.first ?? "The child"} stays in the flat. The woman from the school writes your name down anyway.`);
    if (choice === "sign") return takeChild(life, who);
    return tryMove(life, "Dnipro", 3000, 0.48, `You get ${life.people.find((p) => p.id === who)?.first ?? "the child"} out. Dnipro. One bag.`, "You are turned back. The child is still with you. The woman from the school has not forgotten.");
  }

  if (id === "draft-2022") {
    if (choice === "hide") return say(stats(life, { happiness: -8, health: -4 }), "You sleep in other people's flats. They come to yours and find it empty. They will come back.");
    if (choice === "leave") return tryMove(life, "Dnipro", 5000, 0.42, "You get out before the second knock. The road to Dnipro takes a day and a night.", "They stop the bus. You are sent back and told to report.");
    const r = roll(life);
    if (r.n < 0.2) return die(r.life, "You reported. They sent you to the front they were building. You did not come back.");
    return say(stats(r.life, { health: -25, happiness: -30 }), "You report. They put you in a unit. You are not asked which war you think this is. You are alive at the end of the year. You are not the same.");
  }

  if (id === "city-2022") {
    if (choice === "hide") return say(stats(life, { happiness: -6 }), "You keep the flat shut. The year is sirens, rumours, and the shop opening when it feels like it.");
    if (choice === "leave") return tryMove(life, "Dnipro", 5000, 0.45, "You get out toward Dnipro.", "The road is closed. You are back by night.");
    return say(stats(life, { money: 2000, happiness: -4 }), "You open the shop. People buy bread and do not talk much.");
  }

  if (id === "mariupol-2022") {
    if (choice === "basement") {
      const r = roll(life);
      if (r.n < 0.16) return die(r.life, "The basement did not hold.");
      return arrive(stats(r.life, { health: -20, happiness: -25 }), "Dnipro", "You stay in the basement. Later a bus is allowed out. You reach Dnipro thinner than you left.");
    }
    const r = roll(stats(life, { money: -1000 }));
    if (r.n < 0.22) return die(r.life, "You did not get through the road out of Mariupol.");
    if (r.n < 0.5) return arrive(stats(r.life, { health: -18, happiness: -15 }), "Dnipro", "You get out on the evacuation road. You are hurt, and you are in Dnipro.");
    return arrive(r.life, "Dnipro", "The evacuation road holds. You are in Dnipro with what you could carry.");
  }

  if (id === "kharkiv-2022") {
    if (choice === "metro") return say(stats(life, { health: 4, happiness: -8 }), "You sleep in the metro. In the morning you still have a room to go back to.");
    if (choice === "lviv") return tryMove(life, "Lviv", 2500, 0.8, "The train west is standing room. You are in Lviv.", "There is no ticket. You go back to the room.");
    return say(stats(life, { happiness: -6, health: -6 }), "You stay. The windows rattle. The room is still a room.");
  }

  if (id === "kyiv-2022") {
    if (choice === "lviv") return tryMove(life, "Lviv", 2000, 0.85, "You are on the train to Lviv. People sit in the aisle.", "The train is full. You stay in Kyiv.");
    return say(stats(life, { happiness: -5 }), "You stay. The column does not enter the city. The year is sirens and work.");
  }

  if (id === "dnipro-2022") {
    if (choice === "floor") return say(stats(life, { happiness: 6, money: -2000 }), "A woman and her son sleep on your floor for eleven nights. Then her cousin finds a room. She leaves you a number.");
    if (choice === "lviv") return tryMove(life, "Lviv", 2000, 0.82, "You move to Lviv.", "You stay in Dnipro. The ticket did not exist.");
    return say(life, "You keep the door shut and you keep the job. People knock anyway. You do not always open it.");
  }

  if (id === "lviv-2022") {
    if (choice === "poland") return tryMove(life, "Poland", 6000, 0.7, "You cross into Poland. A hall, a cot, a stamp.", "The border is a queue you are not at the front of. You go back to Lviv.");
    return say(stats(life, { happiness: -2 }), "You find a corner and, later, work. Lviv is not Donetsk. That is the point and the loss.");
  }

  if (id === "poland-2022") {
    if (choice === "back") return arrive(life, "Lviv", "You go back as far as Lviv. You are not ready for further than that.");
    return say(stats(life, { happiness: 3 }), "You stay. You look for work. The language sits in your mouth like a stone for the first months.");
  }

  if (id === "russia-2022") {
    if (choice === "out") return tryMove(life, "Poland", 22000, 0.45, "You get out through a route that costs almost everything. Poland.", "The money goes. You are still in Russia.");
    return say(stats(life, { happiness: -6 }), "You stay. You watch what you say at work. The television in the shop says the war is a different war.");
  }

  if (id === "raid-2023" && who) {
    const kid = life.people.find((p) => p.id === who);
    if (choice === "hide") {
      const r = roll(life);
      if (r.n < 0.45) return say(stats(r.life, { happiness: -8 }), `They search the flat. They do not find ${kid?.first ?? "the child"}. They say they will come back.`);
      return takeChild(r.life, who);
    }
    if (choice === "leave") return tryMove(life, "Dnipro", 2000, 0.4, `You leave with ${kid?.first ?? "the child"} and almost nothing. You reach Dnipro.`, "You do not get out. You are back, and they are still in the city.");
    return takeChild(life, who);
  }

  if (id === "search-2023" && who) {
    const kid = life.people.find((p) => p.id === who);
    if (choice === "wait") return say(life, `You do not have the money. ${kid?.first ?? "Your child"} stays on the list.`);
    if (life.player.money < 12000) return say(life, "The lawyer's first number is 12,000. You do not have it.");
    let s = stats(life, { money: -12000 });
    const r = roll(s);
    s = r.life;
    if (r.n < 0.32) {
      s = patchPerson(s, who, (p) => ({ ...p, taken: false }));
      s = stats(s, { happiness: 25 });
      s = say(s, `${kid?.first ?? "Your child"} is brought back. ${subj(kid?.gender ?? "woman")} is thin and ${subj(kid?.gender ?? "woman")} does not want to talk about the school. You do not make ${obj(kid?.gender ?? "woman")}.`);
      return ribbon(s, `${kid?.first ?? "A child"} came back in ${s.year}`);
    }
    return say(s, `The money is spent. ${kid?.first ?? "Your child"} is not found this year. The lawyer says to try again when you can.`);
  }

  if (id === "stay-2023") {
    if (choice === "leave") return tryMove(life, "Dnipro", 6000, 0.4, "You get out. Dnipro.", "You are turned back.");
    return say(life, "You keep the job. The year is work, and the kind of quiet that is not peace.");
  }

  if (id.startsWith("school-") && who) {
    const kid = life.people.find((p) => p.id === who);
    if (choice === "home") return say(stats(life, { happiness: -4, smarts: 1 }), `You keep ${kid?.first ?? "the child"} home. You teach letters at the table. It is not a school.`);
    if (choice === "leave") return tryMove(life, "Dnipro", 4000, 0.55, `You leave because of the school. ${kid?.first ?? "The child"} starts again in Dnipro, in Ukrainian.`, "You do not get through. The school is still there in September.");
    return say(life, `${kid?.first ?? "The child"} goes to school. You pack the bag the night before.`);
  }

  if (id.startsWith("want-child") && who) {
    if (choice === "no") {
      const p = life.people.find((x) => x.id === who);
      return say(patchPerson(stats(life, { happiness: -2 }), who, (q) => ({ ...q, love: clamp(q.love - 6) })), `${p?.first ?? "They"} drops it. The subject is not gone.`);
    }
    return tryChild(life, who);
  }

  if (id.startsWith("propose-you") && who) {
    const p = life.people.find((x) => x.id === who);
    if (choice === "yes" && p) {
      let s = patchPerson(life, who, (q) => ({ ...q, relation: "spouse", love: clamp(q.love + 15), last: life.player.last }));
      s = ribbon(s, `Married ${p.first} in ${s.year}`);
      s = stats(s, { happiness: 12 });
      return say(s, `You marry ${p.first}. It is not a big room. It is the whole plan.`);
    }
    return say(patchPerson(life, who!, (q) => ({ ...q, love: clamp(q.love - 12) })), `${p?.first ?? "They"} nods, and is quieter after that.`);
  }

  if (id.startsWith("shell-")) {
    if (choice === "leave") return say(stats(life, { happiness: -2 }), "You pack a bag and you do not leave yet. The bag stays by the door, which is its own decision.");
    return say(stats(life, { happiness: -6, money: -500 }), "You tape the plastic over the window. The room is colder. You stay.");
  }

  if (id.startsWith("work-")) {
    if (choice === "quit") return say({ ...life, job: "none", jobYears: 0 }, "You quit. The money stops. The mornings are empty.");
    return say(stats(life, { happiness: -3 }), "You stay. The wage arrives eleven days late.");
  }

  if (id.startsWith("ill-")) {
    if (choice === "clinic") {
      if (life.player.money < 2000) return say(stats(life, { health: -8 }), "You cannot pay. You stay in bed. It takes longer.");
      return say(stats(life, { health: 8, money: -2000 }), "The clinic helps. You are back at work in a week.");
    }
    return say(stats(life, { health: -10, happiness: -4 }), "You wait it out. You lose the month.");
  }

  if (id === "date" && who) {
    const p = life.people.find((x) => x.id === who);
    if (!p) return life;
    if (choice === "pass") return say({ ...life, people: life.people.filter((x) => x.id !== who) }, `You let ${p.first} walk on. That is the end of it.`);
    const r = roll(life);
    const chance = 0.28 + life.player.looks / 250 + life.player.happiness / 400;
    if (r.n < chance) {
      let s = patchPerson(r.life, who, (q) => ({ ...q, relation: "dating", love: 48, closeness: 30 }));
      s = say(s, `${p.first} says yes. You see each other again on Thursday.`);
      return s;
    }
    return say({ ...r.life, people: r.life.people.filter((x) => x.id !== who) }, `${p.first} is polite and does not give you a number.`);
  }

  if (id === "come-with" && who) {
    const p = life.people.find((x) => x.id === who);
    if (!p) return life;
    if (choice === "alone") {
      return say(patchPerson(life, who, (q) => ({ ...q, relation: "ex", love: clamp(q.love - 20) })), `You go without ${p.first}. ${subj(p.gender)[0].toUpperCase()}${subj(p.gender).slice(1)} stays.`);
    }
    if (p.love >= 50) return say(life, `${p.first} comes with you.`);
    return say(patchPerson(life, who, (q) => ({ ...q, relation: "ex" })), `${p.first} will not leave. You go anyway.`);
  }

  if (id === "leave") return resolveLeave(life, choice);

  return say(life, "You decide, and the year goes on.");
}

function resolveLeave(life: Life, choice: string): Life {
  if (choice === "back") return life;
  if (choice === "dnipro") return tryMove(life, "Dnipro", life.year === 2014 ? 800 : 4000, life.year === 2014 ? 0.84 : 0.55, "The train, or what is left of one, gets you to Dnipro.", "You do not get through.");
  if (choice === "kyiv") return tryMove(life, "Kyiv", 1800, 0.7, "You reach Kyiv.", "You do not get the ticket.");
  if (choice === "rostov" || choice === "russia") return tryMove(life, "Russia", 2500, 0.78, "You cross into Russia. The queue is long and the questions are short.", "You are turned back.");
  if (choice === "lviv") return tryMove(life, "Lviv", 3000, life.place === "Donetsk" ? 0.35 : 0.8, "You reach Lviv.", "You do not get that far.");
  if (choice === "poland") return tryMove(life, "Poland", life.place === "Russia" ? 22000 : 8000, life.place === "Lviv" || life.year >= 2022 ? 0.68 : 0.3, "You cross into Poland.", "You do not get across.");
  if (choice === "west") return tryMove(life, "Dnipro", life.documents ? 2000 : 7000, life.documents ? 0.6 : 0.34, "The checkpoint lets you through. Dnipro.", "The checkpoint sends you back.");
  if (choice === "return") return arrive(life, "Donetsk", "You go back to Donetsk. The room is not your old room. The city is the same authorities.");
  return life;
}

export function leaveCard(life: Life): Card {
  const fam = spouse(life) || livingChildren(life).length ? " Anyone who lives with you is coming, if you get through." : "";
  if (life.place === "Donetsk" && life.year <= 2014) {
    return makeCard("leave", "Leave", `It is still 2014. Trains west are running, badly.${fam}`, [
      { id: "dnipro", label: `Train to Dnipro (${moneyText(life, 800)})` },
      { id: "kyiv", label: `Train toward Kyiv (${moneyText(life, 1800)})` },
      { id: "rostov", label: `Bus toward Russia (${moneyText(life, 2500)})` },
      { id: "back", label: "Not now" },
    ]);
  }
  if (life.place === "Donetsk") {
    return makeCard("leave", "Leave", `Getting out of occupied Donetsk means a checkpoint, a bribe, or the road east.${fam}`, [
      { id: "west", label: life.documents ? "Checkpoint west, with your passport" : "Checkpoint west, without clean papers" },
      { id: "russia", label: `Toward Russia (${moneyText(life, 2500)})` },
      { id: "back", label: "Stay" },
    ]);
  }
  if (life.place === "Russia") {
    return makeCard("leave", "Leave Russia", `A route out costs more than a wage.${fam}`, [
      { id: "poland", label: `Try for Poland (${moneyText(life, 22000)})` },
      { id: "back", label: "Stay" },
    ]);
  }
  if (life.place === "Poland") {
    return makeCard("leave", "Move", "You can go back toward Ukraine, as far as Lviv.", [
      { id: "lviv", label: "Go to Lviv" },
      { id: "back", label: "Stay in Poland" },
    ]);
  }
  const choices: Choice[] = [];
  if (life.place !== "Lviv") choices.push({ id: "lviv", label: `Go to Lviv (${moneyText(life, 3000)})` });
  if (life.place !== "Kyiv") choices.push({ id: "kyiv", label: `Go to Kyiv (${moneyText(life, 1800)})` });
  if (life.place !== "Dnipro") choices.push({ id: "dnipro", label: `Go to Dnipro (${moneyText(life, 2000)})` });
  if (life.year >= 2022 || life.place === "Lviv") choices.push({ id: "poland", label: `Try Poland (${moneyText(life, 8000)})` });
  choices.push({ id: "return", label: "Go back to Donetsk" });
  choices.push({ id: "back", label: "Stay here" });
  return makeCard("leave", `Leave ${life.place}`, `You are in ${life.place}.${fam}`, choices);
}

function tryChild(life: Life, otherId: string): Life {
  const other = life.people.find((p) => p.id === otherId);
  if (!other) return life;
  const bothMen = life.player.gender === "man" && other.gender === "man";
  if (bothMen) {
    if (life.player.money < 8000) return say(life, "The adoption needs 8,000 before anyone will open a file. You don't have it.");
    let s = stats(life, { money: -8000 });
    const r = roll(s);
    s = r.life;
    if (r.n < 0.72) return startBaby(s, otherId, "adopted");
    return say(s, "The file comes back refused. The money does not come back.");
  }
  const r = roll(life);
  if (r.n < 0.55) return startBaby(r.life, otherId, "born");
  return say(stats(r.life, { happiness: -4 }), "Not this year. You stop counting days.");
}

export function choose(life: Life, choiceId: string): Life {
  if (life.dead || !life.pending || life.pending.kind !== "choice") return life;
  const card = life.pending;
  let s: Life = { ...life, pending: null };
  s = resolve(s, card.id, choiceId, card.who);
  if (s.dead) return s;
  if (card.id === "leave" && choiceId !== "back" && s.place !== life.place) {
    const d = dating(s);
    if (d) {
      s = enqueue(s, makeCard("come-with", d.first, `You are going to ${s.place}. ${d.first} is not your spouse. Ask ${obj(d.gender)} to come, or go alone.`, [
        { id: "ask", label: `Ask ${d.first} to come` },
        { id: "alone", label: "Go alone" },
      ], undefined, d.id));
    }
  }
  return showNext(s);
}

export function nameChild(life: Life, raw: string): Life {
  if (!life.pending || life.pending.kind !== "name") return life;
  const name = raw.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > 24) return life;
  const prompt = life.pending;
  const other = life.people.find((p) => p.id === prompt.otherId);
  const { life: rolled, person } = makePerson(life, "child", 0, prompt.gender);
  const child: Person = {
    ...person,
    first: name,
    last: life.player.last,
    relation: "child",
    love: 80,
    closeness: 80,
    age: 0,
    job: "child",
    met: life.year,
  };
  let s: Life = { ...rolled, pending: null, people: [...rolled.people, child] };
  s = stats(s, { happiness: 14 });
  s = ribbon(s, prompt.how === "adopted" ? `Adopted ${name} in ${s.year}` : `${name} born in ${s.year}`);
  const withWhom = other ? ` with ${other.first}` : "";
  s = say(s, prompt.how === "adopted" ? `${name} is yours${withWhom}.` : `${name} is born${withWhom}.`);
  return showNext(s);
}

export function ageUp(life: Life): Life {
  if (life.dead || life.pending) return life;
  let s: Life = {
    ...life,
    year: life.year + 1,
    jobYears: life.job === "none" ? 0 : life.jobYears + 1,
    actionsLeft: 3,
    player: { ...life.player, age: life.player.age + 1 },
    people: life.people.map((p) => (p.alive ? { ...p, age: p.age + 1 } : p)),
  };
  const pay = salaryOf(s);
  const rent = rentOf(s);
  s = stats(s, { money: pay - rent });
  const bits = [`You turn ${s.player.age}.`];
  if (s.job === "student") bits.push("The university pays a stipend and charges a fee.");
  else if (pay > 0) bits.push(`${jobName(s.job)} pays you ${moneyText(s, pay)}.`);
  else bits.push("You have no wage this year.");
  if (rent > 0) bits.push(`Rent is ${moneyText(s, rent)}.`);
  if (s.home === "owned") bits.push("The flat is yours. There is no rent.");
  if (s.player.money < 0 && s.home !== "none") {
    bits.push("You cannot cover it. You lose the place.");
    s = { ...s, home: "none" };
    s = stats(s, { happiness: -12, health: -6 });
  }
  if (s.home === "none") {
    bits.push("You are sleeping where you can.");
    s = stats(s, { happiness: -6, health: -4 });
  }
  if (life.year === 2014) {
    bits.push(
      life.place === "Donetsk"
        ? "On 26 May the airport is a battle. On 17 July a Malaysian airliner is shot down over the region. 298 people die, 80 of them children. In September a ceasefire is signed in Minsk. The shelling does not stop."
        : "In July a Malaysian airliner is shot down over Donetsk region. 298 people die, 80 of them children. You are not there. You hear the number anyway.",
    );
  }
  const flavored = flavor(s);
  s = { ...s, seed: roll(s).life.seed };
  bits.push(flavored);
  s = say(s, bits.join(" "));

  if (s.job === "student" && s.jobYears >= 4) {
    s = { ...s, job: "none", jobYears: 0, university: true };
    s = stats(s, { smarts: 8, happiness: 6 });
    s = ribbon(s, `Finished university in ${s.year}`);
    s = say(s, life.place === "Donetsk" && s.year >= 2015 ? "You finish the degree. It is not a Ukrainian diploma. It is still four years of work." : "You finish the degree.");
  }

  if (s.player.age > 58) s = stats(s, { health: -Math.floor((s.player.age - 58) / 4) });
  if (s.job === "mine") s = stats(s, { health: -4, money: 0 });
  const sp = spouse(s);
  if (sp) s = stats(patchPerson(s, sp.id, (p) => ({ ...p, closeness: clamp(p.closeness + 2) })), { happiness: sp.love > 50 ? 3 : -4 });
  else s = stats(s, { happiness: -1 });

  s.people.filter((p) => p.alive && p.relation === "spouse" && p.age > 76).forEach((p) => {
    const r = roll(s);
    s = r.life;
    if (r.n < (p.age - 74) / 40) {
      s = patchPerson(s, p.id, (q) => ({ ...q, alive: false }));
      s = stats(s, { happiness: -28 });
      s = say(s, `${p.first} dies this year. ${subj(p.gender)[0].toUpperCase()}${subj(p.gender).slice(1)} was ${p.age}.`);
    }
  });

  if (s.player.age > 90) return die(s, `You die at ${s.player.age}.`);
  if (s.dead) return s;

  const hist = historical(s);
  const school = schoolCard(s);
  const extra = !hist && !school ? lifeEvent(s) : null;
  for (const c of [hist, school, extra]) {
    if (c && !s.seen.includes(c.id)) {
      s = { ...s, queue: [...s.queue, c], seen: [...s.seen, c.id] };
    }
  }
  return showNext(s);
}

export function act(life: Life, id: string): Life {
  if (life.dead || life.pending) return life;
  if (life.actionsLeft <= 0) return say(life, "You have done what you can do this year. The rest of it has to be lived by aging.");
  let s: Life = { ...life, actionsLeft: life.actionsLeft - 1 };
  if (id === "study") return say(stats(s, { smarts: 4, happiness: -2 }), "You study. The page is slow. Some of it stays.");
  if (id === "walk") return say(stats(s, { health: 4, happiness: 3 }), s.place === "Donetsk" && s.year >= 2014 ? "You walk the long way, away from the building with the men outside it." : "You walk for an hour. It helps.");
  if (id === "rest") return say(stats(s, { happiness: 5, health: 1 }), "You stay in. You eat what you have. You sleep.");
  if (id === "clinic") {
    if (s.player.money < 1500) return say(s, `The clinic wants ${moneyText(s, 1500)}. You don't have it.`);
    return say(stats(s, { health: 12, money: -1500 }), "The clinic sees you. You leave with more of your health than you walked in with.");
  }
  if (id === "go-out") {
    s = stats(s, { happiness: 5, money: -400 });
    const r = roll(s);
    s = r.life;
    if (r.n < 0.4 && s.people.filter((p) => p.alive).length < 8) {
      const made = makePerson(s, "friend", 18 + Math.floor(r.n * 20));
      s = { ...made.life, people: [...made.life.people, made.person] };
      return say(s, `You go out. You meet ${made.person.first} ${made.person.last}, ${made.person.age}. You talk long enough to call it knowing each other.`);
    }
    return say(s, "You go out. You spend a little money. You come home.");
  }
  if (id === "date") {
    if (spouse(s)) return say({ ...life, actionsLeft: life.actionsLeft }, "You are married. You go home.");
    if (dating(s)) return say({ ...life, actionsLeft: life.actionsLeft }, `You are already seeing ${dating(s)!.first}.`);
    const g: Gender = s.player.interest === "women" ? "woman" : s.player.interest === "men" ? "man" : roll(s).n < 0.5 ? "woman" : "man";
    const rolled = s.player.interest === "both" ? roll(s).life : s;
    const made = makePerson(rolled, "friend", Math.max(18, s.player.age + Math.floor(Math.random() * 7) - 3), g);
    const person = { ...made.person, relation: "friend" as Relation, love: 20 };
    s = { ...made.life, people: [...made.life.people, person], actionsLeft: life.actionsLeft - 1 };
    const work = person.job === "home" ? "at home" : `at a ${person.job}`;
    return enqueue(
      s,
      makeCard(
        "date",
        person.first,
        `You meet ${person.first} ${person.last}, ${person.age}, ${work}. ${subj(person.gender)[0].toUpperCase()}${subj(person.gender).slice(1)} asks what you do in ${s.place}.`,
        [
          { id: "ask", label: `Ask to see ${obj(person.gender)} again` },
          { id: "pass", label: "Let it go" },
        ],
        undefined,
        person.id,
      ),
    );
  }
  if (id === "market") {
    if (s.place !== "Donetsk" && s.place !== "Russia") return say(stats(s, { money: 1500 }), "You sell a few things you do not need. It is not much.");
    const r = roll(s);
    s = r.life;
    if (r.n < 0.18) {
      s = stats(s, { health: -12, happiness: -10, money: -6000 }, "A beating on the market road went too far.");
      if (s.dead) return s;
      return say(s, "The wrong man sees what you are selling. You lose the goods, you lose money, and you come home hurt.");
    }
    if (r.n < 0.45) return say(s, "You stand there for three hours. You sell nothing you can keep.");
    const gain = 6000 + Math.floor(r.n * 14000);
    return say(stats(s, { money: gain, happiness: -2 }), `You sell what people cannot get in the shop. You come home with ${moneyText(s, gain)}.`);
  }
  if (id === "leave") {
    return enqueue({ ...life, actionsLeft: life.actionsLeft - 1 }, leaveCard(life));
  }
  return s;
}

export function applyJob(life: Life, id: JobId): Life {
  if (life.dead || life.pending) return life;
  if (id === life.job) return life;
  const job = JOBS.find((j) => j.id === id);
  if (!job) return life;
  if (id === "student") {
    if (life.university) return say(life, "You already finished.");
    if (life.player.age > 32) return say(life, "The university will not take you at this age.");
    if (life.place === "Mariupol" && life.year >= 2022) return say(life, "There is no university to go to in Mariupol this year.");
  }
  if (life.player.smarts < job.smarts) return say(life, `${job.name} turns you down. They want more schooling than you have.`);
  if (id === "mine" && life.player.health < 40) return say(life, "The mine says you would not last a shift.");
  if (id === "driver" && !life.car) return say(life, "They want a driver who already has a car.");
  let s: Life = { ...life, job: id, jobYears: 0 };
  s = say(s, `You are hired. ${job.name}. About ${moneyText(s, Math.abs(salaryOf(s)))} a year${id === "student" ? ", after the fee" : ""}.`);
  if (id === "student" && s.place === "Donetsk" && s.year >= 2015) s = say(s, "The university answers to the occupation. The diploma will not be a Ukrainian one.");
  return s;
}

export function quitJob(life: Life): Life {
  if (life.job === "none" || life.dead || life.pending) return life;
  return say({ ...life, job: "none", jobYears: 0 }, "You quit.");
}

export function interact(life: Life, id: string, action: string): Life {
  if (life.dead || life.pending) return life;
  const p = life.people.find((x) => x.id === id);
  if (!p || !p.alive) return life;
  if (p.taken && action !== "search") return say(life, `${p.first} is not here.`);

  if (action === "time") {
    if (life.actionsLeft <= 0) return say(life, "You have no time left this year.");
    let s = { ...life, actionsLeft: life.actionsLeft - 1 };
    s = patchPerson(s, id, (q) => ({ ...q, love: clamp(q.love + (q.relation === "child" ? 4 : 8)), closeness: clamp(q.closeness + 8) }));
    s = stats(s, { happiness: 4 });
    return say(s, p.relation === "child" ? `You spend the day with ${p.first}.` : `You spend time with ${p.first}. ${subj(p.gender)[0].toUpperCase()}${subj(p.gender).slice(1)} is glad you came.`);
  }
  if (action === "gift") {
    if (life.player.money < 2000) return say(life, `A gift worth giving is about ${moneyText(life, 2000)}. You don't have it.`);
    let s = stats(life, { money: -2000 });
    s = patchPerson(s, id, (q) => ({ ...q, love: clamp(q.love + 14) }));
    return say(s, `You give ${p.first} a gift. It lands.`);
  }
  if (action === "ask") {
    if (!interested(life, p.gender)) return say(life, "That is not who you are looking for.");
    if (spouse(life)) return say(life, "You are married.");
    if (p.relation === "child" || p.relation === "spouse") return life;
    const r = roll(life);
    const chance = p.love / 140 + life.player.looks / 300;
    if (r.n < chance) {
      let s = patchPerson(r.life, id, (q) => ({ ...q, relation: "dating", love: Math.max(q.love, 45) }));
      const prev = dating(s);
      if (prev && prev.id !== id) s = patchPerson(s, prev.id, (q) => ({ ...q, relation: "ex" }));
      return say(s, `${p.first} says yes.`);
    }
    return say(patchPerson(r.life, id, (q) => ({ ...q, love: clamp(q.love - 8) })), `${p.first} says no.`);
  }
  if (action === "propose") {
    if (p.relation !== "dating") return life;
    if (p.love < 60 || p.closeness < 35) return say(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 6) })), `${p.first} says it is too soon. ${subj(p.gender)[0].toUpperCase()}${subj(p.gender).slice(1)} means it.`);
    const r = roll(life);
    const chance = p.love / 130 + life.player.looks / 400 + (life.home === "owned" ? 0.05 : 0);
    if (r.n < chance) {
      let s = patchPerson(r.life, id, (q) => ({ ...q, relation: "spouse", love: clamp(q.love + 10) }));
      s = stats(s, { happiness: 12 });
      s = ribbon(s, `Married ${p.first} in ${s.year}`);
      return say(s, `${p.first} says yes. You marry this year.`);
    }
    return say(patchPerson(r.life, id, (q) => ({ ...q, love: clamp(q.love - 10) })), `${p.first} says not yet.`);
  }
  if (action === "baby") {
    if (p.relation !== "spouse") return life;
    if (livingChildren(life).length >= 4) return say(life, "Four children is as many as this flat will hold.");
    return tryChild(life, id);
  }
  if (action === "argue") {
    let s = patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 12), closeness: clamp(q.closeness - 6) }));
    s = stats(s, { happiness: -6 });
    if (p.relation === "spouse" && p.love < 30) {
      s = patchPerson(s, id, (q) => ({ ...q, relation: "ex" }));
      return say(s, `${p.first} leaves. The marriage is over.`);
    }
    return say(s, `You argue with ${p.first}. It does not fix anything.`);
  }
  if (action === "split") {
    const nextRel: Relation = p.relation === "spouse" || p.relation === "dating" ? "ex" : "friend";
    let s = patchPerson(life, id, (q) => ({ ...q, relation: p.relation === "friend" ? q.relation : "ex", love: 10 }));
    if (p.relation === "friend") s = { ...s, people: s.people.filter((x) => x.id !== id) };
    s = stats(s, { happiness: -8 });
    return say(s, p.relation === "spouse" ? `You and ${p.first} separate.` : `You and ${p.first} stop this.`);
  }
  if (action === "search") {
    if (!p.taken) return life;
    if (!ukraine(life.place) && life.place !== "Poland") return say(life, `From ${life.place} you cannot start a case. You would need to be on the Ukrainian side of the line, or in a country that will take the paperwork.`);
    if (life.player.money < 12000) return say(life, `A lawyer wants ${moneyText(life, 12000)} before she will open the file.`);
    let s = stats(life, { money: -12000 });
    const r = roll(s);
    s = r.life;
    if (r.n < 0.3) {
      s = patchPerson(s, id, (q) => ({ ...q, taken: false }));
      s = stats(s, { happiness: 22 });
      s = ribbon(s, `${p.first} came back in ${s.year}`);
      return say(s, `${p.first} comes back. ${subj(p.gender)[0].toUpperCase()}${subj(p.gender).slice(1)} is ${p.age}. You do not ask every question on the first night.`);
    }
    return say(s, `The money is spent. ${p.first} is not found. You can try again.`);
  }
  return life;
}

export function buy(life: Life, what: "car" | "flat" | "room" | "sell-car" | "sell-flat"): Life {
  if (life.dead || life.pending) return life;
  if (what === "car") {
    if (life.car) return say(life, "You already have a car.");
    if (life.player.money < 42000) return say(life, `A used car is ${moneyText(life, 42000)}. You don't have it.`);
    return say(stats({ ...life, car: true }, { money: -42000, happiness: 4 }), "You buy a used car. It starts on the second try.");
  }
  if (what === "flat") {
    if (life.home === "owned") return say(life, "You already own the flat.");
    if (life.player.money < 160000) return say(life, `A small flat is ${moneyText(life, 160000)}. You don't have it.`);
    return say(stats({ ...life, home: "owned" }, { money: -160000, happiness: 10 }), "You buy a small flat. The key is ordinary and you hold it too long.");
  }
  if (what === "room") {
    if (life.home === "room" || life.home === "owned") return say(life, "You already have a place.");
    if (life.player.money < 3000) return say(life, `A room wants ${moneyText(life, 3000)} before you can have the key.`);
    return say(stats({ ...life, home: "room" }, { money: -3000, happiness: 6 }), "You rent a room. A bed, a window, a lock.");
  }
  if (what === "sell-car") {
    if (!life.car) return life;
    return say(stats({ ...life, car: false }, { money: 18000 }), `You sell the car for ${moneyText(life, 18000)}.`);
  }
  if (what === "sell-flat") {
    if (life.home !== "owned") return life;
    const price = life.place === "Donetsk" && life.year >= 2015 ? 70000 : 130000;
    return say(stats({ ...life, home: "room" }, { money: price, happiness: -4 }), `You sell the flat for ${moneyText(life, price)} and go back to renting a room.`);
  }
  return life;
}

export function obituary(life: Life): string {
  const sp = life.people.find((p) => p.relation === "spouse" && p.alive);
  const kids = life.people.filter((p) => p.relation === "child");
  const lines = [
    `${fullName(life.player)} died in ${life.year}, in ${life.place}, at ${life.player.age}.`,
    life.deathReason,
    sp ? `${sp.first} survives ${life.player.gender === "woman" ? "her" : "him"}.` : "No spouse.",
    kids.length
      ? "Children: " + kids.map((k) => `${k.first}${k.taken ? ", taken" : ""}${!k.alive ? ", dead" : ""}`).join("; ") + "."
      : "No children.",
    life.ribbon.join(". ") + ".",
  ];
  return lines.filter(Boolean).join(" ");
}

export const NUMBERS_NOTE = `Civilian deaths follow the UN human-rights mission's yearly totals for the Donbas from 2014 through 2021: 2,084 in 2014, including all 298 people killed on MH17 on 17 July, then 954 in 2015, then the smaller yearly totals through 2021. Those years sum to 3,404. From 2022 the figure switches to the UN's countrywide civilian toll for the full-scale invasion, 8,428 recorded for 2022, added on top.

The children counter stays hidden until 2022. That is when the Ukrainian register of deported and forcibly transferred children begins. The number shown for 2022 is 13,800, inside the range officials cited as the register grew. It is not a complete list. The 80 children who died on MH17 are inside the 2014 death toll. They are not moved into the later register.

A year in this game is a life, not an archive. The events are dated to real months. The people you meet are invented.`;
