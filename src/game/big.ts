import type { Card, ClassMate, Crew, Gender, League, Life, PaperId, PaperState, Person, SchoolClass, UniClass, YearLine } from "./life";

const FW = ["Olena", "Iryna", "Natalia", "Anna", "Maria", "Kateryna", "Yulia", "Sofia", "Daria", "Alina", "Tetiana", "Oksana"];
const FM = ["Oleksandr", "Dmytro", "Andrii", "Ivan", "Maksym", "Serhii", "Mykola", "Pavlo", "Bohdan", "Artem", "Viktor", "Taras"];
const LAST = ["Koval", "Shevchenko", "Melnyk", "Bondarenko", "Boyko", "Tkachenko", "Kravchenko", "Oliinyk", "Shevchuk", "Polishchuk", "Savchenko", "Rudenko"];

function roll(seed: number) {
  const next = (Math.imul(seed >>> 0, 1664525) + 1013904223) >>> 0;
  return { seed: next, n: next / 4294967296 };
}
function pick<T>(seed: number, list: T[]) {
  const r = roll(seed);
  return { seed: r.seed, item: list[Math.floor(r.n * list.length) % list.length] };
}
function cash(life: Life, n: number) {
  const sym = life.place === "Germany" ? "€" : life.place === "England" ? "£" : life.place === "Poland" ? "zł" : life.place === "Czechia" ? "Kč" : life.place === "Russia" || (life.place === "Donetsk" && life.year >= 2015) ? "₽" : "₴";
  return `${Math.round(n).toLocaleString("en-GB")} ${sym}`;
}
function card(id: string, en: string, uk: string, bodyEn: string, bodyUk: string, choices: { id: string; en: string; uk: string }[], who?: string): Card {
  return { kind: "choice", id, title: { en, uk }, body: { en: bodyEn, uk: bodyUk }, choices, who };
}
function mate(seed: number, gender: Gender): { seed: number; mate: ClassMate } {
  const firsts = gender === "woman" ? FW : FM;
  const a = pick(seed, firsts);
  const b = pick(a.seed, LAST);
  const c = roll(b.seed);
  return {
    seed: c.seed,
    mate: { id: `mate-${b.seed.toString(36)}`, first: a.item, last: b.item, gender, mark: 5 + Math.floor(c.n * 6), friend: c.n > 0.62, left: false },
  };
}

export const PAPERS: { id: PaperId; en: string; uk: string }[] = [
  { id: "passport", en: "Ukrainian passport", uk: "Український паспорт" },
  { id: "propiska", en: "Propiska", uk: "Прописка" },
  { id: "birth", en: "Birth certificate", uk: "Свідоцтво про народження" },
  { id: "diploma", en: "Diploma", uk: "Диплом" },
  { id: "military", en: "Military booklet", uk: "Військовий квиток" },
  { id: "medical", en: "Medical card", uk: "Медична картка" },
];

export function paperWord(state: PaperState, lang: "en" | "uk") {
  const map: Record<PaperState, [string, string]> = {
    held: ["in the folder", "у теці"],
    hidden: ["hidden", "сховано"],
    seized: ["seized", "вилучено"],
    lost: ["lost", "загублено"],
    refused: ["refused", "відмовлено"],
  };
  return lang === "uk" ? map[state][1] : map[state][0];
}

export function ensureFolder(life: Life): Life {
  const age = life.player.age;
  const papers = life.papers ?? (life.documents ? "ua" : "none");
  const folder: Partial<Record<PaperId, PaperState>> = { ...(life.folder ?? {}) };
  const fill = (id: PaperId, state: PaperState) => { if (!folder[id]) folder[id] = state; };
  if (age < 14) fill("passport", "refused");
  else if (papers === "ru" && !life.documents) fill("passport", "seized");
  else if (papers === "none" || !life.documents) fill("passport", "lost");
  else fill("passport", papers === "both" ? "hidden" : "held");
  fill("propiska", "held");
  fill("birth", "held");
  if (life.university || age >= 17) fill("diploma", life.uniCounts === false ? "refused" : "held");
  else fill("diploma", "refused");
  if (life.player.gender === "man" && age >= 18) fill("military", "held");
  else fill("military", "refused");
  fill("medical", "held");
  return { ...life, folder, furniture: life.furniture !== false, debt: life.debt ?? 0 };
}

export function paperState(life: Life, id: PaperId): PaperState {
  return ensureFolder(life).folder?.[id] ?? "lost";
}
export function holding(life: Life, id: PaperId) {
  return paperState(life, id) === "held";
}

export function setPaper(life: Life, id: PaperId, state: PaperState): Life {
  const base = ensureFolder(life);
  return { ...base, folder: { ...base.folder, [id]: state } };
}

export function replaceFee(life: Life, id: PaperId) {
  const cost = life.player.money > 0 ? 800 : 1200;
  return id === "passport" ? Math.max(2500, cost * 2) : id === "diploma" ? Math.max(1800, cost) : 900;
}

export function paperToggle(life: Life, id: PaperId, mode: "hide" | "show" | "replace"): { life: Life; en: string; uk: string } {
  let s = ensureFolder(life);
  const name = PAPERS.find((p) => p.id === id);
  const en = name?.en ?? id;
  const uk = name?.uk ?? id;
  const state = paperState(s, id);
  if (mode === "hide") {
    if (state !== "held") return { life: s, en: `You cannot hide the ${en.toLowerCase()}. It is ${paperWord(state, "en")}.`, uk: `${uk} не сховати. Стан: ${paperWord(state, "uk")}.` };
    return { life: setPaper(s, id, "hidden"), en: `You hide the ${en.toLowerCase()}. A checkpoint will not see it unless you take it out.`, uk: `Ви ховаєте: ${uk.toLowerCase()}. На блокпості його не побачать, поки не дістанете.` };
  }
  if (mode === "show") {
    if (state === "hidden") return { life: setPaper(s, id, "held"), en: `You put the ${en.toLowerCase()} back in the folder.`, uk: `Ви кладете назад у теку: ${uk.toLowerCase()}.` };
    return { life: s, en: `The ${en.toLowerCase()} is ${paperWord(state, "en")}.`, uk: `${uk}: ${paperWord(state, "uk")}.` };
  }
  if (state === "held" || state === "hidden") return { life: s, en: `You already have the ${en.toLowerCase()}.`, uk: `${uk} у вас уже є.` };
  const fee = replaceFee(s, id);
  if (s.player.money < fee) return { life: s, en: `Replacing the ${en.toLowerCase()} costs ${cash(s, fee)}. You don't have it.`, uk: `Відновити «${uk}» коштує ${cash(s, fee)}. У вас цього немає.` };
  s = { ...s, player: { ...s.player, money: s.player.money - fee } };
  const r = roll(s.seed);
  s = { ...s, seed: r.seed };
  const occupied = s.place === "Donetsk" && s.year >= 2015;
  if (r.n < (occupied ? 0.55 : 0.28)) {
    s = setPaper(s, id, "refused");
    return { life: s, en: `The office refuses the ${en.toLowerCase()}. The fee stays. You leave without it.`, uk: `В установі відмовляють: ${uk}. Збір лишається. Ви виходите без нього.` };
  }
  s = setPaper(s, id, "held");
  if (id === "passport") s = { ...s, documents: true, papers: s.papers === "ru" ? "both" : "ua" };
  return { life: s, en: `The ${en.toLowerCase()} is back in the folder.`, uk: `${uk} знову в теці.` };
}

function classOf(life: Life, n: number): { seed: number; mates: ClassMate[] } {
  let seed = life.seed;
  const mates: ClassMate[] = [];
  for (let i = 0; i < n; i++) {
    const g: Gender = roll(seed).n < 0.5 ? "woman" : "man";
    seed = roll(seed).seed;
    const made = mate(seed, g);
    seed = made.seed;
    mates.push(made.mate);
  }
  return { seed, mates };
}

export function makeSchool(life: Life): Life {
  if (life.schoolClass || life.player.age < 6 || life.player.age >= 18) return life;
  const made = classOf(life, 5);
  const teacher = pick(made.seed, [...FW, ...FM]);
  const last = pick(teacher.seed, LAST);
  const lang: "uk" | "ru" = life.place === "Donetsk" && life.year >= 2015 ? "ru" : "uk";
  const schoolClass: SchoolClass = { teacher: `${teacher.item} ${last.item}`, lang, mark: 7, failed: 0, mates: made.mates };
  return { ...life, seed: last.seed, schoolClass };
}

export function makeUni(life: Life): Life {
  const made = classOf(life, 4);
  const recognized = !(life.place === "Donetsk" && life.year >= 2015);
  const uniClass: UniClass = { dorm: false, recognized, mark: 70, mates: made.mates };
  return { ...life, seed: made.seed, uniClass, uniCounts: recognized };
}

export function makeCrew(life: Life): Life {
  const a = pick(life.seed, FM);
  const al = pick(a.seed, LAST);
  const b = pick(al.seed, FW);
  const bl = pick(b.seed, LAST);
  const c = pick(bl.seed, FM);
  const cl = pick(c.seed, LAST);
  const crew: Crew = { boss: `${a.item} ${al.item}`, a: `${b.item} ${bl.item}`, b: `${c.item} ${cl.item}`, rank: 0 };
  return { ...life, seed: cl.seed, crew };
}

function stampGrudge(p: Person, tag: string): Person {
  const grudge = p.grudge ?? [];
  if (grudge.includes(tag)) return p;
  return { ...p, grudge: [...grudge, tag], love: Math.max(0, p.love - 8) };
}

export function rememberPapers(life: Life): Life {
  return {
    ...life,
    people: life.people.map((p) => {
      if (!p.alive || p.taken) return p;
      if (p.relation !== "friend" && p.relation !== "sibling" && p.relation !== "parent") return p;
      const there = p.place ?? life.place;
      if (there === "Russia") return p;
      return stampGrudge(p, "papers");
    }),
  };
}

export function rememberLeft(life: Life, cityId: string): Life {
  return {
    ...life,
    people: life.people.map((p) => {
      if (!p.alive) return p;
      const moved = p.city === cityId;
      if (moved) return p;
      if (p.relation === "ex") return p;
      return stampGrudge(p, "left");
    }),
  };
}

export function rememberProtest(life: Life): Life {
  return {
    ...life,
    people: life.people.map((p) => (p.alive && p.relation === "friend" ? stampGrudge(p, "protest") : p)),
  };
}

function warLine(life: Life): [string, string] {
  const y = life.year;
  if (life.place === "Donetsk" && y <= 2014) return ["Armed men hold buildings in Donetsk. The airport is not settled.", "Озброєні люди тримають будівлі в Донецьку. Аеропорт не вирішено."];
  if (life.place === "Donetsk" && y === 2015) return ["Debaltseve falls. The line gets quieter and does not become a border.", "Дебальцеве падає. На лінії тихіше, і це не стає кордоном."];
  if (life.place === "Donetsk" && y < 2022) return ["The city is held. Curfew, the ruble, and a school that changed language.", "Місто тримають. Комендантська година, рубль, і школа, яка змінила мову."];
  if (y === 2022) return ["The full invasion. Sirens, and the counts that were already high go higher.", "Повне вторгнення. Сирени, і лічба, яка вже була високою, іде вище."];
  if (y > 2022) return ["The war is not a season. It is the year you are standing in.", "Війна — не сезон. Це рік, у якому ви стоїте."];
  return ["The year turns. The war is still the condition, not the weather.", "Рік змінюється. Війна досі є умовою, не погодою."];
}

export function monthTick(life: Life): { life: Life; cards: Card[] } {
  let s = ensureFolder(life);
  const cards: Card[] = [];
  if ((s.debt ?? 0) > 0) {
    const interest = Math.max(1, Math.round((s.debt ?? 0) * 0.015));
    s = { ...s, debt: (s.debt ?? 0) + interest, player: { ...s.player, money: Math.max(-25000, s.player.money - interest) } };
  }
  if (!s.converted && s.place === "Donetsk" && s.year >= 2015 && s.player.money > 0) {
    const kept = Math.round(s.player.money * 0.55);
    s = { ...s, converted: true, player: { ...s.player, money: kept } };
    cards.push(card(`convert-${s.year}`, "The wage changes hands", "Зарплата змінює руки",
      `The money you were holding is changed into rubles at their rate. You keep ${cash(s, kept)}. The rest is the rate.`,
      `Гроші, які ви тримали, міняють на рублі за їхнім курсом. Ви лишаєте ${cash(s, kept)}. Решта — це курс.`,
      [{ id: "ok", en: "Take what is left", uk: "Взяти те, що лишилось" }]));
  }
  if (s.player.age >= 6 && s.player.age < 18 && !s.schoolClass) s = makeSchool(s);
  if (s.schoolClass && s.place === "Donetsk" && s.year >= 2015 && s.schoolClass.lang !== "ru" && s.month === 9) {
    const teacher = s.schoolClass.teacher;
    s = { ...s, schoolClass: { ...s.schoolClass, lang: "ru" } };
    cards.push(card(`langschool-${s.year}`, "The lesson changes", "Урок змінюється",
      `${teacher} teaches in Russian from this month. The book is a different book. The children are the same children.`,
      `${teacher} з цього місяця веде урок російською. Книжка інша. Діти ті самі.`,
      [{ id: "sit", en: "Sit through it", uk: "Відсидіти" }, { id: "quiet", en: "Keep your old notebook", uk: "Лишити старий зошит" }]));
  }
  if (s.job === "school" && s.month === 6 && s.schoolClass) {
    cards.push(card(`exam-${s.year}`, "The year exam", "Річна контрольна",
      `Your mark is ${s.schoolClass.mark} out of 12. ${s.schoolClass.teacher} puts the paper on the desk. A year under 4 means you repeat.`,
      `Ваша оцінка ${s.schoolClass.mark} з 12. ${s.schoolClass.teacher} кладе аркуш на парту. Рік нижче 4 — це залишитись на другий рік.`,
      [{ id: "honest", en: "Write it yourself", uk: "Писати самому" }, { id: "copy", en: "Copy", uk: "Списати" }, { id: "blank", en: "Hand it in blank", uk: "Здати порожню" }]));
  }
  if (s.job === "student" && s.month === 1 && s.uniClass) {
    cards.push(card(`uniexam-${s.year}`, "University exam", "Сесія",
      `The course is marked at ${s.uniClass.mark}%. ${s.uniClass.recognized ? "This diploma will count if you finish." : "This diploma is from the occupation. It may not count once you leave."} ${s.uniClass.dorm ? "You are in the dorm." : "You study from home."}`,
      `Оцінка курсу ${s.uniClass.mark}%. ${s.uniClass.recognized ? "Якщо закінчите, диплом рахуватиметься." : "Диплом з окупації. За виїздом його можуть не зарахувати."} ${s.uniClass.dorm ? "Ви в гуртожитку." : "Ви вчитесь з дому."}`,
      [{ id: "sit", en: "Sit the exam", uk: "Скласти" }, { id: "skip", en: "Skip it", uk: "Пропустити" }]));
  }
  if (s.crew && s.job !== "none" && s.job !== "school" && s.job !== "child" && s.job !== "student" && s.jobMonths > 0 && s.jobMonths % 8 === 0) {
    cards.push(card(`shift-${s.year}-${s.month}`, s.crew.boss, s.crew.boss,
      `Rank ${s.crew.rank + 1}. ${s.crew.a} and ${s.crew.b} work the same shift. A raise is once a year, and most asks are refused.`,
      `Розряд ${s.crew.rank + 1}. ${s.crew.a} і ${s.crew.b} на тій самій зміні. Підвищення — раз на рік, і більшість прохань відхиляють.`,
      [{ id: "ask", en: "Ask for the raise", uk: "Просити підвищення" }, { id: "head", en: "Keep your head down", uk: "Не висовуватись" }]));
  }
  const kids = s.people.filter((p) => p.alive && !p.taken && p.relation === "child");
  for (const kid of kids) {
    if (kid.birthMonth === s.month && kid.age >= 1) {
      const report = kid.age >= 6 && kid.age < 18 ? ` School report: ${kid.report ?? 7} out of 12.` : "";
      const reportUk = kid.age >= 6 && kid.age < 18 ? ` Табель: ${kid.report ?? 7} з 12.` : "";
      cards.push(card(`bday-${kid.id}-${s.year}`, `${kid.first} is ${kid.age}`, `${kid.first}: ${kid.age}`,
        `${kid.first} has a birthday.${report} ${kid.age >= 10 ? "They can ask to stay, or to go west with a relative." : "They are still small."}`,
        `У ${kid.first} день народження.${reportUk} ${kid.age >= 10 ? "Можна лишитись або поїхати на захід із родичем." : "Ще малі."}`,
        kid.age >= 10
          ? [{ id: "stay", en: "They stay with you", uk: "Лишаються з вами" }, { id: "west", en: "Send them west with a relative", uk: "Відправити на захід із родичем" }]
          : [{ id: "stay", en: "Mark the day", uk: "Позначити день" }],
        kid.id));
    }
    if ((kid.health ?? 70) < 42 && !kid.kidIll) {
      cards.push(card(`kidill-${kid.id}-${s.year}`, `${kid.first} is ill`, `${kid.first} хворіє`,
        `${kid.first} is ill. It is not a metaphor. You can take them to the clinic, buy medicine, or wait.`,
        `${kid.first} хворіє. Це не метафора. Можна в поліклініку, купити ліки або чекати.`,
        [{ id: "clinic", en: "Take them to the clinic", uk: "Повести в поліклініку" }, { id: "medicine", en: "Buy medicine", uk: "Купити ліки" }, { id: "wait", en: "Wait", uk: "Чекати" }],
        kid.id));
    }
  }
  if (s.place === "Donetsk" && s.year >= 2022 && kids.some((k) => k.age < 18) && s.month === 3) {
    const kid = kids.find((k) => k.age < 18);
    if (kid) cards.push(card(`deport-${s.year}`, "A list of children", "Список дітей",
      `Someone is collecting names of children. ${kid.first} is the age they write down. This is the deportation card, not a rumour in the corner.`,
      `Хтось збирає імена дітей. ${kid.first} того віку, який записують. Це картка про депортацію, не чутка в кутку.`,
      [{ id: "hide", en: "Hide them", uk: "Сховати" }, { id: "west", en: "Send them west with a relative", uk: "Відправити на захід із родичем" }, { id: "refuse", en: "Refuse the list", uk: "Відмовитись від списку" }],
      kid.id));
  }
  if (s.place === "Donetsk" && s.year >= 2015 && s.month % 5 === 0) {
    const r = roll(s.seed);
    s = { ...s, seed: r.seed };
    if (r.n < 0.22) {
      const held = PAPERS.map((p) => p.id).filter((id) => paperState(s, id) === "held");
      const take = held[0];
      if (take) {
        s = setPaper(s, take, "seized");
        if (take === "passport") s = { ...s, documents: false };
        const label = PAPERS.find((p) => p.id === take);
        cards.push(card(`seize-${s.year}-${s.month}`, "A search", "Обшук",
          `They take the ${label?.en.toLowerCase()}. It is seized, not lost in a drawer.`,
          `Забирають: ${label?.uk}. Вилучено, не загублено в шухляді.`,
          [{ id: "ok", en: "Say nothing", uk: "Нічого не казати" }]));
      }
    }
  }
  if (s.schoolClass && s.month === 11) {
    const room = s.schoolClass;
    const friend = room.mates.find((m) => m.friend && !m.left);
    if (friend) {
      const r = roll(s.seed);
      s = { ...s, seed: r.seed };
      if (r.n < 0.45) {
        s = { ...s, schoolClass: { ...room, mates: room.mates.map((m) => m.id === friend.id ? { ...m, left: true } : m) } };
        cards.push(card(`mate-${friend.id}-${s.year}`, friend.first, friend.first,
          `${friend.first} ${friend.last} leaves the class. A friend. The desk stays empty.`,
          `${friend.first} ${friend.last} йде з класу. Друг. Парта лишається порожня.`,
          [{ id: "ok", en: "Keep the seat", uk: "Лишити місце" }]));
      }
    }
  }
  if (s.schoolClass && s.month === 10 && s.player.age < 18) {
    cards.push(card(`fight-${s.year}`, "A fight", "Бійка",
      `${s.schoolClass.teacher}'s class. Someone starts it in the corridor. You can join, or walk away.`,
      `Клас ${s.schoolClass.teacher}. У коридорі хтось починає. Можна влізти або пройти.`,
      [{ id: "join", en: "Join it", uk: "Влізти" }, { id: "walk", en: "Walk away", uk: "Пройти" }]));
  }
  const closes = ["mine", "doctor", "nurse", "orderly", "pharmacist", "uaf", "occforce", "tdf", "volunteer", "milmedic", "factory"].includes(s.job);
  if (s.crew && closes && s.month === 8) {
    const r = roll(s.seed);
    s = { ...s, seed: r.seed };
    if (r.n < 0.18) {
      const where = s.job;
      s = { ...s, job: "none", sideJob: "none", crew: null, jobMonths: 0, jobYears: 0 };
      cards.push(card(`close-${s.year}`, "The place closes", "Місце закривається",
        `The ${where} closes. The job ends. It is not about whether you were good at it.`,
        `Місце закривається: ${where}. Робота закінчується. Не через те, чи ви були добрі.`,
        [{ id: "ok", en: "Look for other work", uk: "Шукати іншу роботу" }]));
    }
  }
  if (s.crew && s.place === "Donetsk" && s.year >= 2015 && (s.languages ?? []).includes("ukr") && s.month === 2) {
    const boss = s.crew.boss;
    const r = roll(s.seed);
    s = { ...s, seed: r.seed };
    if (r.n < 0.22) {
      cards.push(card(`langfire-${s.year}`, boss, boss,
        `${boss} heard Ukrainian on the shift. They can fire you for the language you use.`,
        `${boss} почув українську на зміні. Можуть звільнити за мову, якою ви говорите.`,
        [{ id: "stay", en: "Say it was nothing", uk: "Сказати, що нічого" }, { id: "quit", en: "Leave before they fire you", uk: "Піти, поки не звільнили" }]));
    }
  }
  const coldFriend = s.people.find((p) => p.alive && p.relation === "friend" && p.love < 16);
  if (coldFriend && s.month % 4 === 2) {
    cards.push(card(`friendbreak-${coldFriend.id}-${s.year}`, coldFriend.first, coldFriend.first,
      `${coldFriend.first} has had enough. A friendship ends if you let it. Love ${coldFriend.love}%.`,
      `${coldFriend.first} уже досить. Дружба скінчиться, якщо лишити. Любов ${coldFriend.love}%.`,
      [{ id: "sorry", en: "Apologise", uk: "Попросити пробачення" }, { id: "let", en: "Let it end", uk: "Нехай скінчиться" }],
      coldFriend.id));
  }
  const dear = s.people.find((p) => p.alive && (p.relation === "spouse" || p.relation === "engaged" || p.relation === "dating"));
  if (dear && dear.seenAt == null) {
    s = { ...s, people: s.people.map((p) => p.id === dear.id ? { ...p, seenAt: s.year * 12 + s.month } : p) };
  }
  if (dear?.seenAt && s.year * 12 + s.month - dear.seenAt >= 4 && dear.love < 40) {
    cards.push(card(`cold-${dear.id}-${s.year}-${s.month}`, dear.first, dear.first,
      `You have not spent time with ${dear.first}. The relationship is cold. Love ${dear.love}%. Ignore it and it can end.`,
      `Ви не проводили час із ${dear.first}. Стосунки холодні. Любов ${dear.love}%. Якщо й далі так — може скінчитись.`,
      [{ id: "go", en: "Spend the day", uk: "Провести день" }, { id: "let", en: "Let it cool", uk: "Нехай холоне" }],
      dear.id));
  }
  if (s.league && s.month === 5) {
    const L = s.league;
    const place = L.pts >= 18 ? 1 : L.pts >= 12 ? 2 : L.pts >= 7 ? 3 : 4 + (L.played % 4);
    cards.push(card(`league-${s.year}`, "The season", "Сезон",
      `${L.club}: played ${L.played}, won ${L.won}, drew ${L.draw}, ${L.pts} points. You finish ${place}${place === 1 ? "st" : place === 2 ? "nd" : place === 3 ? "rd" : "th"}. Form ${L.form}%.`,
      `${L.club}: ігор ${L.played}, перемог ${L.won}, нічиїх ${L.draw}, очок ${L.pts}. Місце ${place}. Форма ${L.form}%.`,
      [{ id: "ok", en: place <= 3 ? "Take the prize" : "Next season", uk: place <= 3 ? "Взяти приз" : "Наступний сезон" }]));
  }
  if (s.month === 1) s = noteYear(s);
  return { life: s, cards };
}

export function noteYear(life: Life): Life {
  const [warEn, warUk] = warLine(life);
  const personal = life.job === "school" && life.schoolClass
    ? `School mark ${life.schoolClass.mark}/12.`
    : life.crew ? `Work rank ${life.crew.rank + 1}, ${life.crew.boss}.` : `You are ${life.player.age}, in ${life.place}.`;
  const personalUk = life.job === "school" && life.schoolClass
    ? `Шкільна оцінка ${life.schoolClass.mark}/12.`
    : life.crew ? `Розряд ${life.crew.rank + 1}, ${life.crew.boss}.` : `Вам ${life.player.age}, місто ${life.place}.`;
  const line: YearLine = { year: life.year, en: personal, uk: personalUk, warEn, warUk };
  const years = [...(life.years ?? []).filter((y) => y.year !== life.year), line];
  return { ...life, years };
}

export function resolveMonthCard(life: Life, id: string, choice: string, who?: string): Life | null {
  if (id.startsWith("exam-") && life.schoolClass) {
    let mark = life.schoolClass.mark;
    let smarts = 0;
    let happy = 0;
    if (choice === "copy") { mark += 1; happy = -2; }
    else if (choice === "blank") { mark -= 3; happy = -3; smarts = -1; }
    else { mark += 1; smarts = 1; }
    mark = Math.max(1, Math.min(12, mark));
    let s: Life = { ...life, schoolClass: { ...life.schoolClass, mark }, player: { ...life.player, smarts: Math.max(0, Math.min(100, life.player.smarts + smarts)), happiness: Math.max(0, Math.min(100, life.player.happiness + happy)) } };
    if (mark < 4) {
      s = { ...s, schoolClass: { ...s.schoolClass!, failed: s.schoolClass!.failed + 1 } };
      return { ...s, log: life.log };
    }
    return s;
  }
  if (id.startsWith("uniexam-") && life.uniClass) {
    const mark = Math.max(20, Math.min(100, life.uniClass.mark + (choice === "skip" ? -18 : 6)));
    const counts = life.uniClass.recognized && mark >= 50;
    return { ...life, uniClass: { ...life.uniClass, mark }, uniCounts: counts ? life.uniCounts : false };
  }
  if (id.startsWith("shift-") && life.crew) {
    if (choice !== "ask") return life;
    const asked = life.crew.asked === life.year;
    if (asked || life.crew.rank >= 4) return { ...life, crew: { ...life.crew, asked: life.year } };
    const r = roll(life.seed);
    const chance = Math.max(0.06, 0.18 - life.crew.rank * 0.035);
    if (r.n < chance) {
      return { ...life, seed: r.seed, crew: { ...life.crew, rank: life.crew.rank + 1, asked: life.year }, player: { ...life.player, happiness: Math.min(100, life.player.happiness + 2) } };
    }
    return { ...life, seed: r.seed, crew: { ...life.crew, asked: life.year } };
  }
  if ((id.startsWith("bday-") || id.startsWith("deport-")) && who && choice === "west") {
    return {
      ...life,
      people: life.people.map((p) => p.id === who ? { ...p, taken: true, place: "Lviv", city: "Lviv", grudge: [...(p.grudge ?? []), "left"] } : p),
      player: { ...life.player, happiness: Math.max(0, life.player.happiness - 10) },
    };
  }
  if (id.startsWith("kidill-") && who) {
    const heal = choice === "wait" ? 0 : 12;
    const cost = choice === "clinic" ? 1500 : choice === "medicine" ? 800 : 0;
    if (life.player.money < cost) return life;
    return {
      ...life,
      player: { ...life.player, money: life.player.money - cost },
      people: life.people.map((p) => p.id === who ? { ...p, health: Math.min(100, (p.health ?? 50) + heal), kidIll: choice === "wait" ? "flu" : null } : p),
    };
  }
  if (id.startsWith("cold-") && who && choice === "go") {
    return { ...life, people: life.people.map((p) => p.id === who ? { ...p, love: Math.min(100, p.love + 8), seenAt: life.year * 12 + life.month } : p) };
  }
  if (id.startsWith("league-") && life.league && choice === "ok") {
    const prize = life.league.pts >= 12 ? Math.round(4000 + life.league.pts * 200) : 0;
    return { ...life, player: { ...life.player, money: life.player.money + prize, happiness: Math.min(100, life.player.happiness + 3) }, league: { ...life.league, pts: 0, played: 0, won: 0, draw: 0, season: life.year, form: Math.max(40, life.league.form - 5) } };
  }
  if (id === "dorm-pick" && life.uniClass) {
    return { ...life, uniClass: { ...life.uniClass, dorm: choice === "dorm" } };
  }
  if (id.startsWith("fight-")) {
    if (choice === "join") return { ...life, player: { ...life.player, health: Math.max(0, life.player.health - 6), happiness: Math.max(0, life.player.happiness - 2) } };
    return life;
  }
  if (id.startsWith("langfire-")) {
    if (choice === "quit") return { ...life, job: "none", crew: null, jobMonths: 0, jobYears: 0 };
    const r = roll(life.seed);
    if (r.n < 0.45) return { ...life, seed: r.seed, job: "none", crew: null, jobMonths: 0, jobYears: 0, flagged: true };
    return { ...life, seed: r.seed };
  }
  if (id.startsWith("friendbreak-") && who) {
    if (choice === "let") return { ...life, people: life.people.map((p) => p.id === who ? { ...p, relation: "ex", love: 8, closeness: 0 } : p) };
    return { ...life, people: life.people.map((p) => p.id === who ? { ...p, love: Math.min(100, p.love + 12) } : p) };
  }
  if (id.startsWith("deport-") && choice === "hide") {
    return { ...life, player: { ...life.player, happiness: Math.max(0, life.player.happiness - 2) } };
  }
  if (id.startsWith("deport-") && choice === "refuse") {
    return { ...life, flagged: true, player: { ...life.player, happiness: Math.max(0, life.player.happiness - 6) } };
  }
  if (id.startsWith("langschool-") || id.startsWith("convert-") || id.startsWith("seize-") || id.startsWith("exam-") || id.startsWith("bday-") || id.startsWith("deport-") || id.startsWith("close-") || id.startsWith("mate-")) return life;
  return null;
}

export function budget(life: Life) {
  const wage = life.job === "none" || life.job === "school" || life.job === "child" ? 0 : 1;
  return { wageMark: wage };
}

export function foodBill(life: Life) {
  const base = life.place === "Germany" ? 420 : life.place === "England" ? 380 : life.place === "Poland" ? 900 : life.place === "Czechia" ? 7000 : life.place === "Russia" || (life.place === "Donetsk" && life.year >= 2015) ? 14000 : 2800;
  const kids = life.people.filter((p) => p.alive && !p.taken && p.relation === "child" && (p.city || life.city) === (life.city || p.city)).length;
  return Math.round(base * (1 + kids * 0.35));
}
export function schoolBill(life: Life) {
  const kids = life.people.filter((p) => p.alive && !p.taken && p.relation === "child" && p.age >= 6 && p.age < 18).length;
  return kids * Math.round(foodBill(life) * 0.25);
}
export function medicineBill(life: Life) {
  const you = life.ill ? Math.round(foodBill(life) * 0.4) : 0;
  const kid = life.people.some((p) => p.relation === "child" && p.alive && p.kidIll) ? Math.round(foodBill(life) * 0.3) : 0;
  return you + kid;
}

export function payBills(life: Life): { life: Life; en: string; uk: string } {
  const food = foodBill(life);
  const school = schoolBill(life);
  const med = medicineBill(life);
  const total = food + school + med;
  if (life.player.money < total) {
    return { life: { ...life, player: { ...life.player, health: Math.max(0, life.player.health - 4), happiness: Math.max(0, life.player.happiness - 3) } }, en: `The household needs ${cash(life, total)}. You cannot cover it. Health moves.`, uk: `Господарству треба ${cash(life, total)}. Покрити не можете. Здоров'я зрушується.` };
  }
  return { life: { ...life, player: { ...life.player, money: life.player.money - total, health: Math.min(100, life.player.health + 2) } }, en: `You pay food ${cash(life, food)}, school ${cash(life, school)}, medicine ${cash(life, med)}.`, uk: `Ви платите за їжу ${cash(life, food)}, школу ${cash(life, school)}, ліки ${cash(life, med)}.` };
}

export function sellFurniture(life: Life): { life: Life; en: string; uk: string } {
  if (life.furniture === false) return { life, en: "The room is already bare.", uk: "Кімната вже порожня." };
  const got = Math.max(1200, Math.round(foodBill(life) * 3));
  return { life: { ...life, furniture: false, player: { ...life.player, money: life.player.money + got, happiness: Math.max(0, life.player.happiness - 4) } }, en: `You sell the furniture for ${cash(life, got)}. You sleep on what is left.`, uk: `Ви продаєте меблі за ${cash(life, got)}. Спите на тому, що лишилось.` };
}

export function takeLoan(life: Life): { life: Life; en: string; uk: string } {
  const principal = Math.max(5000, foodBill(life) * 6);
  const owed = Math.round(principal * 1.35);
  return { life: { ...life, debt: (life.debt ?? 0) + owed, player: { ...life.player, money: life.player.money + principal, happiness: Math.max(0, life.player.happiness - 2) } }, en: `You take ${cash(life, principal)}. You owe ${cash(life, owed)}. It grows by 1.5% every month until you pay it down.`, uk: `Ви берете ${cash(life, principal)}. Борг ${cash(life, owed)}. Щомісяця росте на 1,5%, поки не віддасте.` };
}

export function payDebt(life: Life, part: number): { life: Life; en: string; uk: string } {
  const owe = life.debt ?? 0;
  if (owe <= 0) return { life, en: "You are not in that kind of debt.", uk: "Такого боргу немає." };
  const pay = Math.min(owe, Math.max(0, life.player.money), part);
  if (pay <= 0) return { life, en: "You have nothing to put toward the debt.", uk: "На борг нічого покласти." };
  return { life: { ...life, debt: owe - pay, player: { ...life.player, money: life.player.money - pay } }, en: `You pay ${cash(life, pay)} of the debt. ${cash(life, owe - pay)} is still owed.`, uk: `Ви віддаєте ${cash(life, pay)}. Лишається ${cash(life, owe - pay)}.` };
}

export function parcel(life: Life): { life: Life; en: string; uk: string } {
  if (life.parcelYear === life.year) return { life, en: "You already took a parcel this year.", uk: "Посилку цього року ви вже брали." };
  if (life.place !== "Donetsk" && life.year < 2022) return { life, en: "There is no parcel with your name on it.", uk: "Посилки з вашим ім'ям немає." };
  return { life: { ...life, parcelYear: life.year, player: { ...life.player, health: Math.min(100, life.player.health + 6), happiness: Math.min(100, life.player.happiness + 2) } }, en: "The parcel is food, soap, and medicine. It is not cash.", uk: "У посилці їжа, мило і ліки. Це не гроші." };
}

export function playLeague(life: Life, won: boolean, draw: boolean): Life {
  const club = life.clubs[0] ?? "football";
  const league: League = life.league ?? { club, form: 55, pts: 0, played: 0, won: 0, draw: 0, season: life.year };
  const form = Math.max(15, Math.min(99, league.form + (won ? 6 : draw ? 1 : -4)));
  return { ...life, league: { ...league, club, form, played: league.played + 1, won: league.won + (won ? 1 : 0), draw: league.draw + (draw ? 1 : 0), pts: league.pts + (won ? 3 : draw ? 1 : 0) } };
}

export function trainLeague(life: Life): Life {
  if (!life.league) return life;
  return { ...life, league: { ...life.league, form: Math.min(99, life.league.form + 4) } };
}

export const SURGERY: { id: string; share: number; looks: number; en: string; uk: string }[] = [
  { id: "nose", share: 6, looks: 7, en: "Nose", uk: "Ніс" },
  { id: "lips", share: 5, looks: 6, en: "Lips", uk: "Губи" },
  { id: "eyes", share: 8, looks: 8, en: "Eyelids", uk: "Повіки" },
  { id: "jaw", share: 10, looks: 9, en: "Jaw", uk: "Щелепа" },
  { id: "face", share: 16, looks: 16, en: "The whole face", uk: "Усе обличчя" },
];
