import { childrenDelta, civilianDeaths, deathDelta, detained, detainedDelta } from "./casualty";
import { cardById, forcedMorning, morningCard, PHASE_FACT, routeAvailability, shopHint } from "./content";
import { addDays, ageOn, isWinter, longDate, phaseOf, unit } from "./dates";
import { ENDINGS } from "./endings";
import { HOUSE, type Bag, type Card, type Effect, type GameState, type Special } from "./types";

const SAVE = "volochaivska66-v2";

function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n));
}

export function fresh(): GameState {
  const base: GameState = {
    v: 1,
    mode: "title",
    date: "2014-04-06",
    hour: 7.4,
    player: { hunger: 28, thirst: 24, fatigue: 18, hygiene: 22, health: 100 },
    child: { hunger: 30, thirst: 22, fatigue: 10, hygiene: 20, health: 100, fear: 18, ill: false },
    supplies: { water: 9, food: 7, milk: 1, medicine: 1, soap: 2, uah: 3800, rub: 0, phone: 76, gasCan: 1 },
    bag: { docs: false, photos: false, water: 0, food: 0, medicine: false, soap: false },
    flags: {
      power: true,
      tap: true,
      gas: true,
      heat: true,
      passport: true,
      birthCert: true,
      russianPassport: false,
      toldTruth: false,
      drawing: "none",
      candle: false,
      cracked: false,
      searchTomorrow: false,
      inRussianList: false,
      warmKitchen: false,
      soldTv: false,
      job: "none",
      enrolled: false,
      curriculum: 0,
    },
    filth: 18,
    marked: 0,
    card: null,
    banner: null,
    quietNote: null,
    log: [],
    days: 0,
    endingId: null,
    route: null,
    sound: true,
    heardRadio: false,
  };
  return base;
}

export function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE);
    if (!raw) return null;
    const s = JSON.parse(raw) as GameState;
    if (s.v !== 1) return null;
    return s;
  } catch {
    return null;
  }
}

export function saveState(s: GameState) {
  try {
    localStorage.setItem(SAVE, JSON.stringify(s));
  } catch {
    /* ignore quota */
  }
}

export function clearSave() {
  localStorage.removeItem(SAVE);
}

function pushLog(s: GameState, text?: string) {
  if (!text) return;
  s.log.push({ date: s.date, text });
  if (s.log.length > 220) s.log.splice(0, s.log.length - 220);
}

function applyUtilities(s: GameState) {
  const p = phaseOf(s.date);
  const powerP = p === "hot" || p === "winter" || p === "invasion" ? 0.34 : p === "held" ? 0.16 : 0.07;
  const tapP = p === "hot" || p === "winter" ? 0.28 : p === "invasion" ? 0.25 : 0.05;
  const gasP = p === "winter" ? 0.22 : p === "hot" || p === "invasion" ? 0.14 : 0.04;
  const heatOff = isWinter(s.date) && unit(s.date + "heat") < (p === "winter" || p === "invasion" ? 0.42 : 0.16);
  s.flags.power = unit(s.date + "power") > powerP;
  s.flags.tap = unit(s.date + "tap") > tapP;
  s.flags.gas = unit(s.date + "gas") > gasP;
  s.flags.heat = !heatOff;
  s.flags.candle = false;
  s.flags.warmKitchen = false;
}

function killIfNeeded(s: GameState): GameState | null {
  if (s.player.health <= 0) return toEnding(s, "death-you");
  if (s.child.health <= 0) return toEnding(s, "death-child");
  if (s.date > "2022-12-31") return toEnding(s, "stayed");
  return null;
}

export function toEnding(s: GameState, id: string): GameState {
  let bodyExtra = "";
  if ((id === "escaped-west" || id === "escaped-east" || id === "stayed") && s.flags.curriculum >= 24) {
    bodyExtra =
      "\n\nSofia spent years in the occupation school. You undid what you could in the kitchen. You did not undo all of it. That is also in the bag, whatever else you carried.";
  }
  if (id === "escaped-east" && s.flags.inRussianList) {
    bodyExtra += "\n\nThey photographed her birth certificate. You still have the paper. They have a copy, and a list.";
  }
  const ending = ENDINGS[id] ?? ENDINGS["death-you"];
  return {
    ...s,
    mode: "ending",
    endingId: id,
    card: {
      id: "ending",
      kicker: `${longDate(s.date)} · ${HOUSE.flat}`,
      title: ending.title,
      body: ending.body + bodyExtra,
      choices: [],
    },
    route: null,
    banner: null,
  };
}

function applyEffect(s: GameState, e: Effect | undefined, depth = 0): GameState {
  if (!e) return s;
  let n = structuredClone(s);
  if ((e.hours ?? 0) > 0) {
    if (n.hour + (e.hours ?? 0) >= 23.5 && !e.ending) {
      n.banner = "It is too late to start that. Get her into a bed.";
      return n;
    }
    passHours(n, e.hours ?? 0);
  }
  const p = n.player;
  p.hunger = clamp(p.hunger + (e.dHunger ?? 0), 0, 100);
  p.thirst = clamp(p.thirst + (e.dThirst ?? 0), 0, 100);
  p.fatigue = clamp(p.fatigue + (e.dFatigue ?? 0), 0, 100);
  p.hygiene = clamp(p.hygiene + (e.dHygiene ?? 0), 0, 100);
  p.health = clamp(p.health + (e.dHealth ?? 0), 0, 100);
  const c = n.child;
  c.hunger = clamp(c.hunger + (e.dChildHunger ?? 0), 0, 100);
  c.thirst = clamp(c.thirst + (e.dChildThirst ?? 0), 0, 100);
  c.fear = clamp(c.fear + (e.dChildFear ?? 0), 0, 100);
  c.hygiene = clamp(c.hygiene + (e.dChildHygiene ?? 0), 0, 100);
  c.health = clamp(c.health + (e.dChildHealth ?? 0), 0, 100);
  if (e.ill !== undefined) c.ill = e.ill;
  const sup = n.supplies;
  sup.water = clamp(sup.water + (e.dWater ?? 0), 0, 80);
  sup.food = clamp(sup.food + (e.dFood ?? 0), 0, 80);
  sup.milk = clamp(sup.milk + (e.dMilk ?? 0), 0, 10);
  sup.medicine = clamp(sup.medicine + (e.dMedicine ?? 0), 0, 12);
  sup.soap = clamp(sup.soap + (e.dSoap ?? 0), 0, 12);
  sup.uah = clamp(sup.uah + (e.dUah ?? 0), 0, 500000);
  sup.rub = clamp(sup.rub + (e.dRub ?? 0), 0, 500000);
  sup.phone = clamp(sup.phone + (e.dPhone ?? 0), 0, 100);
  sup.gasCan = clamp(sup.gasCan + (e.dGasCan ?? 0), 0, 8);
  n.marked = clamp(n.marked + (e.dMarked ?? 0), 0, 100);
  n.filth = clamp(n.filth + (e.dFilth ?? 0), 0, 100);
  if (e.set) n.flags = { ...n.flags, ...e.set };
  if (e.bag) n.bag = { ...n.bag, ...e.bag };
  if (e.route !== undefined) n.route = e.route;
  pushLog(n, e.log);
  if (e.banner) n.banner = e.banner;
  if (e.pFail && depth < 3) {
    const roll = unit(n.date + ":" + e.pFail.salt + ":" + n.hour.toFixed(1) + ":" + depth);
    const branch = roll < e.pFail.p ? e.pFail.fail : e.pFail.ok;
    if (branch) {
      n = applyEffect(n, branch, depth + 1);
      if (n.mode === "ending") return n;
      if (!branch.next && !e.next) n.card = null;
    } else if (!e.next) n.card = null;
  }
  if (killIfNeeded(n)) return killIfNeeded(n)!;
  if (e.ending) return toEnding(n, e.ending);
  if (n.mode === "ending") return n;
  if (e.next) {
    const next = cardById(e.next, n);
    n.card = next;
    if (!next) n.banner = "The road closes in front of you.";
  } else if (!e.pFail) n.card = null;
  return n;
}

function passHours(s: GameState, h: number) {
  s.hour += h;
  s.player.hunger = clamp(s.player.hunger + h * 1.4, 0, 100);
  s.player.thirst = clamp(s.player.thirst + h * 1.8, 0, 100);
  s.player.fatigue = clamp(s.player.fatigue + h * 3.1, 0, 100);
  s.child.hunger = clamp(s.child.hunger + h * 1.6, 0, 100);
  s.child.thirst = clamp(s.child.thirst + h * 1.5, 0, 100);
  s.child.fear = clamp(s.child.fear + h * 0.4, 0, 100);
  if (s.player.hunger > 92) s.player.health = clamp(s.player.health - h * 1.5, 0, 100);
  if (s.player.thirst > 94) s.player.health = clamp(s.player.health - h * 2, 0, 100);
  if (s.child.hunger > 90) s.child.health = clamp(s.child.health - h * 2, 0, 100);
  if (s.child.thirst > 92) s.child.health = clamp(s.child.health - h * 2.4, 0, 100);
}

function issueMorning(s: GameState): GameState {
  const dead = killIfNeeded(s);
  if (dead) return dead;
  const card = morningCard(s);
  const clearSearch = s.flags.searchTomorrow && card.id === "search";
  return {
    ...s,
    card,
    flags: clearSearch ? { ...s.flags, searchTomorrow: false } : s.flags,
  };
}

export function beginGame(sound: boolean): GameState {
  let s = fresh();
  s.mode = "play";
  s.sound = sound;
  s = applyMorningShell(s);
  s = issueMorning(s);
  return s;
}

function applyMorningShell(s: GameState): GameState {
  const n = structuredClone(s);
  applyUtilities(n);
  return n;
}

export function choose(s: GameState, id: string): GameState {
  if (s.mode !== "play" || !s.card) return s;
  const c = s.card.choices.find((x) => x.id === id);
  if (!c || c.disabled) return s;
  let n = applyEffect(s, c.effect);
  if (n.mode === "ending") return n;
  if (c.special === "sleep" || c.special === "quiet") n = { ...n, card: null };
  if (c.special) n = runSpecial(n, c.special, c.routeId);
  else if (s.card.id === "pack" && !c.effect?.clearCard) n = openPack({ ...n, card: null });
  return n;
}

function runSpecial(s: GameState, special: Special, routeId?: string): GameState {
  if (s.mode === "ending") return s;
  if (special === "shop") return doShop(s);
  if (special === "exchange") return doExchange(s);
  if (special === "sleep") return doSleep(s);
  if (special === "quiet") return doQuiet(s);
  if (special === "cook") return cook(s);
  if (special === "boil") return boil(s);
  if (special === "pack") return openPack(s);
  if (special === "route" && routeId) return startRoute(s, routeId);
  return s;
}

function doShop(s: GameState): GameState {
  const phase = phaseOf(s.date);
  const danger = phase === "hot" || phase === "winter" || phase === "invasion" ? 0.07 : phase === "held" ? 0.03 : 0.01;
  if (unit(s.date + "shellshop" + s.hour.toFixed(1)) < danger) {
    return toEnding(s, "death-shell");
  }
  let n = structuredClone(s);
  n.card = null;
  passHours(n, 2);
  const closed = (phase === "hot" || phase === "winter" || phase === "invasion") && unit(s.date + "shut" + s.hour.toFixed(1)) < 0.22;
  if (closed) {
    n.child.fear = clamp(n.child.fear + 6, 0, 100);
    n.banner = "The shop is shut. A woman on the corner says there was a hit two streets over. You still spent the hours. Sofia asks what you brought and you open empty hands.";
    pushLog(n, "The shop was shut.");
    return killIfNeeded(n) ?? n;
  }
  const rubEra = n.date >= "2015-04-01";
  const price = rubEra ? 380 : 160;
  const money = rubEra ? n.supplies.rub : n.supplies.uah;
  if (rubEra && money < 40 && n.supplies.uah >= 100) {
    n.banner = "They will not take hryvnia. A man at the end of the row will change it, and he can see that you need him. You come home with the money you left with.";
    pushLog(n, "The shop refused hryvnia.");
    return n;
  }
  if (money < 40) {
    n.banner = "The bread is there. You are a person without the money they take. You look at it long enough that Sofia looks away for you.";
    pushLog(n, "You could not pay.");
    return n;
  }
  const spend = Math.min(money, price);
  const frac = spend / price;
  const food = Math.max(1, Math.round(6 * frac));
  const water = Math.max(1, Math.round(8 * frac));
  if (rubEra) n.supplies.rub -= spend;
  else n.supplies.uah -= spend;
  n.supplies.food = clamp(n.supplies.food + food, 0, 80);
  n.supplies.water = clamp(n.supplies.water + water, 0, 80);
  if (frac > 0.8 && unit(s.date + "milk") > 0.4) n.supplies.milk = clamp(n.supplies.milk + 1, 0, 10);
  n.child.fear = clamp(n.child.fear + 4, 0, 100);
  n.banner = `You come back with food for ${food} meals and ${water} liters of water. ${shopHint(n)} The stairwell smells of someone else's soup.`;
  pushLog(n, "You shopped.");
  return killIfNeeded(n) ?? n;
}

function doExchange(s: GameState): GameState {
  let n = structuredClone(s);
  n.card = null;
  if (n.supplies.uah < 50) {
    n.banner = "You don't have hryvnia worth his time.";
    return n;
  }
  const give = n.supplies.uah;
  const got = Math.floor(give * 1.6);
  n.supplies.uah = 0;
  n.supplies.rub = clamp(n.supplies.rub + got, 0, 500000);
  passHours(n, 1);
  n.banner = `A man at the row gives you ${got} rubles for ${Math.floor(give)} hryvnia, after his cut. He calls it a favor. You call it the month you stopped being paid in the money of your own country.`;
  pushLog(n, "You changed hryvnia for rubles.");
  return n;
}

function cook(s: GameState): GameState {
  let n = structuredClone(s);
  if (n.supplies.food < 1) {
    n.card = null;
    n.banner = "There is nothing dry in the cupboard to put on a stove.";
    return n;
  }
  if (!n.flags.gas && n.supplies.gasCan < 1) {
    n.card = null;
    n.banner = "The burner clicks and does not catch. You have no canister.";
    return n;
  }
  if (n.hour + 1 >= 23.5) {
    n.banner = "It is too late to start a meal. Sleep, or eat bread if you still call what you have bread.";
    n.card = null;
    return n;
  }
  n.card = null;
  passHours(n, 1);
  n.supplies.food -= 1;
  n.supplies.water = clamp(n.supplies.water - 0.8, 0, 80);
  if (!n.flags.gas) n.supplies.gasCan -= 1;
  n.player.hunger = clamp(n.player.hunger - 48, 0, 100);
  n.child.hunger = clamp(n.child.hunger - 55, 0, 100);
  n.child.fear = clamp(n.child.fear - 4, 0, 100);
  n.flags.warmKitchen = true;
  n.banner = "Buckwheat, or whatever the jar actually is. You eat less than she does. The window fogs. For twenty minutes the flat is a country with one law.";
  pushLog(n, "You cooked.");
  return killIfNeeded(n) ?? n;
}

function boil(s: GameState): GameState {
  let n = structuredClone(s);
  n.card = null;
  if (!n.flags.tap) {
    n.banner = "The tap is dry. Boiling is a wish.";
    return n;
  }
  if (!n.flags.gas && n.supplies.gasCan < 1) {
    n.banner = "No gas. The water stays as unsafe as it arrived.";
    return n;
  }
  if (n.hour + 1 >= 23.5) {
    n.banner = "Too late to stand over a kettle.";
    return n;
  }
  passHours(n, 0.8);
  if (!n.flags.gas) n.supplies.gasCan -= 1;
  n.supplies.water = clamp(n.supplies.water + 4, 0, 80);
  n.banner = "You boil what the tap gives you and pour it into the bottles. They tick as they cool. Sofia wants to touch one. You say no, and mean the only useful no of the day.";
  pushLog(n, "You boiled water.");
  return n;
}

export function doSleep(s: GameState): GameState {
  if (s.card) return { ...s, banner: "Finish what is in front of you. Then sleep." };
  if (s.hour < 18 && s.player.fatigue < 88) {
    return { ...s, banner: "It is still a day. She will not sleep, and you would only lie there counting the ceiling." };
  }
  return wake(s, false);
}

function wake(s: GameState, quiet: boolean): GameState {
  let n = structuredClone(s);
  const cold = isWinter(n.date) && !n.flags.heat && !n.flags.warmKitchen;
  if (n.player.hunger > 78) n.player.health -= 8;
  if (n.player.thirst > 84) n.player.health -= 11;
  if (n.child.hunger > 74) n.child.health -= 10;
  if (n.child.thirst > 80) n.child.health -= 12;
  if (n.child.ill) n.child.health -= n.supplies.medicine > 0 ? 4 : 14;
  if (n.child.ill && n.supplies.medicine > 0) n.supplies.medicine -= 1;
  if (cold) {
    n.player.health -= 6;
    n.child.health -= 8;
  }
  if (n.filth > 85) n.child.health -= 3;
  n.player.health = clamp(n.player.health, 0, 100);
  n.child.health = clamp(n.child.health, 0, 100);
  if (!quiet) {
    const deadNow = killIfNeeded(n);
    if (deadNow) return deadNow;
  }
  n.player.hunger = clamp(n.player.hunger + (quiet ? 6 : 16), 0, 100);
  n.player.thirst = clamp(n.player.thirst + (quiet ? 8 : 18), 0, 100);
  n.player.fatigue = quiet ? 22 : 16;
  n.player.hygiene = clamp(n.player.hygiene + 6, 0, 100);
  n.child.hunger = clamp(n.child.hunger + (quiet ? 6 : 16), 0, 100);
  n.child.thirst = clamp(n.child.thirst + (quiet ? 7 : 15), 0, 100);
  n.child.hygiene = clamp(n.child.hygiene + 5, 0, 100);
  const fearDrift = phaseOf(n.date) === "occupation" || phaseOf(n.date) === "closed" ? -2 : 3;
  n.child.fear = clamp(n.child.fear + fearDrift, 0, 100);
  n.filth = clamp(n.filth + 7, 0, 100);
  if (n.flags.enrolled) n.flags.curriculum = clamp(n.flags.curriculum + (quiet ? 0.2 : 0.05), 0, 400);
  n.heardRadio = false;
  n.date = addDays(n.date, 1);
  n.hour = 7.2;
  n.days += 1;
  n.supplies.phone = clamp(n.supplies.phone - (quiet ? 2 : 6), 0, 100);
  if (n.flags.job !== "none") {
    const pay = n.flags.job === "school" ? 55 : 36;
    if (n.date >= "2015-04-01") n.supplies.rub += pay;
    else n.supplies.uah += pay;
  }
  applyUtilities(n);
  const dead = killIfNeeded(n);
  if (dead) return dead;
  return n;
}

function canSubsist(s: GameState): boolean {
  return s.supplies.food >= 1 && s.supplies.water >= 1 && s.player.health > 32 && s.child.health > 32;
}

function eatQuiet(s: GameState): boolean {
  if (s.supplies.food < 1 || s.supplies.water < 0.7) return false;
  s.supplies.food -= 0.5;
  s.supplies.water -= 0.7;
  s.player.hunger = 42;
  s.child.hunger = 36;
  s.player.thirst = 40;
  s.child.thirst = 34;
  return true;
}

export function doQuiet(s: GameState): GameState {
  if (s.card && s.card.id !== "sofa") {
    return { ...s, banner: "Not while something is already at the door." };
  }
  const phase = phaseOf(s.date);
  const cap = phase === "occupation" || phase === "closed" ? 28 : phase === "held" ? 10 : 6;
  const lines: string[] = [];
  let n = structuredClone(s);
  n.card = null;
  let stoppedFor: string | null = null;
  for (let i = 0; i < cap; i++) {
    if (!canSubsist(n)) {
      stoppedFor = "The cupboard will not carry another night.";
      break;
    }
    const ate = eatQuiet(n);
    if (!ate) {
      stoppedFor = "There is nothing left to ration.";
      break;
    }
    n = wake(n, true);
    if (n.mode === "ending") {
      n.quietNote = lines.join("\n");
      return n;
    }
    const dlt = deathDelta(n.date);
    const kids = childrenDelta(n.date);
    lines.push(
      `${longDate(n.date)} · deaths ${civilianDeaths(n.date).toLocaleString("en-GB")} (${dlt >= 0 ? "+" : ""}${dlt})` +
        (kids ? ` · children ${kids >= 0 ? "+" : ""}${kids}` : ""),
    );
    if (forcedMorning(n) || n.child.ill || n.player.health < 36 || n.child.health < 36) {
      stoppedFor = forcedMorning(n) ? "The record has a date. You wake into it." : "Someone in the flat is too ill to skip the morning.";
      break;
    }
  }
  if (!stoppedFor) stoppedFor = "You have slept as far as this stretch allows. The flat wants a real day.";
  n.quietNote = `${stoppedFor}\n\n${lines.slice(0, 8).join("\n")}${lines.length > 8 ? `\n… ${lines.length - 8} more nights in the notebook.` : ""}`;
  lines.forEach((ln) => pushLog(n, ln));
  pushLog(n, stoppedFor);
  n = issueMorning(n);
  return n;
}

function startRoute(s: GameState, routeId: string): GameState {
  const opt = routeAvailability(s).find((r) => r.id === routeId);
  if (!opt || !opt.ok) return { ...s, banner: opt?.why ?? "That road is shut." };
  const card = cardById(opt.card, s);
  if (!card) return s;
  return { ...s, route: routeId, card, banner: null };
}

export function interact(s: GameState, id: string): GameState {
  if (s.mode !== "play" || s.card) return s;
  switch (id) {
    case "stove":
      return stoveCard(s);
    case "sink":
      return sink(s);
    case "bed":
      return bedCard(s);
    case "sofa":
      return sofaCard(s);
    case "radio":
      return radio(s);
    case "drawer":
      return drawer(s);
    case "coats":
      return openPack(s);
    case "door":
      return doorCard(s);
    case "phone":
      return phoneAct(s);
    case "sofia":
      return comfort(s);
    case "balcony":
      return balcony(s);
    case "window":
      return windowLook(s);
    case "calendar":
      return calendar(s);
    case "tv":
      return tv(s);
    case "bath":
      return bathCard(s);
    case "bucket":
      return bucket(s);
    default:
      return s;
  }
}

function stoveCard(s: GameState): GameState {
  return {
    ...s,
    card: {
      id: "stove",
      kicker: "Kitchen",
      title: "The stove",
      body: s.flags.gas
        ? "The burner still lights. One portion will feed both of you if you eat less than you want."
        : s.supplies.gasCan > 0
          ? `The city gas is off. You have ${s.supplies.gasCan} canister charge left.`
          : "The burner clicks and does not light. There is no gas. You cannot cook.",
      choices: [
        { id: "cook", label: "Cook a portion for both of you", hint: "An hour. One portion. Water.", special: "cook", disabled: s.supplies.food < 1 || (!s.flags.gas && s.supplies.gasCan < 1) },
        { id: "boil", label: "Boil tap water into the bottles", hint: "Needs a tap and a flame.", special: "boil", disabled: !s.flags.tap || (!s.flags.gas && s.supplies.gasCan < 1) },
        { id: "bread", label: "Skip the stove. Eat something cold.", hint: "Worse food. No gas.", disabled: s.supplies.food < 1, effect: { clearCard: true, dFood: -1, dHunger: -28, dChildHunger: -24, hours: 0.4, log: "You ate cold food.", banner: "It is cold, and it is enough to push the hunger back a step. She does not complain. You are glad, and you worry that she has stopped asking." } },
        { id: "close", label: "Leave it", effect: { clearCard: true } },
      ],
    },
  };
}

function sink(s: GameState): GameState {
  if (!s.flags.tap) {
    return { ...s, banner: "The tap coughs and gives you air. The bottles are whatever you already carried." };
  }
  if (s.supplies.water >= 70) return { ...s, banner: "The bottles are full. More water is just a wet floor." };
  let n = structuredClone(s);
  passHours(n, 0.3);
  n.supplies.water = clamp(n.supplies.water + 3, 0, 80);
  n.banner = "You fill what you have. It is not boiled. Drinking it straight is a small bet against the main.";
  pushLog(n, "You filled bottles from the tap.");
  return n;
}

function bedCard(s: GameState): GameState {
  return {
    ...s,
    card: {
      id: "bed",
      kicker: "Night, if you choose it",
      title: "Sleep",
      body: "The next morning does not happen until you sleep. One night. If the record has something to say, it will say it when you wake. If you are only tired, you will get a morning anyway.",
      choices: [
        { id: "sleep", label: "Sleep through to morning", special: "sleep" },
        { id: "close", label: "Not yet", effect: { clearCard: true } },
      ],
    },
  };
}

function sofaCard(s: GameState): GameState {
  const phase = phaseOf(s.date);
  const long = phase === "occupation" || phase === "closed";
  return {
    ...s,
    card: {
      id: "sofa",
      kicker: "The sofa",
      title: "Time",
      body: long
        ? "In an occupation the days repeat until they don't. You can sleep the quiet nights in a stretch. Each night still costs food, water, and a line in the toll. If a date in the record arrives, or the cupboard fails, or someone knocks in the logic of this flat, you wake into that morning and the stretch stops."
        : "The war is still counting in days, not months. You can sleep a short stretch of quiet nights. You cannot skip the airport, the plane, or a knock.",
      choices: [
        { id: "quiet", label: long ? "Sleep the quiet nights" : "Sleep a few quiet nights", hint: canSubsist(s) ? "Stops early if the record, a knock, or the cupboard intervenes." : "You don't have the food and water to leave the days unattended.", special: "quiet", disabled: !canSubsist(s) },
        { id: "wait", label: "Sit for an hour", effect: { clearCard: true, hours: 1, dFilth: 1, log: "You sat for an hour.", banner: "You sit. The clock is the only thing in the flat that does what it is supposed to. Sofia comes to the doorway, checks that you are still there, and goes again." } },
        { id: "close", label: "Get up", effect: { clearCard: true } },
      ],
    },
  };
}

function radio(s: GameState): GameState {
  if (!s.flags.power && s.supplies.phone < 8) {
    return { ...s, banner: "The radio is dead with the power, and the phone is too low to stand in for it." };
  }
  let n = structuredClone(s);
  if (!n.heardRadio) passHours(n, 0.3);
  n.heardRadio = true;
  if (!s.flags.power) n.supplies.phone = clamp(n.supplies.phone - 8, 0, 100);
  n.banner = PHASE_FACT[phaseOf(s.date)];
  pushLog(n, "You listened to the radio.");
  return n;
}

function drawer(s: GameState): GameState {
  const f = s.flags;
  return {
    ...s,
    banner: `Passport: ${f.passport ? "here" : "gone"}. Sofia's birth certificate: ${f.birthCert ? "here" : "gone"}. ${f.russianPassport ? "A Russian passport is under the lining." : "No Russian passport."} ${f.drawing === "hidden" ? "Her blue-and-yellow drawing is under the certificate." : f.drawing === "fridge" ? "The drawing is on the fridge, not in here." : f.drawing === "burned" ? "The drawing is ash." : "No flag drawing yet."}`,
  };
}

function bagSlots(b: Bag): number {
  return (b.docs ? 1 : 0) + (b.photos ? 1 : 0) + b.water + b.food + (b.medicine ? 1 : 0) + (b.soap ? 1 : 0);
}

function openPack(s: GameState): GameState {
  const b = s.bag;
  const room = 8 - bagSlots(b);
  return {
    ...s,
    card: {
      id: "pack",
      kicker: `Go-bag · ${bagSlots(b)}/8`,
      title: "What you can carry",
      body: "Eight things. A document counts. A liter counts. A photo of Andriy counts, and it is not water. The door will not ask if you packed well. The checkpoint will.",
      choices: [
        { id: "p-docs", label: b.docs ? "Take the documents out" : "Put in the passport and her certificate", disabled: !b.docs && (!s.flags.passport || !s.flags.birthCert || room < 1), effect: b.docs ? { clearCard: false, bag: { docs: false }, banner: "Documents back in the dresser.", log: "You unpacked the documents." } : { bag: { docs: true }, banner: "The papers are in the bag.", log: "You packed the documents." } },
        { id: "p-food", label: "Move one meal into the bag", disabled: s.supplies.food < 1 || room < 1, effect: { dFood: -1, bag: { food: b.food + 1 }, banner: "One meal, in the bag, no longer in the pot.", log: "You packed food." } },
        { id: "p-water", label: "Move one liter into the bag", disabled: s.supplies.water < 1 || room < 1, effect: { dWater: -1, bag: { water: b.water + 1 }, banner: "A liter leaves the kitchen.", log: "You packed water." } },
        { id: "p-photo", label: b.photos ? "Take the photo out" : "Pack the photograph", disabled: !b.photos && room < 1, effect: b.photos ? { bag: { photos: false }, banner: "The photo goes back to the drawer." } : { bag: { photos: true }, banner: "Andriy's photograph goes in the bag.", log: "You packed the photograph." } },
        { id: "p-out", label: "Empty food and water back into the flat", effect: { dFood: b.food, dWater: b.water, bag: { food: 0, water: 0 }, banner: "The food and water are back in the kitchen. You have not gained any.", log: "You unpacked supplies." } },
        { id: "close", label: "Close the bag", effect: { clearCard: true } },
      ],
    },
  };
}

function doorCard(s: GameState): GameState {
  const routes = routeAvailability(s);
  const choices: Card["choices"] = [
    { id: "shop", label: "Go to the shop", hint: shopHint(s), special: "shop" },
    { id: "exchange", label: "Change hryvnia for rubles", hint: s.supplies.uah >= 50 ? "His rate. His cut." : "You don't have enough hryvnia.", special: "exchange", disabled: s.supplies.uah < 50 },
  ];
  for (const r of routes) {
    choices.push({
      id: "route-" + r.id,
      label: r.title,
      hint: r.ok ? r.why : r.why,
      special: r.ok ? "route" : undefined,
      routeId: r.id,
      disabled: !r.ok,
    });
  }
  choices.push({ id: "close", label: "Shut the door", effect: { clearCard: true } });
  const packed = bagSlots(s.bag);
  return {
    ...s,
    card: {
      id: "door",
      kicker: "66 Volochaivska · the landing",
      title: "The door",
      body: `Flat 14, Kalininskyi. ${packed === 0 ? "The go-bag is empty." : `The go-bag holds ${packed} things.`} Sofia is ${ageOn(s.date)}. Leaving is a road with a name. Staying is the shop, the landing, and another night.\n\nIf you go, you do not get a tutorial on the highway. You get questions.`,
      choices,
    },
  };
}

function phoneAct(s: GameState): GameState {
  if (s.supplies.phone < 12) {
    return { ...s, banner: "The phone is a dark piece of glass. Charge it, or accept that nobody can reach you." };
  }
  if (!s.flags.power && unit(s.date + "bars") < 0.4) {
    let n = structuredClone(s);
    n.supplies.phone = clamp(n.supplies.phone - 10, 0, 100);
    n.banner = "The call fails. A recorded voice says the number is not available. The number still exists. The call does not.";
    return n;
  }
  let n = structuredClone(s);
  passHours(n, 0.4);
  n.supplies.phone = clamp(n.supplies.phone - 16, 0, 100);
  n.child.fear = clamp(n.child.fear - 8, 0, 100);
  const reach = unit(s.date + "andriy") > (s.date >= "2022-02-24" ? 0.62 : 0.28);
  n.banner = reach
    ? `${HOUSE.husband} answers. He asks about heat, money, her cough, in that order, which is his way of asking if you are leaving. You say not today. Sofia gets thirty seconds and spends them on a story about a cat. He believes in the cat.`
    : "It rings in a country you cannot see. Nobody picks up. You let it ring longer than a person with pride would, because pride is not feeding anyone.";
  pushLog(n, reach ? "Andriy answered." : "Andriy did not answer.");
  return n;
}

function comfort(s: GameState): GameState {
  const age = ageOn(s.date);
  let n = structuredClone(s);
  passHours(n, 0.4);
  n.child.fear = clamp(n.child.fear - 12, 0, 100);
  const line =
    age < 6
      ? "«Мама, кто стреляет?» — Mama, who is shooting? You say: far. You say: not us. She looks at your face to see if far means safe."
      : age < 10
        ? "She asks if the school is telling the truth. You say the school says what the men in charge want said. She asks if you are one of those adults. You say you are an adult. You do not say you are one of them."
        : "She says she can pack faster than you. She is not boasting. You let her show you. Being able to pack is one of the few useful things you can still give her.";
  n.banner = line;
  pushLog(n, "You sat with Sofia.");
  return n;
}

function balcony(s: GameState): GameState {
  const phase = phaseOf(s.date);
  const risky = phase === "hot" || phase === "winter" || phase === "invasion" || phase === "held";
  if (!risky) {
    return {
      ...s,
      banner: s.flags.cracked
        ? "The balcony door sticks where the frame shifted. The courtyard is poplars, a shed, somebody's laundry. Ordinary, which is not the same as safe."
        : "Courtyard, poplars, a row of panel blocks the color of old teeth. Laundry. A child who is not yours on a bicycle. You stay one step inside the frame.",
    };
  }
  return {
    ...s,
    card: {
      id: "balc",
      kicker: "Open air",
      title: "The balcony",
      body: "The rule is two walls between you and the street. A balcony has none. From it you can sometimes see which district is burning. You can also become one more name in the count.",
      choices: [
        {
          id: "step",
          label: "Step out for a moment",
          hint: "You can be killed.",
          effect: {
            clearCard: true,
            hours: 0.2,
            log: "You stepped onto the balcony.",
            banner: "You count the impacts the way other people count trams. None of them has your name on it. You come back in because Sofia says your name the way she says it for a dog that might bite.",
            pFail: { p: phase === "invasion" ? 0.12 : 0.08, salt: "balc", fail: { ending: "death-shell", log: "The balcony." } },
          },
        },
        { id: "no", label: "Stay inside", effect: { clearCard: true, dChildFear: -2 } },
      ],
    },
  };
}

function windowLook(s: GameState): GameState {
  const cracked = s.flags.cracked ? " The glass has a star in it. You taped it badly." : "";
  return {
    ...s,
    banner: `Panel blocks, a poplar, the same sky the radio is talking about.${cracked} Sofia's reflection is more solid than the courtyard.`,
  };
}

function calendar(s: GameState): GameState {
  return {
    ...s,
    banner: `${longDate(s.date)}. Sofia is ${ageOn(s.date)}. The paper calendar is three years out of date. You keep it because you can still read the numbers. Today's toll, civilian deaths: ${civilianDeaths(s.date).toLocaleString("en-GB")} (${deathDelta(s.date) >= 0 ? "+" : ""}${deathDelta(s.date)} since yesterday). Detained or missing, incomplete: ${detained(s.date).toLocaleString("en-GB")}.`,
  };
}

function tv(s: GameState): GameState {
  if (s.flags.soldTv) {
    return charge(s);
  }
  return {
    ...s,
    card: {
      id: "tv",
      kicker: "The set",
      title: s.flags.power ? "A picture, if you want it" : "A dark screen",
      body: "The television still works when the power does. A man will also buy it, in rubles, and he will not ask why a family would rather eat.",
      choices: [
        { id: "charge", label: "Charge the phone here", special: undefined, disabled: !s.flags.power || s.supplies.phone > 95, effect: { clearCard: true, hours: 1.5, dPhone: 100, log: "You charged the phone.", banner: "You sit while it charges. An hour and a half in which you do nothing heroic. The battery reaches the top. You unplug it and refuse to call that a victory." } },
        { id: "sell", label: "Sell the set", effect: { clearCard: true, set: { soldTv: true }, dRub: s.date >= "2015-01-01" ? 2200 : 0, dUah: s.date >= "2015-01-01" ? 0 : 900, log: "You sold the television.", banner: "A man carries it down the stairs as if it might break. Sofia does not cry. She asks where the voices will come from now. You say the radio, and you." } },
        { id: "close", label: "Leave it", effect: { clearCard: true } },
      ],
    },
  };
}

function charge(s: GameState): GameState {
  if (!s.flags.power) return { ...s, banner: "No power. The phone stays where it is." };
  if (s.supplies.phone > 95) return { ...s, banner: "The phone is full." };
  let n = structuredClone(s);
  if (n.hour + 1.5 >= 23.5) {
    n.banner = "Too late to sit with a charger. Sleep.";
    return n;
  }
  passHours(n, 1.5);
  n.supplies.phone = 100;
  n.banner = "You charge it from the socket in the empty place where the television was. The hour is long and useless and necessary.";
  pushLog(n, "You charged the phone.");
  return n;
}

function bathCard(s: GameState): GameState {
  return {
    ...s,
    card: {
      id: "bath",
      kicker: "The bathroom",
      title: "Water, on a body",
      body: "Washing is a campaign. Two liters, soap if you have it, an hour in which nobody is allowed to knock. The hall is the fallback if they do.",
      choices: [
        { id: "wash-c", label: "Wash Sofia", disabled: s.supplies.water < 2, hint: s.supplies.water < 2 ? "Not enough water." : "Two liters.", effect: { clearCard: true, hours: 1, dWater: -2, dSoap: s.supplies.soap > 0 ? -0.25 : 0, dChildHygiene: -40, dChildFear: -6, log: "You washed Sofia.", banner: "She complains about the cold water, then goes quiet. The complaint was habit, not a refusal. You dry her with a shirt that used to be Andriy's." } },
        { id: "wash-y", label: "Wash yourself", disabled: s.supplies.water < 2, effect: { clearCard: true, hours: 0.8, dWater: -2, dHygiene: -35, log: "You washed.", banner: "You wash quickly, because you do not trust how long the water will last. It helps a little." } },
        { id: "clothes", label: "Wash clothes in the basin", disabled: s.supplies.water < 3, effect: { clearCard: true, hours: 1.2, dWater: -3, dFilth: -12, dHygiene: -8, log: "You washed clothes.", banner: "The basin goes grey. You hang the clothes in the kitchen. You do not use the balcony. The flat smells of wet cloth and soap, which is the best it has smelled in days." } },
        { id: "close", label: "Not now", effect: { clearCard: true } },
      ],
    },
  };
}

function bucket(s: GameState): GameState {
  return {
    ...s,
    card: {
      id: "bucket",
      kicker: "The floor",
      title: "Clean",
      body: `Filth is at ${Math.round(s.filth)}. A patrol that comes into a filthy flat stays longer. A child who lives in one gets sick in boring ways. Boring is how a lot of the toll is made.`,
      choices: [
        { id: "clean", label: "Sweep, wipe, take down the ash", effect: { clearCard: true, hours: 1, dFilth: -28, dFatigue: 6, log: "You cleaned the flat.", banner: "You clean until the linoleum remembers it was a color. Sofia helps, which means the ash moves twice. You thank her seriously. She stands taller for four minutes." } },
        { id: "close", label: "Leave the dirt", effect: { clearCard: true } },
      ],
    },
  };
}

export function dismissBanner(s: GameState): GameState {
  return { ...s, banner: null };
}

export function dismissQuiet(s: GameState): GameState {
  return { ...s, quietNote: null };
}

export function drink(s: GameState, who: "you" | "her"): GameState {
  if (s.card || s.mode !== "play") return s;
  if (s.supplies.water < 0.4) return { ...s, banner: "The bottles are empty." };
  const n = structuredClone(s);
  n.supplies.water = clamp(n.supplies.water - 0.4, 0, 80);
  if (who === "you") n.player.thirst = clamp(n.player.thirst - 32, 0, 100);
  else {
    n.child.thirst = clamp(n.child.thirst - 34, 0, 100);
    n.child.fear = clamp(n.child.fear - 2, 0, 100);
  }
  n.banner = who === "you" ? "You drink. It tastes of the bottle." : "She drinks with both hands, even at twelve, when she forgets to be older.";
  return n;
}

export function medicine(s: GameState): GameState {
  if (s.card || s.mode !== "play") return s;
  if (s.supplies.medicine < 1) return { ...s, banner: "The medicine box is empty." };
  if (!s.child.ill && s.child.health > 80) return { ...s, banner: "She isn't ill enough for the box. Save it. You will hate this sentence later if you are wrong." };
  const n = structuredClone(s);
  n.supplies.medicine -= 1;
  n.child.ill = false;
  n.child.health = clamp(n.child.health + 14, 0, 100);
  n.banner = "You dose her. The hour afterwards is a vigil you pretend is a meal.";
  pushLog(n, "You gave Sofia medicine.");
  return n;
}

export function counters(date: string) {
  return {
    deaths: civilianDeaths(date),
    deathDelta: deathDelta(date),
    detained: detained(date),
    detainedDelta: detainedDelta(date),
  };
}

export function describeSofia(s: GameState): "bathroom" | "bed" | "kitchen" {
  const age = ageOn(s.date);
  if (s.child.fear >= 72 || s.child.ill) return "bathroom";
  if (s.hour >= 20.5 || s.hour < 8) return "bed";
  if (age >= 8 && s.hour > 13 && s.hour < 17 && s.flags.enrolled) return "bed";
  return "kitchen";
}
