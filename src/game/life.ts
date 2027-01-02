import { childrenTaken, civilianDeaths, combatantDeaths, estimatedInjured, estimatedKilled, invasionInjured, invasionKilled, occupiedPeople, occupiedPercent } from "./casualty";
import { loveWord, placeName, portraitLine, statWord, tx, type Gender, type Lang, type PlaceId } from "./i18n";
import { SURGERY, ensureFolder, foodBill, holding, makeCrew, makeSchool, makeUni, monthTick, noteYear, paperState, paperToggle, parcel, payBills, payDebt, playLeague, rememberLeft, rememberPapers, rememberProtest, resolveMonthCard, sellFurniture, setPaper, takeLoan, trainLeague } from "./big";

export type { Gender, Lang };
export type Interest = "women" | "men" | "both";
export type Place = PlaceId;
export type JobId =
  | "none" | "student" | "school" | "child" | "cleaner" | "cook" | "shop" | "market" | "waiter" | "hairdresser" | "post" | "warehouse"
  | "security" | "construction" | "courier" | "baker" | "nanny" | "farm" | "welder" | "plumber" | "callcentre" | "taxi"
  | "factory" | "mechanic" | "driver" | "mine" | "orderly" | "nurse" | "clerk" | "teacher"
  | "office" | "accountant" | "journalist" | "pharmacist" | "electrician" | "programmer" | "doctor" | "engineer" | "lawyer" | "admin"
  | "dentist" | "architect" | "economist" | "banker" | "translator" | "lecturer" | "scientist" | "official"
  | "volunteer" | "uaf" | "tdf" | "milmedic" | "mildriver" | "occforce";
export type Home = "room" | "owned" | "none";
export type Relation = "friend" | "dating" | "engaged" | "spouse" | "ex" | "child" | "parent" | "sibling" | "stepparent" | "grandparent" | "relative";
export type ClubId = "football" | "boxing" | "running" | "gym" | "volleyball" | "basketball" | "swimming" | "chess" | "library" | "choir";
export type HairStyle =
  | "long" | "waves" | "bob" | "bangs" | "braid" | "bun" | "pony" | "shoulder" | "pixie" | "updo"
  | "layers" | "curtain" | "halfup" | "lob" | "crown"
  | "crop" | "short" | "buzz" | "fade" | "side" | "crew" | "curls" | "recede" | "bald" | "undercut"
  | "quiff" | "slick" | "textured" | "caesar" | "part"
  | "tied" | "afro";
export type Eyes = "brown" | "green" | "blue" | "grey";
export type Build = "slight" | "average" | "solid";
export type Papers = "ua" | "ru" | "both" | "none";
export type Nation = "ua" | "ru" | "pl" | "de" | "cz" | "gb";
export type Pace = "month" | "half" | "year";
export type Illness = "flu" | "pneumonia" | "hunger" | "wound" | "anemia";
export type Tongue = "ru" | "ukr" | "en" | "es" | "pt" | "pl" | "de" | "cs";
export type Major = "medicine" | "engineering" | "teaching" | "law" | "economics" | "computer" | "history" | "languages";
export const HAIR_WOMEN: HairStyle[] = ["bangs", "long", "bob", "pixie", "bun", "braid"];
export const HAIR_MEN: HairStyle[] = ["short", "side", "textured", "curls", "quiff", "part"];
export const HAIR_STYLES: HairStyle[] = [...HAIR_WOMEN, ...HAIR_MEN];

const LEGACY_W: Record<string, HairStyle> = {
  waves: "long", shoulder: "long", layers: "bangs", curtain: "bangs", halfup: "bun", lob: "bob", crown: "braid",
  pony: "bun", updo: "bun", tied: "bun", short: "pixie", crop: "pixie", buzz: "pixie", fade: "pixie", crew: "pixie",
  side: "bangs", part: "long", curls: "long", afro: "long", bald: "pixie", recede: "bun", undercut: "pixie",
  quiff: "pixie", slick: "bun", textured: "pixie", caesar: "bob",
};
const LEGACY_M: Record<string, HairStyle> = {
  crop: "short", buzz: "short", fade: "short", crew: "short", caesar: "short", slick: "side", undercut: "side",
  long: "side", waves: "side", bob: "short", bangs: "side", braid: "short", bun: "short", pony: "short",
  shoulder: "side", pixie: "short", updo: "side", tied: "side", afro: "curls", bald: "short", recede: "short",
  layers: "textured", curtain: "side", halfup: "side", lob: "short", crown: "short",
};

export function hairList(gender: Gender): HairStyle[] {
  return gender === "woman" ? HAIR_WOMEN : HAIR_MEN;
}

export function coerceHair(gender: Gender, style: string | undefined, age = 30): HairStyle {
  const raw = style || (gender === "woman" ? "long" : "short");
  const list = gender === "woman" ? HAIR_WOMEN : HAIR_MEN;
  const mapped = (list as string[]).includes(raw) ? (raw as HairStyle) : ((gender === "woman" ? LEGACY_W[raw] : LEGACY_M[raw]) ?? (gender === "woman" ? "long" : "short"));
  if (age < 5) return gender === "woman" ? "pixie" : "short";
  return mapped;
}

export interface Bi { en: string; uk: string }
const bi = (en: string, uk: string): Bi => ({ en, uk });

export interface Player {
  first: string;
  last: string;
  gender: Gender;
  interest: Interest;
  skin: number;
  hairStyle: HairStyle;
  hairColor: number;
  eyes: Eyes;
  build: Build;
  glasses: boolean;
  beard: boolean;
  freckles: boolean;
  shirt: number;
  nose?: number;
  jaw?: number;
  brows?: number;
  lips?: number;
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
  birthMonth?: number;
  skin?: number;
  hairStyle?: HairStyle;
  hairColor?: number;
  eyes?: Eyes;
  build?: Build;
  glasses?: boolean;
  beard?: boolean;
  freckles?: boolean;
  shirt?: number;
  happiness?: number;
  health?: number;
  nose?: number;
  jaw?: number;
  brows?: number;
  lips?: number;
  together?: boolean;
  nation?: Nation;
  city?: string;
  place?: Place;
  grudge?: string[];
  seenAt?: number;
  kidIll?: string | null;
  report?: number;
}

export interface LogLine { seq?: number; year: number; month: number; en: string; uk: string; silent?: boolean }

export interface Choice { id: string; en: string; uk: string }

export interface Card {
  kind: "choice";
  id: string;
  title: Bi;
  body: Bi;
  source?: Bi;
  choices: Choice[];
  who?: string;
}

export interface NamePrompt {
  kind: "name";
  id: "name-child";
  title: Bi;
  body: Bi;
  gender: Gender;
  otherId: string;
  how: "born" | "adopted";
  skin?: number;
  hairStyle?: HairStyle;
  hairColor?: number;
  eyes?: Eyes;
  build?: Build;
  freckles?: boolean;
  nose?: number;
  jaw?: number;
  brows?: number;
  lips?: number;
  looks?: number;
  smarts?: number;
  motherLast?: string;
  fatherLast?: string;
  yoursLast?: string;
  otherLast?: string;
  otherFirst?: string;
}

export type Pending = Card | NamePrompt;

export interface Pregnancy {
  otherId: string;
  dueYear: number;
  dueMonth: number;
  how: "born" | "adopted";
  carrier: "you" | "them";
}

export type PaperId = "passport" | "propiska" | "birth" | "diploma" | "military" | "medical";
export type PaperState = "held" | "hidden" | "seized" | "lost" | "refused";
export interface Road {
  place: Place;
  city?: string;
  base: number;
  okEn: string;
  okUk: string;
  stage: "checkpoint" | "field";
}
export interface ClassMate { id: string; first: string; last: string; gender: Gender; mark: number; friend: boolean; left?: boolean }
export interface SchoolClass { teacher: string; lang: "uk" | "ru"; mark: number; failed: number; mates: ClassMate[] }
export interface UniClass { dorm: boolean; recognized: boolean; mark: number; mates: ClassMate[] }
export interface Crew { boss: string; a: string; b: string; rank: number; asked?: number }
export interface League { club: string; form: number; pts: number; played: number; won: number; draw: number; season: number }
export interface YearLine { year: number; en: string; uk: string; warEn: string; warUk: string }

export interface Life {
  version: 3;
  lifeId?: string;
  logSeq?: number;
  lang: Lang;
  seed: number;
  year: number;
  month: number;
  bornMonth: number;
  player: Player;
  people: Person[];
  job: JobId;
  sideJob?: JobId;
  jobYears: number;
  jobMonths: number;
  place: Place;
  city?: string;
  home: Home;
  property?: string | null;
  car: boolean;
  clubs: ClubId[];
  actionsLeft: number;
  used?: string[];
  log: LogLine[];
  pending: Pending | null;
  queue: Card[];
  dead: boolean;
  deathReason: Bi | null;
  seen: string[];
  ribbon: Bi[];
  university: boolean;
  major: Major | null;
  documents: boolean;
  flagged: boolean;
  garnish: number;
  collaborator: boolean;
  briefing: Bi | null;
  prepared?: boolean;
  papers?: Papers;
  languages?: Tongue[];
  langProgress?: Partial<Record<Tongue, number>>;
  langYear?: Partial<Record<Tongue, number>>;
  license?: boolean;
  pace?: Pace;
  ill?: Illness | null;
  illMonths?: number;
  mute?: boolean;
  notes?: { en: string; uk: string }[];
  pregnant?: Pregnancy | null;
  pill?: boolean;
  partnerPill?: string | null;
  citizenship?: Nation[];
  residentMonths?: number;
  residentCountry?: Nation;
  folder?: Partial<Record<PaperId, PaperState>>;
  road?: Road | null;
  transit?: boolean;
  schoolClass?: SchoolClass | null;
  uniClass?: UniClass | null;
  uniCounts?: boolean;
  crew?: Crew | null;
  debt?: number;
  furniture?: boolean;
  converted?: boolean;
  parcelYear?: number;
  league?: League | null;
  years?: YearLine[];
  inbox?: Card[];
}

export interface JobDef {
  id: JobId;
  monthly: number;
  fee?: number;
  smarts: number;
  danger?: boolean;
  needs?: "car" | "uni" | "occupation" | "ua-force" | "occ-force";
  major?: Major;
  edu?: boolean;
  en: string;
  uk: string;
  ukF?: string;
  ben: string;
  buk: string;
}

export const JOBS: JobDef[] = [
  { id: "cleaner", monthly: 1600, smarts: 0, en: "Cleaner", uk: "Прибиральник", ukF: "Прибиральниця", ben: "Floors, stairs, other people's mess. The wage barely covers the room.", buk: "Підлоги, сходи, чужий бруд. Зарплати ледь вистачає на кімнату." },
  { id: "cook", monthly: 2100, smarts: 0, en: "Cook", uk: "Кухар", ukF: "Кухарка", ben: "A cafe kitchen. Heat, cuts, and a meal you can take home.", buk: "Кухня кафе. Спека, порізи, і їжа, яку можна забрати додому." },
  { id: "shop", monthly: 2600, smarts: 0, en: "Shop assistant", uk: "Продавець", ukF: "Продавчиня", ben: "A counter, a till, a manager who counts the cigarettes twice.", buk: "Прилавок, каса, керівник, який двічі перераховує цигарки." },
  { id: "market", monthly: 2300, smarts: 0, en: "Market stall", uk: "Продавець на ринку", ukF: "Продавчиня на ринку", ben: "You sell what comes in. Some of it has no papers. The pay changes with the week.", buk: "Продаєте те, що привезли. Частина без документів. Плата змінюється щотижня." },
  { id: "waiter", monthly: 2200, smarts: 0, en: "Waiter", uk: "Офіціант", ukF: "Офіціантка", ben: "Tables, a tray, and tips that may not come.", buk: "Столи, таця, і чайові, яких може не бути." },
  { id: "hairdresser", monthly: 2800, smarts: 12, en: "Hairdresser", uk: "Перукар", ukF: "Перукарка", ben: "Scissors, and whatever people say while they sit.", buk: "Ножиці, і те, що люди кажуть, поки сидять." },
  { id: "post", monthly: 3000, smarts: 10, en: "Post", uk: "Пошта", ben: "Parcels, queues, and addresses that have changed.", buk: "Посилки, черги, і адреси, які вже змінилися." },
  { id: "warehouse", monthly: 3300, smarts: 0, en: "Warehouse", uk: "Склад", ben: "Boxes, a shift, a back that notices.", buk: "Ящики, зміна, спина, яка це помічає." },
  { id: "security", monthly: 2900, smarts: 0, en: "Security", uk: "Охоронець", ukF: "Охоронниця", ben: "A door and a night shift. You see who comes in.", buk: "Двері й нічна зміна. Ви бачите, хто заходить." },
  { id: "construction", monthly: 4300, smarts: 0, danger: true, en: "Construction", uk: "Будівельник", ukF: "Будівельниця", ben: "Sites, scaffolding, weather. People fall.", buk: "Майданчики, риштування, погода. Люди падають." },
  { id: "courier", monthly: 2400, smarts: 0, en: "Courier", uk: "Кур'єр", ukF: "Кур'єрка", ben: "Addresses, stairs, and a bag that gets heavier when the buses stop.", buk: "Адреси, сходи, і сумка, яка важчає, коли автобуси стають." },
  { id: "baker", monthly: 2500, smarts: 0, en: "Baker", uk: "Пекар", ukF: "Пекарка", ben: "The shift starts before the street is awake. Heat, flour, and the same hour every day.", buk: "Зміна починається до того, як прокидається вулиця. Спека, борошно, і та сама година щодня." },
  { id: "nanny", monthly: 2000, smarts: 8, en: "Nanny", uk: "Няня", ben: "Someone else's child, in someone else's flat, while the parents are at work.", buk: "Чужа дитина, в чужій квартирі, поки батьки на роботі." },
  { id: "farm", monthly: 2200, smarts: 0, en: "Farm work", uk: "Робота в полі", ben: "Seasonal. Outside. The pay depends on the harvest and the road.", buk: "Сезонна. Надворі. Плата залежить від врожаю і від дороги." },
  { id: "welder", monthly: 4500, smarts: 16, danger: true, en: "Welder", uk: "Зварювальник", ukF: "Зварювальниця", ben: "Sparks, a mask, and metal that is still hot when it looks finished.", buk: "Іскри, маска, і метал, який ще гарячий, коли виглядає готовим." },
  { id: "plumber", monthly: 4000, smarts: 14, en: "Plumber", uk: "Сантехнік", ben: "Pipes in flats where the water goes when it wants.", buk: "Труби в квартирах, де вода ходить, як сама хоче." },
  { id: "callcentre", monthly: 3000, smarts: 22, en: "Call centre", uk: "Кол-центр", ben: "A headset and a script. People shout. You stay on the script.", buk: "Навушник і скрипт. Люди кричать. Ви тримаєтесь скрипту." },
  { id: "taxi", monthly: 3800, smarts: 10, en: "Taxi driver", uk: "Таксист", ukF: "Таксистка", ben: "A licence, nights, and fares that argue about the price.", buk: "Посвідчення, ночі, і пасажири, які сперечаються за ціну." },
  { id: "factory", monthly: 3800, smarts: 0, danger: true, en: "Factory", uk: "Завод", ben: "A line, a shift, noise. In Donetsk the owner of the plant may not be the same person next year.", buk: "Лінія, зміна, шум. У Донецьку господар заводу наступного року може бути інший." },
  { id: "mechanic", monthly: 3500, smarts: 22, en: "Mechanic", uk: "Механік", ben: "Engines in a cold bay. Your hands learn it.", buk: "Двигуни в холодному боксі. Руки це запам'ятовують." },
  { id: "driver", monthly: 4000, smarts: 15, needs: "car", en: "Driver", uk: "Водій", ukF: "Водійка", ben: "You need your own car. The work is other people's routes.", buk: "Потрібна власна машина. Робота — чужі маршрути." },
  { id: "mine", monthly: 6900, smarts: 0, danger: true, en: "Mine", uk: "Шахтар", ukF: "Шахтарка", ben: "The highest wage on this list. The shift takes lungs and backs. Accidents are not rare.", buk: "Найвища плата в цьому списку. Зміна забирає легені й спину. Аварії не рідкість." },
  { id: "orderly", monthly: 2700, smarts: 28, en: "Hospital orderly", uk: "Санітар", ukF: "Санітарка", ben: "Nights, floors, and the people the doctors have not reached.", buk: "Ночі, підлоги, і люди, до яких лікар ще не дійшов." },
  { id: "nurse", monthly: 3700, smarts: 44, needs: "uni", major: "medicine", edu: true, en: "Nurse", uk: "Медбрат", ukF: "Медсестра", ben: "Needs a medicine qualification. Wards. You will see what the shelling does to a body.", buk: "Потрібна медична освіта. Палати. Ви побачите, що обстріл робить з тілом." },
  { id: "clerk", monthly: 2500, smarts: 36, en: "School clerk", uk: "Секретар школи", ukF: "Секретарка школи", ben: "Registers, coats, and the names of children.", buk: "Журнали, пальто, імена дітей." },
  { id: "teacher", monthly: 3200, smarts: 52, needs: "uni", major: "teaching", edu: true, en: "Teacher", uk: "Вчитель", ukF: "Вчителька", ben: "Needs a teaching degree. A class. In occupied Donetsk the lesson is not yours to choose.", buk: "Потрібен педагогічний диплом. Клас. В окупованому Донецьку урок обираєте не ви." },
  { id: "office", monthly: 4100, smarts: 50, en: "Office", uk: "Офіс", ben: "Paper, a desk, and a boss who wants the numbers to match.", buk: "Папір, стіл, і начальник, якому треба, щоб цифри зійшлися." },
  { id: "accountant", monthly: 4700, smarts: 62, needs: "uni", major: "economics", edu: true, en: "Accountant", uk: "Бухгалтер", ukF: "Бухгалтерка", ben: "Needs an economics degree. Ledgers. Useful, and visible to anyone collecting names.", buk: "Потрібен економічний диплом. Книги обліку. Корисно, і помітно тим, хто збирає прізвища." },
  { id: "journalist", monthly: 3400, smarts: 48, danger: true, edu: true, en: "Journalist", uk: "Журналіст", ukF: "Журналістка", ben: "Needs a degree. A wage and a notebook. In this city the wrong sentence is a visit.", buk: "Потрібен диплом. Зарплата і блокнот. У цьому місті зайве речення — це візит." },
  { id: "pharmacist", monthly: 4200, smarts: 58, needs: "uni", major: "medicine", edu: true, en: "Pharmacist", uk: "Фармацевт", ukF: "Фармацевтка", ben: "Needs a medicine qualification. A counter of medicines that are often not there.", buk: "Потрібна медична освіта. Прилавок з ліками, яких часто немає." },
  { id: "electrician", monthly: 4600, smarts: 40, danger: true, en: "Electrician", uk: "Електрик", ben: "Wiring in buildings that are not always standing.", buk: "Проводка в будинках, які не завжди стоять." },
  { id: "programmer", monthly: 8400, smarts: 74, needs: "uni", major: "computer", edu: true, en: "Programmer", uk: "Програміст", ukF: "Програмістка", ben: "Needs a computer degree. Rare work, real money, if someone in the city still pays for it.", buk: "Потрібен диплом з комп'ютерів. Рідкісна робота, справжні гроші, якщо в місті ще є кому за це платити." },
  { id: "doctor", monthly: 5600, smarts: 66, needs: "uni", major: "medicine", edu: true, en: "Doctor", uk: "Лікар", ukF: "Лікарка", ben: "Needs a medicine degree. The hospital will use you.", buk: "Потрібен медичний диплом. Лікарня вас використає." },
  { id: "dentist", monthly: 6100, smarts: 64, needs: "uni", major: "medicine", edu: true, en: "Dentist", uk: "Стоматолог", ukF: "Стоматологиня", ben: "Needs a medicine degree. A chair, a drill, and people who waited too long.", buk: "Потрібен медичний диплом. Крісло, бор, і люди, які чекали задовго." },
  { id: "engineer", monthly: 6400, smarts: 50, needs: "uni", major: "engineering", edu: true, en: "Engineer", uk: "Інженер", ukF: "Інженерка", ben: "Needs an engineering degree. Plants, sites, and drawings nobody can afford to build.", buk: "Потрібен інженерний диплом. Заводи, майданчики, і креслення, які нікому будувати." },
  { id: "architect", monthly: 6000, smarts: 54, needs: "uni", major: "engineering", edu: true, en: "Architect", uk: "Архітектор", ukF: "Архітекторка", ben: "Needs an engineering degree. Drawings for rooms that may not be built this year.", buk: "Потрібен інженерний диплом. Креслення кімнат, які цього року можуть не збудувати." },
  { id: "lawyer", monthly: 5900, smarts: 48, needs: "uni", major: "law", edu: true, en: "Lawyer", uk: "Юрист", ukF: "Юристка", ben: "Needs a law degree. Paper that decides who keeps a flat.", buk: "Потрібен юридичний диплом. Папір, який вирішує, хто лишає квартиру." },
  { id: "economist", monthly: 5200, smarts: 56, needs: "uni", major: "economics", edu: true, en: "Economist", uk: "Економіст", ukF: "Економістка", ben: "Needs an economics degree. Figures for a city whose prices change with the checkpoint.", buk: "Потрібен економічний диплом. Цифри для міста, де ціни змінюються разом із блокпостом." },
  { id: "banker", monthly: 5800, smarts: 52, needs: "uni", major: "economics", edu: true, en: "Bank clerk", uk: "Банківський працівник", ukF: "Банківська працівниця", ben: "Needs an economics degree. Queues, cash, and the day the bank does not open.", buk: "Потрібен економічний диплом. Черги, готівка, і день, коли банк не відчиняється." },
  { id: "translator", monthly: 3600, smarts: 50, needs: "uni", major: "languages", edu: true, en: "Translator", uk: "Перекладач", ukF: "Перекладачка", ben: "Needs a languages degree. Two languages, and the sentence between them.", buk: "Потрібен мовний диплом. Дві мови, і речення між ними." },
  { id: "lecturer", monthly: 4000, smarts: 60, edu: true, en: "Lecturer", uk: "Викладач", ukF: "Викладачка", ben: "Needs any degree. A classroom of adults who may not come back next month.", buk: "Потрібен будь-який диплом. Клас дорослих, які наступного місяця можуть не прийти." },
  { id: "scientist", monthly: 5000, smarts: 64, needs: "uni", major: "engineering", edu: true, en: "Lab technician", uk: "Лаборант", ukF: "Лаборантка", ben: "Needs an engineering degree. Samples, a bench, and equipment that is hard to replace.", buk: "Потрібен інженерний диплом. Проби, стіл, і обладнання, яке важко замінити." },
  { id: "official", monthly: 4300, smarts: 46, edu: true, en: "Civil servant", uk: "Чиновник", ukF: "Чиновниця", ben: "Needs any degree. A window, a queue, and a stamp.", buk: "Потрібен будь-який диплом. Вікно, черга, і печатка." },
  { id: "student", monthly: 900, fee: 16000, smarts: 0, en: "University", uk: "Університет", ben: "Four years. Chosen from Study, not from this list.", buk: "Чотири роки. Обирається в Навчанні, не в цьому списку." },
  { id: "admin", monthly: 5400, smarts: 30, needs: "occupation", en: "Occupation office", uk: "Окупаційна адміністрація", ben: "You stamp papers for the people who hold the city. The wage is high. Your name is on their list, and on everyone else's.", buk: "Ви ставите печатки тим, хто тримає місто. Плата висока. Ваше прізвище в їхньому списку. І в усіх інших." },
  { id: "volunteer", monthly: 1800, smarts: 0, danger: true, needs: "ua-force", en: "Volunteer battalion", uk: "Добровольчий батальйон", ben: "2014. A rifle, a donated vest, almost no pay. You can die in the first month.", buk: "2014-й. Рушниця, чужий бронежилет, майже без грошей. Можна загинути в перший місяць." },
  { id: "uaf", monthly: 5200, smarts: 0, danger: true, needs: "ua-force", en: "Ukrainian army", uk: "Збройні сили України", ben: "A contract. The front is the job. The wage arrives. So do the burials.", buk: "Контракт. Фронт — це робота. Зарплата приходить. І поховання теж." },
  { id: "tdf", monthly: 3600, smarts: 0, danger: true, needs: "ua-force", en: "Territorial defence", uk: "Тероборона", ben: "Your own city, a checkpoint, a rifle. Not the rear, even when they call it that.", buk: "Своє місто, блокпост, рушниця. Це не тил, навіть якщо його так називають." },
  { id: "milmedic", monthly: 4400, smarts: 40, danger: true, needs: "ua-force", en: "Military medic", uk: "Військовий медик", ukF: "Військова медикиня", ben: "You treat people at a unit. The shells do not care that you are not infantry.", buk: "Лікуєте людей у підрозділі. Снарядам байдуже, що ви не піхота." },
  { id: "mildriver", monthly: 4000, smarts: 10, danger: true, needs: "ua-force", en: "Military driver", uk: "Військовий водій", ukF: "Військова водійка", ben: "Roads, fuel, and the chance the road is no longer there.", buk: "Дороги, пальне, і шанс, що дороги вже немає." },
  { id: "occforce", monthly: 6400, smarts: 0, danger: true, needs: "occ-force", en: "Occupation forces", uk: "Окупаційні війська", ben: "The armed men who hold Donetsk. High pay. A high chance you do not come home. Everyone will know which side you took.", buk: "Озброєні люди, які тримають Донецьк. Висока плата. Високий шанс не повернутися. Усі знатимуть, на чиєму ви боці." },
];

export const CLUBS: { id: ClubId; dues: number; sport: boolean; en: string; uk: string; ben: string; buk: string }[] = [
  { id: "football", dues: 900, sport: true, en: "Football", uk: "Футбол", ben: "Sunday games. A ball, mud, and whoever still shows up.", buk: "Недільні ігри. М'яч, багнюка, і ті, хто ще приходить." },
  { id: "boxing", dues: 1200, sport: true, en: "Boxing", uk: "Бокс", ben: "A gym that smells of sweat. You will be hit.", buk: "Зал, де пахне потом. Вас битимуть." },
  { id: "running", dues: 400, sport: true, en: "Running", uk: "Біг", ben: "Morning laps. Cheap. Hard on the knees.", buk: "Ранкові кола. Дешево. Важко для колін." },
  { id: "gym", dues: 1900, sport: true, en: "Gym", uk: "Тренажерний зал", ben: "Weights, a fee, a mirror.", buk: "Вага, внесок, дзеркало." },
  { id: "volleyball", dues: 700, sport: true, en: "Volleyball", uk: "Волейбол", ben: "An evening hall, if the hall is still standing.", buk: "Вечірній зал, якщо зал ще стоїть." },
  { id: "basketball", dues: 800, sport: true, en: "Basketball", uk: "Баскетбол", ben: "A hard floor and whoever still has the key to the gym.", buk: "Тверда підлога і той, у кого ще є ключ від залу." },
  { id: "swimming", dues: 1100, sport: true, en: "Swimming", uk: "Плавання", ben: "A pool, when the pool has water.", buk: "Басейн, коли в басейні є вода." },
  { id: "chess", dues: 300, sport: false, en: "Chess", uk: "Шахи", ben: "A quiet room and people who take the game too seriously.", buk: "Тиха кімната і люди, які ставляться до гри занадто серйозно." },
  { id: "library", dues: 200, sport: false, en: "Library circle", uk: "Бібліотечне коло", ben: "Books, if they have not been taken off the shelf.", buk: "Книжки, якщо їх ще не зняли з полиці." },
  { id: "choir", dues: 250, sport: false, en: "Choir", uk: "Хор", ben: "One evening a week. You sing. It is not a fix.", buk: "Один вечір на тиждень. Ви співаєте. Це нічого не лагодить." },
];

export const ACTIVITIES: { id: string; group: "study" | "self" | "people" | "money" | "city" | "boost" | "school"; en: string; uk: string; den: string; duk: string }[] = [
  { id: "study", group: "study", en: "Study", uk: "Вчитися", den: "An hour with the subject. Smarts go up. Less, the more you repeat it.", duk: "Година з предметом. Розум росте. Менше, якщо повторювати." },
  { id: "read", group: "study", en: "Read", uk: "Читати", den: "Not for an exam. Just the page.", duk: "Не для іспиту. Просто сторінка." },
  { id: "write", group: "study", en: "Write it down", uk: "Записати", den: "A page about the month.", duk: "Сторінка про місяць." },
  { id: "language", group: "study", en: "Practise a language", uk: "Практикувати мову", den: "Ukrainian, Russian, English. Whichever the street is not speaking.", duk: "Українська, російська, англійська. Та, якою вулиця зараз не говорить." },
  { id: "exam", group: "study", en: "Cram", uk: "Зубрити", den: "A hard evening. It sticks less each time you repeat it.", duk: "Важкий вечір. Щоразу лишається менше." },
  { id: "train", group: "self", en: "Train", uk: "Тренуватися", den: "A sport, if you are in a club. Otherwise the floor of the room.", duk: "Спорт, якщо ви в секції. Інакше підлога кімнати." },
  { id: "walk", group: "self", en: "Walk", uk: "Пройтися", den: "Around the block. The street is not safe.", duk: "Навколо кварталу. На вулиці небезпечно." },
  { id: "clinic", group: "self", en: "Clinic", uk: "Поліклініка", den: "Costs 2,000. Health comes back, if they have what you need.", duk: "Коштує 2 000. Здоров'я повертається, якщо в них є те, що вам треба." },
  { id: "rest", group: "self", en: "Stay in", uk: "Сидіти вдома", den: "Eat what you have. Sleep. See nobody.", duk: "Їсте те, що є. Спите. Нікого не бачите." },
  { id: "cook", group: "self", en: "Cook a meal", uk: "Зварити їжу", den: "Costs 400. Better than bread and tea.", duk: "Коштує 400. Краще, ніж хліб і чай." },
  { id: "haircut", group: "self", en: "Get a haircut", uk: "Підстригтися", den: "Costs 300. You look a little more like yourself.", duk: "Коштує 300. Ви трохи більше схожі на себе." },
  { id: "wash", group: "self", en: "Wash properly", uk: "Нормально помитися", den: "Hot water, if the tap gives it.", duk: "Гаряча вода, якщо кран її дає." },
  { id: "sew", group: "self", en: "Mend your clothes", uk: "Зашити одяг", den: "A needle. The same shirt lasts another month.", duk: "Голка. Та сама сорочка тримається ще місяць." },
  { id: "medicine", group: "self", en: "Buy medicine", uk: "Купити ліки", den: "Costs 800, if the pharmacy has them.", duk: "Коштує 800, якщо в аптеці вони є." },
  { id: "befriend", group: "people", en: "Look for a friend", uk: "Шукати друга", den: "Not a date. Someone to know by name.", duk: "Не побачення. Хтось, кого знати на ім'я." },
  { id: "neighbour", group: "people", en: "Knock on a neighbour", uk: "Постукати до сусіда", den: "The person on the other side of the wall.", duk: "Людина по той бік стіни." },
  { id: "letter", group: "people", en: "Write a letter", uk: "Написати листа", den: "To someone you already know.", duk: "Комусь, кого ви вже знаєте." },
  { id: "go-out", group: "people", en: "Go out", uk: "Вийти в місто", den: "Spend a little. You might meet someone. The street is not safe.", duk: "Витрачаєте трохи. Можете когось зустріти. На вулиці небезпечно." },
  { id: "date", group: "people", en: "Look for a date", uk: "Шукати побачення", den: "One person. They can say no.", duk: "Одна людина. Вона може відмовити." },
  { id: "club", group: "people", en: "Go to your club", uk: "Піти в секцію", den: "Only if you have joined one.", duk: "Лише якщо ви вже записані." },
  { id: "market", group: "money", en: "Sell on the side", uk: "Продати з рук", den: "Twice a month it can pay. After that the street is done with you.", duk: "Двічі на місяць може принести гроші. Далі вулиця з вами закінчила." },
  { id: "oddjob", group: "money", en: "Day labour", uk: "Поденна робота", den: "Unload, sweep, carry. Twice a month.", duk: "Розвантажити, підмести, понести. Двічі на місяць." },
  { id: "tutor", group: "money", en: "Tutor for pay", uk: "Давати уроки", den: "If you know enough. Twice a month.", duk: "Якщо знаєте достатньо. Двічі на місяць." },
  { id: "queue", group: "money", en: "Queue for food", uk: "Стояти за їжею", den: "Bread, water, oil.", duk: "Хліб, вода, олія." },
  { id: "overtime", group: "money", en: "Work extra", uk: "Працювати додатково", den: "If you have a job. Twice a month, then they stop asking.", duk: "Якщо є робота. Двічі на місяць, далі не просять." },
  { id: "papers", group: "city", en: "Sort your papers", uk: "Розібратися з документами", den: "Costs 2,500. A Ukrainian passport that still works.", duk: "Коштує 2 500. Український паспорт, який ще діє." },
  { id: "pray", group: "city", en: "Go to church", uk: "Піти до церкви", den: "An hour. Some months the door is shut.", duk: "Година. Деякі місяці двері зачинені." },
  { id: "hide", group: "city", en: "Keep your head down", uk: "Не висовуватися", den: "Stay off the main streets.", duk: "Не виходити на головні вулиці." },
  { id: "news", group: "city", en: "Listen to the news", uk: "Слухати новини", den: "The radio, or a neighbour.", duk: "Радіо або сусід." },
  { id: "square", group: "city", en: "Go to the square", uk: "Піти на площу", den: "A crowd. In this city that can become a list.", duk: "Натовп. У цьому місті це може стати списком." },
  { id: "fix", group: "city", en: "Mend the room", uk: "Полагодити кімнату", den: "Tape, a nail, a bucket. The flat holds a little longer.", duk: "Скотч, цвях, відро. Квартира тримається трохи довше." },
  { id: "prepare", group: "city", en: "Clear a basement corner", uk: "Звільнити кут у підвалі", den: "Costs 600. The next time something falls, you already know the way down.", duk: "Коштує 600. Коли наступного разу щось впаде, дорога вниз уже відома." },
  { id: "leave", group: "city", en: "Try to leave", uk: "Спробувати виїхати", den: "A train, a car, or a checkpoint. You choose the route. Most attempts fail.", duk: "Поїзд, машина або блокпост. Маршрут обираєте ви. Більшість спроб зривається." },
  { id: "play", group: "self", en: "Play", uk: "Гратися", den: "For a child. An hour that is not the war.", duk: "Для дитини. Година, яка не є війною." },
  { id: "nap", group: "self", en: "Nap", uk: "Поспати", den: "You are small. Sleep is the work.", duk: "Ви ще малі. Сон — це робота." },
  { id: "homework", group: "study", en: "Homework", uk: "Домашнє завдання", den: "School work at the kitchen table.", duk: "Шкільне завдання за кухонним столом." },
  { id: "chores", group: "self", en: "Help at home", uk: "Допомогти вдома", den: "Dishes, a floor, a younger quiet.", duk: "Посуд, підлога, тиша для менших." },
  { id: "gym", group: "boost", en: "Gym", uk: "Зал", den: "Health and a little looks. You pay for the month.", duk: "Здоров'я і трохи зовнішності. Платите за місяць." },
  { id: "books", group: "boost", en: "Buy books and study", uk: "Купити книжки і вчити", den: "Smarts. Costs money. It sticks.", duk: "Розум. Коштує грошей. Лишається." },
  { id: "classes", group: "boost", en: "Evening classes", uk: "Вечірні курси", den: "A paid course. Smarts go up faster than a library book.", duk: "Платний курс. Розум росте швидше, ніж від бібліотеки." },
  { id: "therapy", group: "boost", en: "See a therapist", uk: "Піти до психолога", den: "Happiness. Not cheap, and not a cure for the war.", duk: "Настрій. Не дешево, і це не ліки від війни." },
  { id: "dentist", group: "boost", en: "Dentist", uk: "Стоматолог", den: "Looks. Expensive. From 18.", duk: "Зовнішність. Дорого. З 18." },
  { id: "surgery", group: "boost", en: "Plastic surgery", uk: "Пластична операція", den: "Looks, a lot. Costs many months of wages. It can go wrong.", duk: "Зовнішність, сильно. Коштує багато місяців зарплати. Може піти не так." },
  { id: "pill", group: "self", en: "Birth control", uk: "Контрацепція", den: "Go on it, or stop. It is not perfect.", duk: "Почати або припинити. Це не ідеально." },
  { id: "draw", group: "self", en: "Draw", uk: "Малювати", den: "For a small child. Paper, if there is paper.", duk: "Для малої дитини. Папір, якщо він є." },
  { id: "story", group: "self", en: "A story", uk: "Казка", den: "Someone reads, or you tell one.", duk: "Хтось читає, або ви розповідаєте." },
  { id: "yard", group: "self", en: "The yard", uk: "Двір", den: "The step, the sand, an adult in the doorway.", duk: "Східці, пісок, дорослий у дверях." },
  { id: "classmate", group: "school", en: "Sit with a classmate", uk: "Сидіти з однокласником", den: "The person in the next seat. Talk, share lunch, or stay quiet.", duk: "Людина за сусідньою партою. Говорити, поділитися обідом або мовчати." },
  { id: "teacher", group: "school", en: "After class", uk: "Після уроку", den: "Ask the teacher, argue the lesson, or pack your bag.", duk: "Спитати вчителя, сперечатися з уроком або зібрати рюкзак." },
  { id: "recess", group: "school", en: "Recess", uk: "Перерва", den: "The yard between lessons.", duk: "Двір між уроками." },
  { id: "skip", group: "school", en: "The next lesson", uk: "Наступний урок", den: "Go in, skip it, or hide.", duk: "Зайти, прогуляти або сховатися." },
  { id: "examday", group: "school", en: "A test", uk: "Контрольна", den: "Answer it, copy, or hand it in blank.", duk: "Писати, списувати або здати порожню." },
  { id: "corridor", group: "school", en: "The corridor", uk: "Коридор", den: "Someone is waiting where the teacher cannot see.", duk: "Хтось чекає там, де вчитель не бачить." },
  { id: "assembly", group: "school", en: "Morning line", uk: "Лінійка", den: "You stand in the yard before lessons.", duk: "Ви стоїте у дворі перед уроками." },
  { id: "schoollib", group: "school", en: "School library", uk: "Шкільна бібліотека", den: "Read, hide from a lesson, or help put books back.", duk: "Читати, сховатися від уроку або розставити книжки." },
  { id: "canteen", group: "school", en: "School lunch", uk: "Шкільний обід", den: "Eat it, give it away, or skip it.", duk: "З'їсти, віддати або не брати." },
  { id: "detention", group: "school", en: "Kept after school", uk: "Залишили після уроків", den: "Sit it, sneak out, or do the extra work.", duk: "Сидіти, втекти або зробити додаткове." },
  { id: "concert", group: "school", en: "School concert", uk: "Шкільний концерт", den: "Sing, sit in the hall, or refuse.", duk: "Співати, сидіти в залі або відмовитися." },
  { id: "walkhome", group: "school", en: "Walk home from school", uk: "Іти зі школи", den: "With someone, alone, or the long way.", duk: "З кимось, самим або довшою дорогою." },
];

const FIRST_W_EN = ["Olena", "Natalia", "Iryna", "Tetiana", "Anna", "Maria", "Kateryna", "Yulia", "Viktoria", "Alina", "Daria", "Anastasia", "Halyna", "Oksana", "Olga", "Vera", "Sofia", "Polina", "Yana", "Lana"];
const FIRST_M_EN = ["Oleksandr", "Dmytro", "Andrii", "Serhii", "Ivan", "Mykola", "Viktor", "Artem", "Maksym", "Vladyslav", "Denys", "Pavlo", "Yurii", "Roman", "Bohdan", "Ihor", "Oleksii", "Nazar", "Taras", "Marko"];
const LAST_EN = ["Bondarenko", "Shevchenko", "Kovalenko", "Boyko", "Tkachenko", "Kravchenko", "Melnyk", "Shevchuk", "Marchenko", "Savchenko", "Petrenko", "Moroz", "Lysenko", "Pavlenko", "Rudenko", "Ivanov", "Kuznetsov", "Volkov", "Sokolov", "Orlov"];
const FIRST_W_UK = ["Олена", "Наталія", "Ірина", "Тетяна", "Анна", "Марія", "Катерина", "Юлія", "Вікторія", "Аліна", "Дарія", "Анастасія", "Галина", "Оксана", "Ольга", "Віра", "Софія", "Поліна", "Яна", "Лана"];
const FIRST_M_UK = ["Олександр", "Дмитро", "Андрій", "Сергій", "Іван", "Микола", "Віктор", "Артем", "Максим", "Владислав", "Денис", "Павло", "Юрій", "Роман", "Богдан", "Ігор", "Олексій", "Назар", "Тарас", "Марко"];
const LAST_UK = ["Бондаренко", "Шевченко", "Коваленко", "Бойко", "Ткаченко", "Кравченко", "Мельник", "Шевчук", "Марченко", "Савченко", "Петренко", "Мороз", "Лисенко", "Павленко", "Руденко", "Іванов", "Кузнєцов", "Волков", "Соколов", "Орлов"];
const FIRST_W_RU = ["Anna", "Maria", "Elena", "Olga", "Natalia", "Irina", "Svetlana", "Tatiana", "Yulia", "Daria", "Ekaterina", "Anastasia", "Polina", "Vera", "Sofia", "Ksenia", "Galina", "Larisa", "Alina", "Valentina"];
const FIRST_M_RU = ["Aleksandr", "Dmitri", "Sergei", "Andrei", "Ivan", "Nikolai", "Viktor", "Artem", "Maxim", "Vladislav", "Denis", "Pavel", "Yuri", "Roman", "Igor", "Alexei", "Mikhail", "Vladimir", "Oleg", "Kirill"];
const LAST_RU = ["Ivanov", "Petrov", "Sokolov", "Volkov", "Kuznetsov", "Smirnov", "Popov", "Lebedev", "Novikov", "Morozov", "Orlov", "Fedorov", "Mikhailov", "Vasiliev", "Pavlov", "Semenov", "Golubev", "Vinogradov", "Bogdanov", "Zaitsev"];
const FIRST_W_PL = ["Anna", "Maria", "Katarzyna", "Agnieszka", "Magdalena", "Joanna", "Aleksandra", "Monika", "Ewa", "Marta", "Natalia", "Barbara", "Dorota", "Karolina", "Paulina", "Justyna", "Weronika", "Zofia", "Helena", "Beata"];
const FIRST_M_PL = ["Piotr", "Krzysztof", "Andrzej", "Tomasz", "Pawel", "Marcin", "Michal", "Jakub", "Adam", "Lukasz", "Mateusz", "Wojciech", "Rafal", "Grzegorz", "Jan", "Marek", "Dawid", "Kamil", "Bartosz", "Maciej"];
const LAST_PL = ["Kowalski", "Wisniewski", "Wojcik", "Kaminski", "Lewandowski", "Zielinski", "Szymanski", "Wozniak", "Dabrowski", "Kozlowski", "Jankowski", "Mazur", "Krawczyk", "Kaczmarek", "Piotrowski", "Grabowski", "Nowak", "Pawlak", "Michalski", "Adamczyk"];
const FIRST_W_DE = ["Anna", "Maria", "Lena", "Sophie", "Emma", "Hannah", "Laura", "Julia", "Sarah", "Lisa", "Katharina", "Johanna", "Clara", "Marie", "Greta", "Nina", "Petra", "Monika", "Sabine", "Heike"];
const FIRST_M_DE = ["Lukas", "Finn", "Leon", "Paul", "Jonas", "Luis", "Max", "Tim", "Jan", "Felix", "David", "Moritz", "Niklas", "Tom", "Erik", "Stefan", "Markus", "Andreas", "Thomas", "Klaus"];
const LAST_DE = ["Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann", "Schäfer", "Koch", "Bauer", "Richter", "Klein", "Wolf", "Schröder", "Neumann", "Schwarz", "Zimmermann"];
const FIRST_W_GB = ["Emma", "Olivia", "Sophie", "Charlotte", "Amelia", "Grace", "Hannah", "Emily", "Lucy", "Jessica", "Megan", "Chloe", "Lauren", "Katie", "Sarah", "Rachel", "Natalie", "Rebecca", "Alice", "Eleanor"];
const FIRST_M_GB = ["James", "Oliver", "Jack", "Harry", "George", "Thomas", "William", "Daniel", "Samuel", "Joseph", "Charlie", "Joshua", "Matthew", "Ben", "Adam", "Luke", "Ryan", "Callum", "Liam", "Nathan"];
const LAST_GB = ["Smith", "Jones", "Taylor", "Brown", "Williams", "Wilson", "Johnson", "Davies", "Robinson", "Wright", "Thompson", "Evans", "Walker", "White", "Roberts", "Green", "Hall", "Wood", "Harris", "Clark"];
const FIRST_W_CZ = ["Tereza", "Eliška", "Adéla", "Karolína", "Natálie", "Barbora", "Kristýna", "Lucie", "Veronika", "Petra", "Jana", "Eva", "Hana", "Alena", "Martina", "Lenka", "Kateřina", "Markéta", "Anna", "Marie"];
const FIRST_M_CZ = ["Jakub", "Jan", "Tomáš", "Adam", "Ondřej", "Vojtěch", "Filip", "Matyáš", "Lukáš", "Martin", "Petr", "Jiří", "David", "Michal", "Pavel", "Marek", "Daniel", "Václav", "Karel", "Josef"];
const LAST_CZ = ["Novák", "Svoboda", "Novotný", "Dvořák", "Černý", "Procházka", "Kučera", "Veselý", "Horáček", "Němec", "Marek", "Pokorný", "Pospíšil", "Hájek", "Jelínek", "Král", "Růžička", "Beneš", "Fiala", "Sedláček"];

function pickFrom(list: string[], n: number) {
  return list[Math.floor(n * list.length) % list.length];
}
function genderedLast(gender: Gender, last: string, kind: "pl" | "cz" | "ru" | "ua" | "de" | "gb") {
  if (kind === "de" || kind === "gb") return last;
  if (kind === "pl") {
    if (gender === "woman" && /ski$/.test(last)) return last.slice(0, -1) + "a";
    if (gender === "woman" && /cki$/.test(last)) return last.slice(0, -1) + "a";
    return last;
  }
  if (kind === "cz") return gender === "woman" ? `${last}ová` : last;
  return lastNameFor(gender, last);
}
function pickName(life: Life, gender: Gender): { life: Life; first: string; last: string; nation: Nation } {
  let s = life;
  let r = roll(s);
  s = r.life;
  const abroad = s.place === "Poland" || s.place === "Germany" || s.place === "Czechia" || s.place === "England" || s.place === "Russia";
  const immigrant = abroad && s.place !== "Russia" && r.n < 0.12;
  r = roll(s);
  s = r.life;
  const fromRu = immigrant && r.n < 0.5;
  const uk = s.lang === "uk" && (s.place === "Donetsk" || s.place === "Dnipro" || s.place === "Kyiv" || s.place === "Kharkiv" || s.place === "Lviv" || s.place === "Mariupol" || s.place === "Russia");
  let kind: "ua" | "ru" | "pl" | "de" | "cz" | "gb" = "ua";
  if (immigrant) kind = fromRu ? "ru" : "ua";
  else if (s.place === "Russia") kind = "ru";
  else if (s.place === "Poland") kind = "pl";
  else if (s.place === "Germany") kind = "de";
  else if (s.place === "Czechia") kind = "cz";
  else if (s.place === "England") kind = "gb";
  const women = kind === "ru" ? FIRST_W_RU : kind === "pl" ? FIRST_W_PL : kind === "de" ? FIRST_W_DE : kind === "cz" ? FIRST_W_CZ : kind === "gb" ? FIRST_W_GB : uk ? FIRST_W_UK : FIRST_W_EN;
  const men = kind === "ru" ? FIRST_M_RU : kind === "pl" ? FIRST_M_PL : kind === "de" ? FIRST_M_DE : kind === "cz" ? FIRST_M_CZ : kind === "gb" ? FIRST_M_GB : uk ? FIRST_M_UK : FIRST_M_EN;
  const lasts = kind === "ru" ? LAST_RU : kind === "pl" ? LAST_PL : kind === "de" ? LAST_DE : kind === "cz" ? LAST_CZ : kind === "gb" ? LAST_GB : uk ? LAST_UK : LAST_EN;
  r = roll(s); s = r.life;
  const first = pickFrom(gender === "woman" ? women : men, r.n);
  r = roll(s); s = r.life;
  const last = genderedLast(gender, pickFrom(lasts, r.n), kind);
  const nation: Nation = kind === "ua" ? "ua" : kind === "ru" ? "ru" : kind === "pl" ? "pl" : kind === "de" ? "de" : kind === "gb" ? "gb" : "cz";
  return { life: s, first, last, nation };
}

export function textOf(lang: Lang, s: Bi) {
  return lang === "uk" ? s.uk : s.en;
}

export function jobName(id: JobId | string, lang: Lang, gender: Gender = "man") {
  if (id === "school") return tx(lang, "School", "Школа");
  if (id === "child") return tx(lang, "At home", "Вдома");
  const j = JOBS.find((x) => x.id === id);
  if (!j) return id === "none" ? tx(lang, "No job", "Без роботи") : tx(lang, "at home", "вдома");
  if (lang === "uk" && gender === "woman" && j.ukF) return j.ukF;
  return lang === "uk" ? j.uk : j.en;
}

export function personWork(job: string, lang: Lang, gender: Gender, age = 40) {
  const years = Number(age);
  const adult = !Number.isFinite(years) || years >= 18;
  if (!adult && years < 2) return tx(lang, "a baby", "немовля");
  if (!adult && years < 5) return tx(lang, "a toddler", gender === "woman" ? "маленька" : "маленький");
  if (adult) {
    if (job === "school" || job === "child" || job === "none") return tx(lang, "not working", "не працює");
    if (job === "home") return tx(lang, "at home", "вдома");
    return jobName(job, lang, gender);
  }
  if (job === "school" || job === "child" || job === "home" || job === "none") {
    if (years < 13) return tx(lang, "a child", "дитина");
    return tx(lang, gender === "woman" ? "a teenage girl" : "a teenage boy", gender === "woman" ? "дівчина" : "хлопець");
  }
  return jobName(job, lang, gender);
}

export function subj(g: Gender, lang: Lang = "en") {
  return lang === "uk" ? (g === "woman" ? "вона" : "він") : g === "woman" ? "she" : "he";
}
export function obj(g: Gender, lang: Lang = "en") {
  return lang === "uk" ? (g === "woman" ? "її" : "його") : g === "woman" ? "her" : "him";
}
function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function was(g: Gender) {
  return g === "woman" ? "була" : "був";
}
function came(g: Gender) {
  return g === "woman" ? "повернулася" : "повернувся";
}

export function fullName(p: { first: string; last: string }) {
  return `${p.first} ${p.last}`.trim();
}

export const PART_TIME: JobId[] = ["cleaner", "cook", "shop", "market", "waiter", "hairdresser", "post", "warehouse", "courier", "baker", "nanny", "farm"];

export function wageFactor(place: Place, year: number, jobId: string) {
  if (jobId === "student") return 1;
  if (place === "Donetsk" && year >= 2015 && jobId !== "admin" && jobId !== "occforce") return 0.82;
  return 1;
}

function localAverage(place: Place, year: number) {
  const i = Math.max(0, Math.min(9, year - 2014));
  const ua = [3500, 4200, 5200, 7100, 8900, 10500, 11600, 14000, 14800, 17400];
  const don = [3500, 12000, 14000, 16000, 18000, 20000, 23000, 26000, 32000, 35000];
  const pl = [3700, 3900, 4100, 4300, 4600, 4900, 5200, 5700, 6500, 7200];
  const de = [2800, 2900, 3000, 3100, 3200, 3300, 3400, 3500, 3700, 3900];
  const cz = [25000, 26500, 28000, 30000, 32000, 34500, 36000, 38000, 41000, 44000];
  const gb = [2200, 2280, 2340, 2400, 2480, 2560, 2650, 2780, 3000, 3200];
  const ru = [32000, 34000, 36700, 39100, 43700, 47800, 51300, 57200, 65000, 74000];
  if (place === "Germany") return de[i];
  if (place === "Poland") return pl[i];
  if (place === "Czechia") return cz[i];
  if (place === "England") return gb[i];
  if (place === "Russia") return ru[i];
  if (place === "Donetsk" && year >= 2015) return don[i];
  return ua[i];
}

export function price(life: Life, share: number) {
  return Math.max(1, Math.round(localAverage(life.place, life.year) * share));
}

const COST_SHARE: Record<string, number> = {
  dentist: 2.4,
  classes: 0.8,
  therapy: 0.7,
  books: 0.25,
  gym: 0.35,
  pill: 0.18,
  haircut: 0.08,
  medicine: 0.18,
  cook: 0.12,
  clinic: 0.45,
};
const COST_FLAT: Record<string, number> = { papers: 2500, prepare: 600, "go-out": 500 };

export function activityCost(life: Life, id: string, mode = "go") {
  if (id === "pill" && life.player.gender !== "woman") return 0;
  if (id === "haircut" && mode === "restyle") return price(life, 0.12);
  if (id in COST_SHARE) return price(life, COST_SHARE[id]);
  if (id in COST_FLAT) return COST_FLAT[id];
  return 0;
}

export const CITIES: { id: string; place: Place; en: string; uk: string; cost: number }[] = [
  { id: "Donetsk", place: "Donetsk", en: "Donetsk", uk: "Донецьк", cost: 1 },
  { id: "Dnipro", place: "Dnipro", en: "Dnipro", uk: "Дніпро", cost: 1.15 },
  { id: "Kyiv", place: "Kyiv", en: "Kyiv", uk: "Київ", cost: 2.15 },
  { id: "Kharkiv", place: "Kharkiv", en: "Kharkiv", uk: "Харків", cost: 1.2 },
  { id: "Lviv", place: "Lviv", en: "Lviv", uk: "Львів", cost: 1.65 },
  { id: "Mariupol", place: "Mariupol", en: "Mariupol", uk: "Маріуполь", cost: 0.9 },
  { id: "odesa", place: "Odesa", en: "Odesa", uk: "Одеса", cost: 1.35 },
  { id: "zaporizhzhia", place: "Zaporizhzhia", en: "Zaporizhzhia", uk: "Запоріжжя", cost: 0.95 },
  { id: "vinnytsia", place: "Vinnytsia", en: "Vinnytsia", uk: "Вінниця", cost: 1.05 },
  { id: "chernihiv", place: "Chernihiv", en: "Chernihiv", uk: "Чернігів", cost: 0.9 },
  { id: "uzhhorod", place: "Uzhhorod", en: "Uzhhorod", uk: "Ужгород", cost: 1.1 },
  { id: "rostov", place: "Russia", en: "Rostov-on-Don", uk: "Ростов-на-Дону", cost: 0.82 },
  { id: "taganrog", place: "Russia", en: "Taganrog", uk: "Таганрог", cost: 0.68 },
  { id: "belgorod", place: "Russia", en: "Belgorod", uk: "Бєлгород", cost: 0.7 },
  { id: "moscow", place: "Russia", en: "Moscow", uk: "Москва", cost: 2.7 },
  { id: "spb", place: "Russia", en: "Saint Petersburg", uk: "Санкт-Петербург", cost: 2.1 },
  { id: "voronezh", place: "Russia", en: "Voronezh", uk: "Воронеж", cost: 0.75 },
  { id: "krasnodar", place: "Russia", en: "Krasnodar", uk: "Краснодар", cost: 0.95 },
  { id: "rzeszow", place: "Poland", en: "Rzeszow", uk: "Ряшів", cost: 0.82 },
  { id: "krakow", place: "Poland", en: "Krakow", uk: "Краків", cost: 1.2 },
  { id: "warsaw", place: "Poland", en: "Warsaw", uk: "Варшава", cost: 1.5 },
  { id: "wroclaw", place: "Poland", en: "Wroclaw", uk: "Вроцлав", cost: 1.15 },
  { id: "gdansk", place: "Poland", en: "Gdansk", uk: "Гданськ", cost: 1.25 },
  { id: "poznan", place: "Poland", en: "Poznan", uk: "Познань", cost: 1.15 },
  { id: "lodz", place: "Poland", en: "Lodz", uk: "Лодзь", cost: 0.95 },
  { id: "berlin", place: "Germany", en: "Berlin", uk: "Берлін", cost: 1.2 },
  { id: "hamburg", place: "Germany", en: "Hamburg", uk: "Гамбург", cost: 1.25 },
  { id: "munich", place: "Germany", en: "Munich", uk: "Мюнхен", cost: 1.7 },
  { id: "frankfurt", place: "Germany", en: "Frankfurt", uk: "Франкфурт", cost: 1.55 },
  { id: "cologne", place: "Germany", en: "Cologne", uk: "Кельн", cost: 1.35 },
  { id: "dresden", place: "Germany", en: "Dresden", uk: "Дрезден", cost: 1.1 },
  { id: "prague", place: "Czechia", en: "Prague", uk: "Прага", cost: 1.5 },
  { id: "brno", place: "Czechia", en: "Brno", uk: "Брно", cost: 1.05 },
  { id: "ostrava", place: "Czechia", en: "Ostrava", uk: "Острава", cost: 0.9 },
  { id: "london", place: "England", en: "London", uk: "Лондон", cost: 2.2 },
  { id: "leeds", place: "England", en: "Leeds", uk: "Лідс", cost: 1.05 },
  { id: "manchester", place: "England", en: "Manchester", uk: "Манчестер", cost: 1.35 },
  { id: "birmingham", place: "England", en: "Birmingham", uk: "Бірмінгем", cost: 1.15 },
  { id: "bristol", place: "England", en: "Bristol", uk: "Брістоль", cost: 1.2 },
];

export function cityLabel(id: string | undefined, lang: Lang) {
  const c = CITIES.find((x) => x.id === id);
  if (!c) return id || "";
  return lang === "uk" ? c.uk : c.en;
}

export function countryName(place: Place | undefined, lang: Lang) {
  const abroad = place === "Russia" || place === "Poland" || place === "Germany" || place === "Czechia" || place === "England";
  if (lang === "uk") {
    if (!abroad) return "Україна";
    if (place === "Russia") return "Росія";
    if (place === "Poland") return "Польща";
    if (place === "Germany") return "Німеччина";
    if (place === "England") return "Англія";
    return "Чехія";
  }
  if (!abroad) return "Ukraine";
  return place === "Russia" ? "Russia" : place === "Poland" ? "Poland" : place === "Germany" ? "Germany" : place === "England" ? "England" : "Czechia";
}

export function placeLine(city: string | undefined, place: Place | undefined, lang: Lang) {
  const known = CITIES.find((x) => x.id === city);
  const where = place || known?.place;
  const cityName = cityLabel(city || where, lang);
  const country = countryName(where, lang);
  if (!cityName) return country;
  return `${cityName}, ${country}`;
}

export function hereName(life: { city?: string; place: Place }, lang: Lang) {
  return placeLine(life.city || life.place, life.place, lang);
}

export function livesIn(p: { city?: string; place?: Place }, lang: Lang) {
  const known = CITIES.find((x) => x.id === p.city);
  return placeLine(p.city || p.place || "Donetsk", p.place || known?.place || "Donetsk", lang);
}

export function cityFactor(life: Life) {
  const c = CITIES.find((x) => x.id === (life.city || life.place));
  let f = c?.cost ?? 1;
  if (life.place === "Donetsk" && life.year >= 2015) f *= 0.68;
  return f;
}

export const PROPERTIES: { id: string; beds: number; kind: "flat" | "penthouse" | "house"; era: "old" | "modern"; size: "small" | "medium" | "large"; months: number; en: string; uk: string }[] = [
  { id: "khrush1", beds: 1, kind: "flat", era: "old", size: "small", months: 70, en: "One-room flat", uk: "Однокімнатна" },
  { id: "panel2", beds: 2, kind: "flat", era: "old", size: "medium", months: 96, en: "Two-room panel flat", uk: "Двокімнатна панелька" },
  { id: "panel3", beds: 3, kind: "flat", era: "old", size: "large", months: 125, en: "Three-room flat", uk: "Трикімнатна" },
  { id: "new2", beds: 2, kind: "flat", era: "modern", size: "medium", months: 150, en: "New two-room flat", uk: "Нова двокімнатна" },
  { id: "new3", beds: 3, kind: "flat", era: "modern", size: "large", months: 190, en: "New three-room flat", uk: "Нова трикімнатна" },
  { id: "pent", beds: 3, kind: "penthouse", era: "modern", size: "large", months: 340, en: "Penthouse", uk: "Пентхаус" },
  { id: "cottage", beds: 3, kind: "house", era: "old", size: "small", months: 155, en: "Small house", uk: "Малий будинок" },
  { id: "house", beds: 4, kind: "house", era: "old", size: "medium", months: 220, en: "Family house", uk: "Сімейний будинок" },
  { id: "villa", beds: 5, kind: "house", era: "modern", size: "large", months: 360, en: "Large house", uk: "Великий будинок" },
];

export function propertyPrice(life: Life, id: string) {
  const p = PROPERTIES.find((x) => x.id === id);
  if (!p) return 0;
  return Math.round(localAverage(life.place, life.year) * p.months * cityFactor(life));
}

export function duesOf(life: Life, dues: number) {
  return price(life, dues / 3500);
}

export function monthlyPay(life: Life, jobId: string, part = 1) {
  if (!jobId || jobId === "none" || jobId === "school" || jobId === "child") return 0;
  const job = JOBS.find((j) => j.id === jobId);
  if (!job) return 0;
  const avg = localAverage(life.place, life.year) * wageFactor(life.place, life.year, jobId);
  if (jobId === "uaf" && life.year >= 2022 && life.place !== "Donetsk" && life.place !== "Russia") {
    return Math.round((life.year >= 2023 ? 70000 : 50000) * part);
  }
  if (jobId === "student") return Math.round(avg * 0.22 * part);
  const share = job.monthly / 3500;
  const rank = jobId === life.job && life.crew ? 1 + life.crew.rank * 0.12 : 1;
  return Math.max(0, Math.round(avg * share * part * rank));
}

export function spouseMonthly(life: Life, person?: Person | null) {
  const p = person ?? spouse(life);
  if (!p || !p.alive || p.taken || p.age < 16) return 0;
  if (p.city && life.city && p.city !== life.city) return 0;
  if (p.place && p.place !== life.place && p.city !== life.city) return 0;
  if (p.job === "home" || p.job === "none" || p.job === "school" || p.job === "child") return 0;
  return monthlyPay(life, p.job) || Math.round(localAverage(life.place, life.year) * 0.7);
}

export function salaryOf(life: Life) {
  return monthlyPay(life, life.job) * 12;
}

export function sidePayOf(life: Life) {
  if (!life.sideJob || life.sideJob === "none") return 0;
  if (life.job !== "student" && life.job !== "school") return 0;
  const part = life.job === "school" ? 0.35 : 0.45;
  return monthlyPay(life, life.sideJob, part) * 12;
}

export function rentOf(life: Life) {
  if (life.home !== "room") return 0;
  return Math.round(localAverage(life.place, life.year) * 0.28) * 12;
}

export function currency(life: Life) {
  if (life.place === "Germany") return "€";
  if (life.place === "Czechia") return "Kč";
  if (life.place === "England") return "£";
  if (life.place === "Poland") return "zł";
  if (life.place === "Russia" || (life.place === "Donetsk" && life.year >= 2015)) return "₽";
  return "₴";
}

export function moneyText(life: Life, n: number, lang: Lang = life.lang) {
  const v = Math.round(n).toLocaleString(lang === "uk" ? "uk-UA" : "en-GB");
  const c = currency(life);
  return c === "₴" ? `${v} ₴` : `${v} ${c}`;
}

export function recordDate(year: number, month = 12) {
  const m = Math.min(12, Math.max(1, month || 12));
  if (year < 2014 || (year === 2014 && m < 4)) return "2014-04-14";
  const day = new Date(year, m, 0).getDate();
  const iso = `${year}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  if (iso < "2014-04-14") return "2014-04-14";
  if (iso > "2026-12-31") return "2026-12-31";
  return iso;
}
export function deathTotal(year: number, month = 12) {
  return civilianDeaths(recordDate(year, month));
}
export function killedSinceInvasion(year: number, month = 12) {
  return invasionKilled(recordDate(year, month));
}
export function injuredSinceInvasion(year: number, month = 12) {
  return invasionInjured(recordDate(year, month));
}
export function estimatedDeaths(year: number, month = 12) {
  return estimatedKilled(recordDate(year, month));
}
export function estimatedHurt(year: number, month = 12) {
  return estimatedInjured(recordDate(year, month));
}
export function deathMonthDelta(year: number, month: number) {
  const now = deathTotal(year, month);
  const prevM = month <= 1 ? 12 : month - 1;
  const prevY = month <= 1 ? year - 1 : year;
  return Math.max(0, now - deathTotal(prevY, prevM));
}
export function childTotal(year: number, month = 12) {
  if (year < 2022 || (year === 2022 && month < 2)) return null;
  return childrenTaken(recordDate(year, month));
}
export function occupationNow(year: number, month = 12) {
  const date = recordDate(year, month);
  return {
    people: occupiedPeople(date),
    percent: occupiedPercent(date),
    forces: combatantDeaths(date),
  };
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}
function roll(life: Life) {
  const seed = (Math.imul(life.seed >>> 0, 1664525) + 1013904223) >>> 0;
  return { life: { ...life, seed }, n: seed / 4294967296 };
}
function say(life: Life, en: string, uk: string): Life {
  if (!en) return life;
  if (life.mute) return life;
  const seq = (life.logSeq ?? 0) + 1;
  return { ...life, logSeq: seq, log: [{ seq, year: life.year, month: life.month || 1, en, uk }, ...life.log].slice(0, 40) };
}
function sayPick(life: Life, lines: Bi[]): Life {
  if (!lines.length) return life;
  const r = roll(life);
  const line = lines[Math.floor(r.n * lines.length) % lines.length];
  return say(r.life, line.en, line.uk);
}
function ribbon(life: Life, en: string, uk: string): Life {
  if (life.ribbon.some((r) => r.en === en)) return life;
  return { ...life, ribbon: [...life.ribbon, { en, uk }] };
}
function seen(life: Life, id: string): Life {
  return life.seen.includes(id) ? life : { ...life, seen: [...life.seen, id] };
}
function die(life: Life, en: string, uk: string): Life {
  if (life.dead) return life;
  return say({ ...life, mute: false, dead: true, deathReason: { en, uk }, pending: null, queue: [] }, en, uk);
}
function stats(life: Life, d: { happiness?: number; health?: number; smarts?: number; looks?: number; money?: number }, death?: Bi): Life {
  const p = { ...life.player };
  if (d.happiness) p.happiness = clamp(p.happiness + d.happiness);
  if (d.health) p.health = Math.max(0, Math.min(100, Math.round(p.health + d.health)));
  if (d.smarts) p.smarts = clamp(p.smarts + d.smarts);
  if (d.looks) p.looks = clamp(p.looks + d.looks);
  if (d.money) p.money = Math.max(-25000, p.money + d.money);
  if (p.health <= 0 && death) return die({ ...life, player: { ...p, health: 0 } }, death.en, death.uk);
  if (p.health <= 0) p.health = 8;
  return { ...life, player: p };
}
function patchPerson(life: Life, id: string, fn: (p: Person) => Person): Life {
  return { ...life, people: life.people.map((p) => (p.id === id ? fn(p) : p)) };
}
const REPEATABLE = new Set(["date", "leave", "leave-city", "come-with", "road-check", "road-field", "wedding"]);
function repeats(id: string) {
  return REPEATABLE.has(id) || id.startsWith("dateout-");
}
function showNext(life: Life): Life {
  if (life.dead || life.pending || life.queue.length === 0) return life;
  const [head, ...rest] = life.queue;
  return { ...life, pending: head, queue: rest };
}
function enqueue(life: Life, card: Card | null): Life {
  if (!card) return life;
  if (!repeats(card.id) && life.seen.includes(card.id)) return life;
  const base = repeats(card.id) ? life : seen(life, card.id);
  return showNext({ ...base, queue: [...base.queue, card] });
}
/** First letter of each word, and the letter after a hyphen. The rest is left as typed. */
export function capName(raw: string) {
  return raw.replace(/(^|[\s\-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase("uk"));
}
function surnameStem(raw: string) {
  const s = raw.trim();
  if (/(ova|eva|ina|yna|ова|ева|іна|ина)$/i.test(s) && s.length > 4) return s.slice(0, -1);
  return s;
}
function lastNameFor(gender: Gender, raw: string) {
  const stem = surnameStem(raw);
  if (gender === "woman" && /ski$/i.test(stem)) return `${stem.slice(0, -1)}a`;
  if (gender === "woman" && /cki$/i.test(stem)) return `${stem.slice(0, -1)}a`;
  if (gender === "man" && /ska$/i.test(stem)) return `${stem.slice(0, -1)}i`;
  if (gender === "man" && /cka$/i.test(stem)) return `${stem.slice(0, -1)}i`;
  if (gender === "man") return stem;
  if (/(ov|ev|in|yn|ов|ев|ін|ин)$/i.test(stem)) return stem + (/[а-яіїєґ]/i.test(stem) ? "а" : "a");
  return stem;
}
function parentSurnames(life: Life, other: Person | undefined, childGender: Gender) {
  const yours = lastNameFor(childGender, life.player.last);
  const theirs = lastNameFor(childGender, other?.last || life.player.last);
  return { yours, theirs };
}
function fatherSurname(life: Life, other: Person | undefined, childGender: Gender) {
  const man = life.player.gender === "man" ? life.player : other?.gender === "man" ? other : undefined;
  return lastNameFor(childGender, man?.last || life.player.last);
}
function makePerson(life: Life, relation: Relation, age: number, gender?: Gender) {
  let s = life;
  let r = roll(s);
  s = r.life;
  const g: Gender = gender ?? (r.n < 0.5 ? "woman" : "man");
  const named = pickName(s, g);
  s = named.life;
  const first = named.first;
  const last = named.last;
  r = roll(s); s = r.life;
  const looks = 28 + Math.floor(r.n * 55);
  r = roll(s); s = r.life;
  const smarts = 25 + Math.floor(r.n * 55);
  const jobs = ["shop", "factory", "mine", "cleaner", "nurse", "home", "construction", "clerk"];
  const eyes: Eyes[] = ["brown", "green", "blue", "grey"];
  const builds: Build[] = ["slight", "average", "solid"];
  const styles = age < 5
    ? (g === "woman" ? (["pixie", "bob"] as HairStyle[]) : (["short", "curls"] as HairStyle[]))
    : (g === "woman" ? HAIR_WOMEN : HAIR_MEN);
  r = roll(s); s = r.life;
  const skin = Math.floor(r.n * 4) % 4;
  r = roll(s); s = r.life;
  const hairStyle = styles[Math.floor(r.n * styles.length) % styles.length];
  r = roll(s); s = r.life;
  const hairColor = Math.floor(r.n * 7) % 7;
  r = roll(s); s = r.life;
  const eyesPick = eyes[Math.floor(r.n * 4) % 4];
  r = roll(s); s = r.life;
  const build = age < 16 ? "slight" as Build : builds[Math.floor(r.n * 3) % 3];
  r = roll(s); s = r.life;
  const nose = Math.floor(r.n * 5) % 5;
  r = roll(s); s = r.life;
  const jaw = Math.floor(r.n * 5) % 5;
  r = roll(s); s = r.life;
  const brows = Math.floor(r.n * 5) % 5;
  r = roll(s); s = r.life;
  const lips = Math.floor(r.n * 5) % 5;
  const person: Person = {
    id: `p${s.seed.toString(16)}`,
    first, last, gender: g, age, looks, smarts, relation,
    love: relation === "dating" ? 42 : 22,
    closeness: relation === "friend" ? 28 : 12,
    alive: true, taken: false,
    job: age < 6 ? "child" : age < 18 ? "school" : jobs[Math.floor(r.n * jobs.length) % jobs.length],
    met: s.year,
    skin,
    hairStyle,
    hairColor,
    eyes: eyesPick,
    build,
    glasses: age >= 8 && r.n < 0.18,
    beard: g === "man" && age >= 18 && stableMod(`p${s.seed.toString(16)}beard`, 10) < 3,
    freckles: r.n > 0.72,
    shirt: Math.floor(r.n * 19) % 6,
    happiness: 35 + Math.floor(r.n * 45),
    health: age < 16 ? 78 + Math.floor(r.n * 15) : 48 + Math.floor(r.n * 40),
    nose, jaw, brows, lips,
    nation: relation === "parent" || relation === "sibling" || relation === "child" ? "ua" : named.nation,
    city: s.city || s.place,
    place: s.place,
    birthMonth: 1 + (Math.floor(r.n * 12) % 12),
  };
  return { life: s, person };
}

export function randomName(gender: Gender, lang: Lang = "en") {
  const firsts = gender === "woman" ? (lang === "uk" ? FIRST_W_UK : FIRST_W_EN) : lang === "uk" ? FIRST_M_UK : FIRST_M_EN;
  const lasts = lang === "uk" ? LAST_UK : LAST_EN;
  const first = firsts[Math.floor(Math.random() * firsts.length)];
  const last = lastNameFor(gender, lasts[Math.floor(Math.random() * lasts.length)]);
  return { first, last };
}
export const MAJORS: { id: Major; smarts: number; en: string; uk: string; ben: string; buk: string }[] = [
  { id: "medicine", smarts: 48, en: "Medicine", uk: "Медицина", ben: "Opens a doctor's post. Four years.", buk: "Відкриває місце лікаря. Чотири роки." },
  { id: "engineering", smarts: 46, en: "Engineering", uk: "Інженерія", ben: "Opens an engineer's post.", buk: "Відкриває місце інженера." },
  { id: "law", smarts: 44, en: "Law", uk: "Право", ben: "Opens a lawyer's post.", buk: "Відкриває місце юриста." },
  { id: "teaching", smarts: 40, en: "Teaching", uk: "Педагогіка", ben: "A school will take you more easily.", buk: "Школа візьме вас легше." },
  { id: "economics", smarts: 42, en: "Economics", uk: "Економіка", ben: "Ledgers. Useful, and visible.", buk: "Облік. Корисно, і помітно." },
  { id: "computer", smarts: 50, en: "Computer science", uk: "Комп'ютерні науки", ben: "The programmer's job becomes reachable.", buk: "Робота програміста стає досяжною." },
  { id: "history", smarts: 36, en: "History", uk: "Історія", ben: "In this city, the subject itself is an argument.", buk: "У цьому місті сам предмет є суперечкою." },
  { id: "languages", smarts: 34, en: "Languages", uk: "Мови", ben: "Ukrainian, Russian, English. A way through a checkpoint.", buk: "Українська, російська, англійська. Шлях через блокпост." },
];

export function majorName(id: Major | null, lang: Lang) {
  const m = MAJORS.find((x) => x.id === id);
  if (!m) return lang === "uk" ? "без спеціальності" : "no subject";
  return lang === "uk" ? m.uk : m.en;
}

export function enroll(life: Life, major: Major): Life {
  if (life.dead || life.pending) return life;
  if (life.university) return say(life, "You already finished a degree.", "Ви вже маєте диплом.");
  if (life.player.age < 17) return say(life, "The university will not take you yet.", "Університет вас ще не візьме.");
  if (life.player.age > 40) return say(life, "They will not take you at this age.", "У цьому віці вас не візьмуть.");
  if (life.place === "Mariupol" && life.year >= 2022) return say(life, "There is no university to go to in Mariupol now.", "У Маріуполі зараз немає університету.");
  const course = MAJORS.find((m) => m.id === major);
  if (!course) return life;
  if (life.player.smarts < course.smarts) return say(life, `${course.en} wants more schooling than you have.`, `${course.uk} хоче більше навчання, ніж у вас є.`);
  if (!holding(life, "birth")) return say(life, "The university wants the birth certificate. It is not in the folder.", "Університет хоче свідоцтво про народження. У теці його немає.");
  if (life.player.age >= 14 && !holding(life, "passport")) return say(life, "They want a passport in the folder, not a story about one.", "Їм потрібен паспорт у теці, не розповідь про нього.");
  if (life.job === "student" && life.major === major) return life;
  const restart = life.job === "student" && life.major !== major;
  const carried: JobId = PART_TIME.includes(life.job) ? life.job : (life.sideJob && life.sideJob !== "none" ? life.sideJob : "none");
  let s: Life = makeUni({ ...life, job: "student", sideJob: carried, major, jobMonths: restart ? 0 : life.job === "student" ? life.jobMonths : 0, jobYears: 0 });
  if (s.place === "Donetsk" && s.year >= 2015 && s.uniClass) s = { ...s, uniCounts: false, uniClass: { ...s.uniClass, recognized: false } };
  s = say(s,
    `You start ${course.en.toLowerCase()}. Four years, a small stipend, and the fee comes out of it.${restart ? " You start the four years again." : ""}${carried !== "none" ? " You keep the part-time hours." : ""}`,
    `Ви починаєте: ${course.uk}. Чотири роки, мала стипендія, плата виходить із неї.${restart ? " Чотири роки починаються знову." : ""}${carried !== "none" ? " Підробіток лишається." : ""}`);
  if (s.place === "Donetsk" && s.year >= 2015) s = say(s, "The university answers to the occupation. The diploma will not be a Ukrainian one.", "Університет підпорядкований окупації. Диплом не буде українським.");
  return enqueue(s, card("dorm-pick", bi("Where you study", "Де ви вчитесь"), bi(
    "A dorm, or home. The September fee is the same either way. The dorm is a bed in a corridor that is not yours.",
    "Гуртожиток або дім. Вереснева плата та сама. Гуртожиток — це ліжко в коридорі, який не ваш.",
  ), [ch("dorm", "Take the dorm", "Взяти гуртожиток"), ch("home", "Stay home", "Лишитись вдома")]));
}

export function dropStudies(life: Life): Life {
  if (life.job !== "student" || life.dead) return life;
  const side = life.sideJob && life.sideJob !== "none" ? life.sideJob : "none";
  return say({ ...life, job: side, sideJob: "none", major: null, jobMonths: 0, jobYears: 0, uniClass: null },
    side === "none" ? "You leave the course. The years you sat there do not count." : "You leave the course. The part-time work stays, and it is full time now.",
    side === "none" ? "Ви залишаєте навчання. Роки, які ви там просиділи, не рахуються." : "Ви залишаєте навчання. Підробіток лишається, тепер це повна ставка.");
}
export function interested(life: Life, gender: Gender) {
  if (life.player.interest === "both") return true;
  return life.player.interest === (gender === "woman" ? "women" : "men");
}
export function spouse(life: Life) {
  return life.people.find((p) => p.alive && p.relation === "spouse");
}
export function dating(life: Life) {
  return life.people.find((p) => p.alive && p.relation === "dating");
}
export function engagedTo(life: Life) {
  return life.people.find((p) => p.alive && p.relation === "engaged");
}
export function romantic(life: Life) {
  return spouse(life) ?? engagedTo(life) ?? dating(life);
}
function addMonths(year: number, month: number, n: number) {
  const i = year * 12 + (month - 1) + n;
  return { year: Math.floor(i / 12), month: (i % 12) + 1 };
}
function sayAnyway(life: Life, en: string, uk: string): Life {
  return say({ ...life, mute: false }, en, uk);
}
export function livingChildren(life: Life) {
  return life.people.filter((p) => p.alive && p.relation === "child" && !p.taken);
}
function ukraineSide(place: Place) {
  return place !== "Russia" && place !== "Poland" && place !== "Germany" && place !== "Czechia" && place !== "England" && place !== "Donetsk";
}
function canSearchFrom(place: Place) {
  return ukraineSide(place) || place === "Poland" || place === "Germany" || place === "Czechia" || place === "England";
}
function hotCity(life: Life) {
  return (life.place === "Donetsk" && life.year <= 2022) || (life.place === "Mariupol" && life.year === 2022) || (life.place === "Kharkiv" && life.year === 2022);
}

function card(id: string, title: Bi, body: Bi, choices: Choice[], source?: Bi, who?: string): Card {
  return { kind: "choice", id, title, body, choices, source, who };
}
function ch(id: string, en: string, uk: string): Choice {
  return { id, en, uk };
}

function historical(life: Life): Card | null {
  const y = life.year;
  const here = life.place === "Donetsk";
  if (y === 2015 && life.month === 1 && here) {
    return card("y2015", bi("January 2015", "Січень 2015"), bi(
      "The shelling gets worse through January and February. Debaltseve, to the north-east, is encircled. In your district the windows rattle and the corner shop closes for three days. A second Minsk deal is signed on 12 February. People come up from basements. The quiet does not hold.",
      "Обстріли сильнішають у січні й лютому. Дебальцеве, на північний схід, в оточенні. У вашому районі дрижать вікна, крамниця на розі зачинена три дні. 12 лютого підписують другі Мінські домовленості. Люди виходять із підвалів. Тиша не тримається.",
    ), [
      ch("shelter", "Sleep in the basement with the neighbours", "Спати в підвалі з сусідами"),
      ch("work", "Keep going to work in the daytime", "Ходити на роботу вдень"),
      ch("road", "Try the road out while the talks are on", "Спробувати виїхати, поки йдуть переговори"),
    ], bi("Heavy civilian shelling in Donetsk, winter 2015. Minsk II was signed on 12 February 2015.", "Важкі обстріли Донецька взимку 2015-го. Мінськ-2 підписано 12 лютого 2015."));
  }
  if (y === 2016 && life.month === 3 && here) {
    return card("y2016", bi("Papers", "Документи"), bi(
      "By 2016 the city runs on rubles. Ukrainian banks have gone. A clerk says that without the new local papers you will not be paid, and that those papers are not a Ukrainian document. A Ukrainian passport still matters if you ever stand at a checkpoint facing west.",
      "У 2016-му місто живе на рублях. Українських банків уже немає. Чиновник каже, що без нових місцевих папірців вам не заплатять, і що ці папірці не є українським документом. Український паспорт усе ще важить, якщо ви колись станете на блокпості обличчям на захід.",
    ), [
      ch("papers", "Keep your Ukrainian passport where you can reach it", "Тримати український паспорт під рукою"),
      ch("local", "Take the local papers so the wage is paid", "Взяти місцеві папірці, щоб платили"),
      ch("both", "Do both, and don't tell the clerk about the passport", "Зробити і те, і те, і не казати про паспорт"),
    ], bi("After 2014, occupied Donetsk moved onto the ruble. Ukrainian banking pulled out.", "Після 2014-го окупований Донецьк перейшов на рубль. Українські банки пішли."));
  }
  if (y === 2017 && life.month === 3 && here) {
    return card("y2017", bi("The checkpoint", "Блокпост"), bi(
      "In 2017 the trade across the line is cut. Factories that still answered to Ukrainian owners are taken. The checkpoint is a queue, a search, and a man who can send you back. " +
        (life.documents ? "You still have Ukrainian citizenship you can show." : "You do not have Ukrainian citizenship you can show."),
      "У 2017-му торгівлю через лінію ріжуть. Заводи, які ще відповідали українським власникам, забирають. Блокпост — це черга, обшук і чоловік, який може розвернути вас назад. " +
        (life.documents ? "Українське громадянство ще можна показати." : "Українського громадянства, яке можна показати, немає."),
    ), [
      ch("cross", "Join the queue west", "Стати в чергу на захід"),
      ch("bribe", "Pay to be waved through", "Заплатити, щоб махнули рукою"),
      ch("stay", "Turn around and go home", "Розвернутися і піти додому"),
    ], bi("2017: the trade blockade, and the seizure of Ukrainian-owned plants in occupied Donetsk.", "2017: торговельна блокада і захоплення українських заводів в окупованому Донецьку."));
  }
  if (y === 2019 && life.month === 4 && here) {
    return card("y2019", bi("The line", "Лінія"), bi(
      "Ukraine elects a new president. From Donetsk it is a picture on a phone, not a queue you can join. The checkpoints are still there. Someone you know crossed last month and was held for six hours.",
      "В Україні обирають нового президента. З Донецька це картинка в телефоні, не черга, в яку ви можете стати. Блокпости на місці. Знайомий перетнув лінію минулого місяця і просидів шість годин.",
    ), [
      ch("cross", "Try the checkpoint with what you have", "Спробувати блокпост з тим, що є"),
      ch("stay", "Stay. This is still your city", "Залишитися. Це досі ваше місто"),
      ch("news", "Stop watching it. Go to work", "Не дивитися. Піти на роботу"),
    ], bi("The contact line and civilian crossings stayed in place through 2019.", "Лінія розмежування і цивільні переходи лишалися і в 2019-му."));
  }
  if (y === 2020 && life.month === 3 && here) {
    return card("y2020", bi("Closed", "Закрито"), bi(
      "The crossings close for the pandemic. A cough in your building is everybody's business. The clinic is open. The road west is not, for months.",
      "Переходи зачиняють через пандемію. Кашель у під'їзді — справа всіх. Поліклініка працює. Дорога на захід — ні, місяцями.",
    ), [
      ch("clinic", "Go to the clinic", "Піти в поліклініку"),
      ch("home", "Stay in the room", "Сидіти в кімнаті"),
      ch("cross", "Go to the checkpoint anyway", "Все одно піти на блокпост"),
    ], bi("Civilian crossing points were restricted during COVID-19.", "Цивільні пункти пропуску обмежували під час COVID-19."));
  }
  if (y === 2022 && life.month === 2) return card2022(life);
  if (y === 2023 && life.month === 6) return card2023(life);
  if ((y === 2018 || y === 2021) && life.month === 8 && here && life.player.gender === "man" && life.player.age < 55) {
    return card(`rumour-${y}`, bi("A list", "Список"), bi(
      "A neighbour says men your age are being written down. Nobody shows you the list. Two of them have stopped answering their phones. It may be a rumour. Rumours in this city have been right before.",
      "Сусід каже, що чоловіків вашого віку записують. Списку вам ніхто не показує. Двоє вже не беруть слухавки. Може, чутка. У цьому місті чутки вже бували правдою.",
    ), [
      ch("hide", "Stay off the street for a while", "Якийсь час не виходити на вулицю"),
      ch("work", "Go to work as usual", "Ходити на роботу як завжди"),
      ch("leave", "Treat it as the reason to leave", "Вважати це причиною їхати"),
    ], bi("Forced recruitment in occupied Donetsk was reported for years and widened sharply in 2022.", "Примусову мобілізацію в окупованому Донецьку фіксували роками, різко ширше — з 2022-го."));
  }
  if (!here && y === 2015 && life.month === 2) {
    return card("news-2015", bi("News from Donetsk", "Новини з Донецька"), bi(
      "You are not in Donetsk. In January and February the shelling there is the worst it has been. On 12 February a second Minsk deal is signed. People you used to see are still there.",
      "Вас немає в Донецьку. У січні й лютому обстріли там найважчі. 12 лютого підписують другий Мінськ. Люди, яких ви знали, досі там.",
    ), [
      ch("call", "Try to call someone who stayed", "Спробувати подзвонити тому, хто лишився"),
      ch("work", "Leave the phone and go to work", "Залишити телефон і піти на роботу"),
    ], bi("Minsk II, 12 February 2015, did not stop the fighting.", "Мінськ-2, 12 лютого 2015-го, боїв не зупинив."));
  }
  return null;
}

function card2022(life: Life): Card {
  const kid = livingChildren(life)[0];
  if (life.place === "Donetsk" && kid) {
    return card("camp-2022", bi("24 February 2022", "24 лютого 2022"), bi(
      `The full-scale invasion starts. In Donetsk the war you already had gets larger. A woman from the school tells you ${kid.first} should go to a camp for a few weeks. The camp is in Russia. She calls it a rest. The Ukrainian register of deported and forcibly transferred children starts this week.`,
      `Починається повномасштабне вторгнення. У Донецьку війна, яка вже була, стає більшою. Жінка зі школи каже, що ${kid.first} треба на кілька тижнів у табір. Табір у Росії. Вона називає це відпочинком. Цього тижня починається український реєстр депортованих і примусово переміщених дітей.`,
    ), [
      ch("refuse", `Refuse. ${kid.first} stays home`, `Відмовити. ${kid.first} лишається вдома`),
      ch("leave", `Try to get ${kid.first} out`, `Спробувати вивезти ${kid.first}`),
      ch("sign", "Sign the paper", "Підписати папір"),
    ], bi("Deportation and forced transfer of children was documented by Ukraine's register, the UN, and independent investigators. This offer is a composite, not one named school.", "Депортацію і примусове переміщення дітей зафіксували український реєстр, ООН і незалежні слідчі. Ця пропозиція — збірна, не одна названа школа."), kid.id);
  }
  if (life.place === "Donetsk" && life.player.gender === "man" && life.player.age <= 55) {
    return card("draft-2022", bi("24 February 2022", "24 лютого 2022"), bi(
      "Russia begins the full-scale invasion. In occupied Donetsk, men are told to report. The paper does not ask what you think. It tells you where to stand.",
      "Росія починає повномасштабне вторгнення. В окупованому Донецьку чоловікам кажуть з'явитися. Папір не питає, що ви думаєте. Він каже, де стати.",
    ), [
      ch("hide", "Don't go. Stay out of the flat in the daytime", "Не йти. Вдень не бути у квартирі"),
      ch("leave", "Try to leave before they come back", "Спробувати виїхати, поки не повернулися"),
      ch("report", "Report, because they know the address", "З'явитися, бо вони знають адресу"),
    ], bi("Mobilisation of residents of occupied Donetsk was documented from 2022.", "Мобілізацію мешканців окупованого Донецька фіксували з 2022-го."));
  }
  if (life.place === "Donetsk") {
    return card("city-2022", bi("24 February 2022", "24 лютого 2022"), bi(
      "The invasion starts. Donetsk has been a front city for eight years. What changes is the size of it, and the orders. Sirens, queues, and men checking who is in the flat.",
      "Вторгнення починається. Донецьк уже вісім років прифронтове місто. Міняється масштаб і накази. Сирени, черги, чоловіки, які перевіряють, хто у квартирі.",
    ), [
      ch("hide", "Keep the flat shut", "Тримати квартиру зачиненою"),
      ch("leave", "Try to leave", "Спробувати виїхати"),
      ch("work", "Go to work. Someone has to open the door", "Піти на роботу. Хтось має відчинити двері"),
    ], bi("24 February 2022, the start of the full-scale invasion.", "24 лютого 2022-го, початок повномасштабного вторгнення."));
  }
  if (life.place === "Mariupol") {
    return card("mariupol-2022", bi("Mariupol", "Маріуполь"), bi(
      "The city is encircled. On 16 March the drama theatre is destroyed. People had written CHILDREN on the ground in front of it. You are in a basement with too many others and not enough water.",
      "Місто в оточенні. 16 березня знищують драмтеатр. Перед ним на асфальті було написано ДІТИ. Ви в підвалі, людей забагато, води замало.",
    ), [
      ch("basement", "Stay in the basement", "Лишитися в підвалі"),
      ch("corridor", "Try the evacuation road", "Спробувати дорогу евакуації"),
    ], bi("The siege of Mariupol, 2022. The theatre was bombed on 16 March.", "Облога Маріуполя, 2022. Театр розбомбили 16 березня."));
  }
  if (life.place === "Kharkiv") {
    return card("kharkiv-2022", bi("Kharkiv", "Харків"), bi(
      "The northern districts are hit from the first day. Metro stations fill with people who brought blankets. Your room is still standing this morning.",
      "Північні райони б'ють з першого дня. Станції метро повняться людьми з ковдрами. Ваша кімната сьогодні вранці ще стоїть.",
    ), [
      ch("metro", "Go down into the metro", "Спуститися в метро"),
      ch("lviv", "Try for a train west", "Спробувати поїзд на захід"),
      ch("stay", "Stay and go to work if it is open", "Лишитися і йти на роботу, якщо відчинено"),
    ], bi("Kharkiv was shelled from the first days of the full-scale invasion.", "Харків обстрілювали з перших днів повномасштабного вторгнення."));
  }
  if (life.place === "Kyiv") {
    return card("kyiv-2022", bi("Kyiv", "Київ"), bi(
      "A column is coming from the north. The city has not fallen. Trains west are packed. You had a job here last week.",
      "З півночі йде колона. Місто не впало. Поїзди на захід забиті. Минулого тижня у вас тут була робота.",
    ), [
      ch("stay", "Stay", "Лишитися"),
      ch("lviv", "Get on a train to Lviv", "Сісти на поїзд до Львова"),
    ], bi("February and March 2022, the advance on Kyiv.", "Лютий і березень 2022-го, наступ на Київ."));
  }
  if (life.place === "Dnipro") {
    return card("dnipro-2022", bi("Dnipro", "Дніпро"), bi(
      "Dnipro fills with people from Mariupol and from Donetsk region. Missiles hit the city through the year. Strangers ask if you have a floor.",
      "Дніпро повниться людьми з Маріуполя і Донеччини. Ракети б'ють по місту весь рік. Чужі питають, чи є підлога.",
    ), [
      ch("floor", "Let a family sleep on your floor", "Пустити родину на підлогу"),
      ch("work", "Keep your job and your door shut", "Лишити роботу і зачинені двері"),
      ch("lviv", "Move further west, to Lviv", "Їхати далі на захід, до Львова"),
    ], bi("Dnipro was both a refuge and a city under missile fire in 2022.", "Дніпро у 2022-му був і прихистком, і містом під ракетними ударами."));
  }
  if (life.place === "Lviv") {
    return card("lviv-2022", bi("Lviv", "Львів"), bi(
      "Lviv is full. The station floor is luggage. Sirens, then work again. You are safer than you were. You are not home.",
      "Львів переповнений. Підлога вокзалу — це валізи. Сирени, потім знову робота. Ви в більшій безпеці, ніж були. Ви не вдома.",
    ), [
      ch("stay", "Find work and a corner", "Шукати роботу і куток"),
      ch("poland", "Try the Polish border", "Спробувати польський кордон"),
    ], bi("Lviv became a main transit city in 2022.", "Львів у 2022-му став головним транзитним містом."));
  }
  if (life.place === "Poland") {
    return card("poland-2022", bi("Poland", "Польща"), bi(
      "You are in Poland when the full-scale invasion starts. The television is on in every shop. Nobody here is shelling your street. The language is not yours yet.",
      "Ви в Польщі, коли починається повномасштабне вторгнення. Телевізор увімкнений у кожній крамниці. Тут вашу вулицю не обстрілюють. Мова ще не ваша.",
    ), [
      ch("stay", "Stay and look for work", "Лишитися і шукати роботу"),
      ch("back", "Go back as far as Lviv", "Повернутися, але лише до Львова"),
    ], bi("Millions of people from Ukraine crossed into Poland in 2022.", "Мільйони людей з України перетнули кордон із Польщею у 2022-му."));
  }
  if (life.place === "Germany" || life.place === "Czechia" || life.place === "England") {
    const ukPlace = life.place === "Germany" ? "Німеччині" : life.place === "England" ? "Англії" : "Чехії";
    return card("eu-2022", bi(placeName(life.place, "en"), placeName(life.place, "uk")), bi(
      `You are in ${placeName(life.place, "en")} when the full-scale invasion starts. The news is on in a language you are still learning. Your street is not being shelled. Home is.`,
      `Ви в ${ukPlace}, коли починається повномасштабне вторгнення. Новини мовою, яку ви ще вчите. Вашу вулицю тут не обстрілюють. Дім — так.`,
    ), [
      ch("stay", "Stay and look for work", "Лишитися і шукати роботу"),
      ch("lviv", "Go back as far as Lviv", "Повернутися, але лише до Львова"),
    ], bi("People who had already left Ukraine watched the full-scale invasion from abroad.", "Ті, хто вже виїхав з України, дивилися на повномасштабне вторгнення з-за кордону."));
  }
  return card("russia-2022", bi("Russia", "Росія"), bi(
    "You are in Russia. The television says the war is something else. Your documents are a problem in every office." + (kid ? ` ${kid.first} is with you. A school will teach the state's version.` : ""),
    "Ви в Росії. Телевізор каже, що війна — це щось інше. Документи — проблема в кожній установі." + (kid ? ` ${kid.first} з вами. Школа вчитиме державної версії.` : ""),
  ), [
    ch("stay", "Keep your head down and stay", "Не висовуватися і лишитися"),
    ch("out", "Try to get out, toward Poland", "Спробувати виїхати в бік Польщі"),
  ], bi("Document checks and the schooling of Ukrainian children in Russia were documented after 2022.", "Перевірки документів і навчання українських дітей у Росії фіксували після 2022-го."));
}

function card2023(life: Life): Card | null {
  const taken = life.people.find((p) => p.relation === "child" && p.taken && p.alive);
  if (taken && canSearchFrom(life.place)) {
    return card("search-2023", bi(taken.first, taken.first), bi(
      `${taken.first} is on the Ukrainian register of children deported or forcibly transferred. A lawyer says some children have been brought back. She does not promise yours. The first fee is 15,000.`,
      `${taken.first} у українському реєстрі депортованих або примусово переміщених дітей. Адвокатка каже, що деяких дітей повернули. Вашу дитину вона не обіцяє. Перша оплата — 15 000.`,
    ), [
      ch("search", "Pay and start the search", "Заплатити і почати пошук"),
      ch("wait", "You cannot pay this year", "Цього року заплатити не можете"),
    ], bi("Some deported children have been returned. Most of those listed by the end of 2022 had not. The chance in this game is not a statistic.", "Деяких депортованих дітей повернули. Більшість із тих, кого внесли до кінця 2022-го, — ні. Шанс у цій грі не є статистикою."), taken.id);
  }
  if (life.place === "Donetsk") {
    const kid = livingChildren(life)[0];
    if (kid) {
      return card("raid-2023", bi("They come back", "Вони повертаються"), bi(
        `You kept ${kid.first} home. This year two men and a woman with a list come to the flat. They say the child is expected. They are not asking the way a school asks.`,
        `Ви лишили ${kid.first} вдома. Цього року до квартири приходять двоє чоловіків і жінка зі списком. Кажуть, що дитину чекають. Вони питають не так, як питає школа.`,
      ), [
        ch("hide", `Hide ${kid.first}`, `Сховати ${kid.first}`),
        ch("leave", "Leave now, with nothing packed", "Їхати зараз, нічого не склавши"),
        ch("give", "You cannot stop them", "Ви не можете їх зупинити"),
      ], bi("Forcible transfer of children from occupied territory continued after 2022. This visit is a composite, not one address.", "Примусове переміщення дітей з окупованої території тривало і після 2022-го. Цей візит збірний, не одна адреса."), kid.id);
    }
    return card("stay-2023", bi("The year after", "Рік потому"), bi(
      "The invasion is not a year that ended. In Donetsk the same authorities are still in the building. Wages come late, if they come.",
      "Вторгнення — не рік, який закінчився. У Донецьку ті самі люди досі в будівлі. Зарплату дають пізно, якщо дають.",
    ), [
      ch("work", "Keep the job", "Лишити роботу"),
      ch("leave", "Try again to leave", "Знову спробувати виїхати"),
    ]);
  }
  return null;
}

function schoolCard(life: Life): Card | null {
  const kid = livingChildren(life).find((c) => c.age === 7);
  if (!kid) return null;
  if (life.place === "Donetsk" && life.year >= 2015) {
    return card(`school-${kid.id}`, bi(`${kid.first} is 7`, `${kid.first} виповнюється 7`), bi(
      `${kid.first} is old enough for school. In occupied Donetsk the school is not the one you went to. The language, the flag, and the name of the war are decided by the people who hold the city.`,
      `${kid.first} вже шкільного віку. В окупованому Донецьку школа не та, в яку ходили ви. Мову, прапор і назву війни вирішують ті, хто тримає місто.`,
    ), [
      ch("send", "Send the child. Reading is still reading", "Віддати до школи. Читати — це все одно читати"),
      ch("home", "Keep the child home and teach what you can", "Лишити вдома і вчити, що можете"),
      ch("leave", "Leave, because of the school", "Їхати через школу"),
    ], bi("Schools in occupied Donetsk were brought onto Russian curricula.", "Школи окупованого Донецька перевели на російські програми."), kid.id);
  }
  return card(`school-${kid.id}`, bi(`${kid.first} is 7`, `${kid.first} виповнюється 7`), bi(
    `${kid.first} starts school in ${life.place}. A bag, shoes, a notebook. An ordinary morning. You notice that you are grateful for it.`,
    `${kid.first} іде до школи в місті ${life.place}. Рюкзак, взуття, зошит. Звичайний ранок. Ви ловите себе на вдячності за нього.`,
  ), [ch("send", "Walk them to the door", "Провести до дверей")], undefined, kid.id);
}

function lifeEvent(life: Life): Card | null {
  const sp = romantic(life);
  const date = dating(life);
  const engaged = engagedTo(life);
  const options: Card[] = [];
  if (!life.pregnant && sp && sp.love >= 50 && livingChildren(life).length < 4 && life.player.age >= 16 && life.player.age < 46 && sp.age >= 16) {
    const bothMen = life.player.gender === "man" && sp.gender === "man";
    const loose = sp.relation === "dating";
    options.push(card(`want-child-${life.year}`, bi(sp.first, sp.first), bothMen
      ? bi(`${sp.first} asks if you are going to adopt. It would not be this month.`, `${sp.first} питає, чи будете усиновлювати. Це буде не цього місяця.`)
      : bi(`${sp.first} asks if you are going to have a child. ${loose ? "You are not married. " : ""}The baby would not come today.`, `${sp.first} питає, чи будете народжувати. ${loose ? "Ви не в шлюбі. " : ""}Дитина народиться не сьогодні.`), [
      ch("yes", bothMen ? "Start the adoption" : "Try for a child", bothMen ? "Почати усиновлення" : "Спробувати народити"),
      ch("no", "Not now", "Не зараз"),
    ], undefined, sp.id));
  }
  if (date && date.love >= 72 && !engaged && !spouse(life)) {
    options.push(card(`propose-you-${life.year}`, bi(date.first, date.first), bi(
      `${date.first} asks you to marry. Saying yes means you are engaged. The wedding is a later day, and it costs money.`,
      life.player.gender === "woman" ? `${date.first} просить вас вийти заміж. Так — це заручини. Весілля буде пізніше, і воно коштує гроші.` : `${date.first} просить вас одружитися. Так — це заручини. Весілля буде пізніше, і воно коштує гроші.`,
    ), [
      ch("yes", "Yes. We're engaged", "Так. Ми заручені"),
      ch("no", "Not yet", "Ще ні"),
    ], undefined, date.id));
  }
  if (engaged && engaged.love >= 48) {
    options.push(card(`wed-you-${life.year}`, bi(engaged.first, engaged.first), bi(
      `${engaged.first} wants to set the wedding. It costs ${moneyText(life, price(life, 2.2), "en")}. Until you pay it, you are still only engaged.`,
      `${engaged.first} хоче призначити весілля. Це коштує ${moneyText(life, price(life, 2.2), "uk")}. Поки не заплатите, ви лише заручені.`,
    ), [
      ch("marry", "Marry now", "Одружитися зараз"),
      ch("wait", "Not yet", "Ще ні"),
    ], undefined, engaged.id));
  }
  if (life.job !== "none" && life.job !== "student" && life.job !== "school" && life.job !== "child") {
    options.push(card(`work-late-${life.year}`, bi(jobName(life.job, "en", life.player.gender), jobName(life.job, "uk", life.player.gender)), bi(
      "Your boss says the wage will be late. The work is not late.",
      "Начальник каже, що зарплата затримається. Робота не затримується.",
    ), [
      ch("stay", "Stay. You need the job", "Лишитися. Робота потрібна"),
      ch("quit", "Quit", "Звільнитися"),
    ]));
  }
  const r = roll(life);
  if (r.n > 0.55 || options.length === 0) return null;
  const picked = options[Math.floor((r.n / 0.55) * options.length) % options.length];
  if (!picked || life.seen.includes(picked.id)) return null;
  return picked;
}

function lovedOne(life: Life): Life {
  const pool = life.people.filter((p) => p.alive && !p.taken && (p.relation === "spouse" || p.relation === "engaged" || p.relation === "child" || p.relation === "friend"));
  if (!pool.length) return life;
  const r = roll(life);
  let s = r.life;
  const p = pool[Math.floor(r.n * pool.length) % pool.length];
  if (p.relation === "child" && r.n > 0.22) {
    return say(stats(s, { happiness: -16 }), `${p.first} will not sleep. The noise was too close.`, `${p.first} не спить. Удар був занадто близько.`);
  }
  if (r.n < 0.38) {
    s = patchPerson(s, p.id, (q) => ({ ...q, alive: false }));
    s = stats(s, { happiness: p.relation === "child" ? -48 : -32 });
    s = ribbon(s, `${p.first} died in ${s.year}.`, `${p.first} помирає в ${s.year} році.`);
    const en = `${p.first} was outside. ${cap(subj(p.gender, "en"))} did not come home.`;
    const uk = `${p.first} ${was(p.gender)} надворі. Додому не ${came(p.gender)}.`;
    if (s.mute) {
      return { ...s, inbox: [...(s.inbox ?? []), card(`death-${p.id}-${s.year}-${s.month}`, bi(`${p.first} is dead`, `${p.first} не вдома`), bi(en, uk), [ch("ok", "Sit with it", "Посидіти з цим")])]};
    }
    return say(s, en, uk);
  }
  return say(stats(s, { happiness: -14 }),
    `${p.first} is hurt. Alive. The hospital has no spare bed.`,
    `${p.first} поранено. Живий. У лікарні немає вільного ліжка.`.replace("Живий", p.gender === "woman" ? "Жива" : "Живий"));
}

function trouble(life: Life, quiet: boolean): { life: Life; card: Card | null } {
  let s = life;
  if (s.player.money < 1200) {
    s = stats(s, { health: -8, happiness: -6 });
    s = say(s, "There is not enough food. You sleep hungry.", "Їжі не вистачає. Ви спите голодні.");
    if (s.dead) return { life: s, card: null };
  }
  const hot = hotCity(s);
  const r = roll(s);
  s = r.life;
  if (hot && r.n < 0.42) {
    const cut = 8 + Math.floor(r.n * 22);
    s = stats(s, { health: -cut, happiness: -8 }, bi("A shell killed you.", "Вас убило снарядом."));
    if (s.dead) return { life: s, card: null };
    s = say(s, "Something hits the next street. Glass. Dust. You are cut.", "Щось падає на сусідній вулиці. Скло. Пил. Вас січе.");
    if (r.n < 0.16) s = lovedOne(s);
    if (s.dead) return { life: s, card: null };
    if (!quiet && r.n > 0.2) {
      return { life: s, card: card(`hit-${s.year}`, bi("After the hit", "Після удару"), bi(
        "The window is gone. You can hear people in the stairwell. The hospital is six stops away, if anything is still running.",
        "Вікна немає. На сходах чути людей. До лікарні шість зупинок, якщо щось іще ходить.",
      ), [
        ch("basement", "Go down to the basement", "Спуститися в підвал"),
        ch("hospital", "Try to reach the hospital", "Спробувати дістатися лікарні"),
        ch("stay", "Tape the frame and stay", "Заклеїти раму і лишитися"),
      ]) };
    }
    return { life: s, card: null };
  }
  const r2 = roll(s);
  s = r2.life;
  if (r2.n < (hot ? 0.16 : 0.1)) {
    const loss = 2000 + Math.floor(r2.n * 9000);
    s = stats(s, { money: -Math.min(loss, Math.max(0, s.player.money)), happiness: -8 });
    s = say(s, "Someone breaks the lock while you are out. The money they find is gone.", "Хтось зламує замок, поки вас немає. Гроші, які знаходять, зникають.");
    return { life: s, card: null };
  }
  if (s.player.money < -4000 && s.place === "Donetsk") {
    return { life: s, card: card(`debt-${s.year}`, bi("The debt", "Борг"), bi(
      "A man who knows the landlord comes for what you owe. He is not from a bank. He knows the flat.",
      "Чоловік, який знає домовласника, приходить по борг. Він не з банку. Він знає квартиру.",
    ), [
      ch("pay", "Give him what you have", "Віддати те, що є"),
      ch("plead", "Promise next year's wage", "Пообіцяти зарплату наступного року"),
      ch("fight", "Tell him to get out", "Сказати, щоб ішов"),
    ]) };
  }
  if (!hot && r2.n < 0.22) {
    s = stats(s, { health: -6, happiness: -3 });
    s = say(s, "A month of poor sleep. The year is mostly that.", "Місяць поганого сну. Рік здебільшого такий.");
  }
  return { life: s, card: null };
}

function clubDue(life: Life, dues: number) {
  const scaled = duesOf(life, dues);
  if (life.player.age < 18 && life.people.some((p) => p.alive && p.relation === "parent")) return 0;
  if (life.player.age < 18) return Math.round(scaled * 0.4);
  return scaled;
}

function clubYear(life: Life): Life {
  let s = life;
  const left: ClubId[] = [];
  for (const id of s.clubs) {
    const c = CLUBS.find((x) => x.id === id)!;
    const due = clubDue(s, c.dues);
    if (s.player.money < due) {
      s = say(s, `${c.en} strikes you off. You did not pay the dues.`, `${c.uk}: вас викреслюють. Внесок не сплачено.`);
      continue;
    }
    if (due) s = stats(s, { money: -due });
    if (c.sport && id !== "boxing" && id !== "gym") s = stats(s, { health: 3, happiness: 2 });
    if (id === "boxing" || id === "gym") s = stats(s, { health: 2, looks: 1 });
    if (id === "chess" || id === "library") s = stats(s, { smarts: 3 });
    if (id === "choir") s = stats(s, { happiness: 4 });
    const r = roll(s);
    s = r.life;
    if (c.sport && r.n < 0.16) {
      s = stats(s, { health: -12, happiness: -4 }, bi("A training injury killed you.", "Травма на тренуванні вбила вас."));
      if (s.dead) return s;
      s = say(s, `You are hurt at ${c.en}. You miss two weeks.`, `Вас травмовано на ${c.uk === "Футбол" ? "футболі" : "тренуванні"}. Два тижні ви не ходите.`);
    }
    if (s.place === "Donetsk" && s.year <= 2016 && r.n > 0.82) {
      s = say(s, `The ${c.en.toLowerCase()} stops. The place is closed.`, `${c.uk} зупиняється. Місце зачинене.`);
      continue;
    }
    left.push(id);
  }
  return { ...s, clubs: left };
}

const FRONT = new Set<JobId>(["volunteer", "uaf", "tdf", "milmedic", "mildriver", "occforce"]);

function militaryMonth(life: Life): Life {
  let s = life;
  const job = s.job;
  if (job === "occforce") {
    s = { ...s, collaborator: true };
    s = stats(s, { happiness: -2 });
  }
  const hot = s.year <= 2015 || s.year >= 2022;
  const front = job === "uaf" || job === "volunteer" || job === "occforce" || job === "tdf";
  const r = roll(s);
  s = r.life;
  const death = front ? (hot ? 0.012 : 0.004) : hot ? 0.004 : 0.002;
  if (r.n < death) {
    const en = job === "occforce"
      ? "You were killed wearing the uniform of the men who hold the city."
      : "You were killed in uniform.";
    const uk = job === "occforce"
      ? "Вас убили у формі тих, хто тримає місто."
      : "Вас убили у формі.";
    return die(s, en, uk);
  }
  if (r.n < death + (front ? 0.05 : 0.02)) {
    s = stats(s, { health: -16, happiness: -8 });
    return say(s, "The month at the unit leaves you hurt. You are not sent home for good.", "Місяць у підрозділі лишає вас пораненими. Назавжди додому не відпускають.");
  }
  if (job === "volunteer" && s.place === "Donetsk" && r.n > 0.9 && !s.mute) {
    const offer = card(`pull-${s.year}-${s.month}`, bi("The unit is leaving", "Підрозділ відходить"), bi(
      "The battalion is pulling toward Ukrainian lines. Nobody puts you on a truck unless you say so. The road is watched. Most people who try it this month are turned around.",
      "Батальйон відходить на українські позиції. На машину вас ніхто не садить, поки ви самі не скажете. Дорогу дивляться. Більшість, хто пробує цього місяця, розвертають.",
    ), [
      ch("go", "Try the road with them", "Спробувати дорогу з ними"),
      ch("stay", "Stay in Donetsk", "Лишитися в Донецьку"),
    ]);
    return { ...s, queue: [...s.queue, offer] };
  }
  if (s.month === 1) return say(s, "Another year in uniform. The work does not become ordinary.", "Ще один рік у формі. Робота не стає звичайною.");
  return s;
}

function jobDanger(life: Life): Life {
  let s = life;
  if (FRONT.has(s.job)) return militaryMonth(s);
  if (s.job === "admin") {
    s = { ...s, collaborator: true };
    s = stats(s, { happiness: -1 });
    if (s.month === 1) {
      s = { ...s, people: s.people.map((p) => (p.relation === "friend" ? { ...p, love: clamp(p.love - 6) } : p)) };
      return say(s, "The occupation office pays you. People you know cross the street.", "Окупаційна адміністрація платить. Знайомі переходять на інший бік вулиці.");
    }
    return s;
  }
  if (s.job === "mine" && s.month % 2 === 0) s = stats(s, { health: -1 });
  const r = roll(s);
  s = r.life;
  if ((s.job === "mine" || s.job === "construction") && r.n < (s.job === "mine" ? 0.012 : 0.008)) {
    if (r.n < 0.0015) return die(s, "There was an accident at work. You did not come up.", "На роботі сталася аварія. Ви не вийшли.");
    s = stats(s, { health: -18, happiness: -6 });
    return say(s, "There is an accident on shift. You are alive. You are not walking properly.", "На зміні аварія. Ви живі. Ходите не так, як треба.");
  }
  if (s.job === "journalist" && s.place === "Donetsk" && s.year >= 2014 && r.n < 0.025) {
    s = stats(s, { happiness: -8, health: -3 });
    s = { ...s, flagged: true };
    return say(s, "Two men come about something you wrote. They make sure you remember the visit.", "Двоє чоловіків приходять через те, що ви написали. Роблять так, щоб візит запам'ятався.");
  }
  if (s.job === "teacher" && s.place === "Donetsk" && s.year >= 2015 && s.month === 9) {
    return say(s, "The school tells you which history you are allowed to say out loud this year.", "Школа каже, яку історію цього року дозволено говорити вголос.");
  }
  return s;
}

export function newLife(input: {
  first: string; last: string; gender: Gender; interest: Interest; lang: Lang;
  skin: number; hairStyle: HairStyle; hairColor: number; eyes: Eyes; build: Build;
  glasses: boolean; beard: boolean; freckles: boolean; shirt: number;
  nose?: number; jaw?: number; brows?: number; lips?: number;
  age?: number;
}): Life {
  const age = Math.max(0, Math.min(80, Math.round(input.age ?? 18)));
  const young = age < 18;
  const elder = age >= 55;
  let life: Life = {
    version: 3,
    lifeId: `l${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
    lang: input.lang,
    seed: (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0,
    year: 2014,
    month: 4,
    bornMonth: 1 + Math.floor(Math.random() * 12),
    player: {
      first: capName(input.first.trim()), last: capName(input.last.trim()), gender: input.gender, interest: input.interest,
      skin: input.skin, hairStyle: coerceHair(input.gender, input.hairStyle, age), hairColor: input.hairColor, eyes: input.eyes, build: input.build,
      glasses: input.glasses, beard: input.gender === "man" && age >= 18 ? input.beard : false, freckles: input.freckles, shirt: input.shirt,
      nose: input.nose ?? 2, jaw: input.jaw ?? (input.gender === "man" ? 3 : 1), brows: input.brows ?? (input.gender === "man" ? 3 : 1), lips: input.lips ?? (input.gender === "woman" ? 3 : 1),
      age,
      happiness: age < 6 ? 70 : 58,
      health: age < 12 ? 90 : elder ? 62 : 74,
      smarts: age < 6 ? 20 : age < 13 ? 34 : 46,
      looks: 50,
      money: age < 13 ? 400 : age < 18 ? 1800 : elder ? 46000 : 22000,
    },
    people: [],
    job: age < 6 ? "child" : young ? "school" : "none",
    sideJob: "none", jobYears: 0, jobMonths: 0, place: "Donetsk", city: "Donetsk", home: "room", property: null, car: false, clubs: [],
    actionsLeft: 99, used: [], log: [], pending: null, queue: [], dead: false, deathReason: null, seen: [],
    ribbon: [bi("April 2014. Kalininskyi, Donetsk.", "Квітень 2014. Калінінський район, Донецьк.")],
    university: false, major: null, documents: true, flagged: false, garnish: 0, collaborator: false,
    papers: "ua",
    citizenship: ["ua"],
    residentMonths: 0,
    residentCountry: "ua",
    languages: ["ru"],
    langProgress: { ru: 100 },
    langYear: {},
    license: false,
    pace: "month",
    ill: null,
    illMonths: 0,
    pregnant: null,
    briefing: bi(
      "6 April: armed men take the regional administration. 7 April: they take the security service building and announce a \"Donetsk People's Republic\".",
      "6 квітня озброєні люди захоплюють обласну адміністрацію. 7 квітня захоплюють СБУ й оголошують «Донецьку народну республіку».",
    ),
  };
  const r = roll(life);
  life = r.life;
  life = stats(life, {
    happiness: Math.floor(r.n * 16) - 6,
    health: Math.floor(r.n * 10) - 4,
    smarts: Math.floor(r.n * 16) - 4,
    looks: Math.floor(r.n * 20) - 6,
    money: age < 13 ? 0 : Math.floor(r.n * 4000) - 1200,
  });
  life = giveParents(life);
  life = giveSiblings(life, surnameStem(life.player.last));
  life = ensureFolder(life);
  if (age >= 6 && age < 18) life = makeSchool(life);
  life = noteYear(life);
  life = { ...life, ribbon: [familyRibbon(life)] };
  return enqueue(life, finishOpening(life, openingCard(life)));
}

function giveParents(life: Life): Life {
  let s = life;
  const stem = surnameStem(s.player.last);
  const familyMan = lastNameFor("man", stem);
  const familyWoman = lastNameFor("woman", stem);
  s = { ...s, player: { ...s.player, last: s.player.gender === "man" ? familyMan : familyWoman } };
  const r = roll(s);
  s = r.life;
  const single = r.n < 0.3;
  const r2 = roll(s);
  s = r2.life;
  const momOnly = r2.n < 0.72;
  const wantMom = !single || momOnly;
  const wantDad = !single || !momOnly;
  if (wantMom) s = addParent(s, "woman", familyWoman, 19);
  if (wantDad) s = addParent(s, "man", familyMan, 21);
  return s;
}

function addParent(life: Life, gender: Gender, last: string, gapMin: number): Life {
  const r = roll(life);
  let s = r.life;
  const atBirth = gapMin + Math.floor(r.n * 13);
  const age = s.player.age + atBirth;
  const made = makePerson(s, "parent", age, gender);
  s = made.life;
  const dead = age >= 90;
  const old = age >= 64;
  return {
    ...s,
    people: [...s.people, {
      ...made.person,
      last,
      love: gender === "woman" ? 74 : 62,
      closeness: gender === "woman" ? 68 : 50,
      job: dead ? "none" : old ? "home" : gender === "woman" ? "shop" : "factory",
      alive: !dead,
      together: s.player.age < 18 && !dead,
    }],
  };
}

function familyNote(life: Life): Bi {
  const mom = life.people.find((p) => p.relation === "parent" && p.gender === "woman");
  const dad = life.people.find((p) => p.relation === "parent" && p.gender === "man");
  const sibs = life.people.filter((p) => p.relation === "sibling");
  const home = life.player.age < 18;
  let en = "";
  let uk = "";
  if (mom && dad) {
    if (!mom.alive && !dad.alive) {
      en = "Both of your parents are already dead.";
      uk = "Обох батьків уже немає.";
    } else if (!mom.alive) {
      en = `Your father is ${dad.first} ${dad.last}. Your mother is dead.`;
      uk = `Батько — ${dad.first} ${dad.last}. Матері вже немає.`;
    } else if (!dad.alive) {
      en = `Your mother is ${mom.first} ${mom.last}. Your father is dead.`;
      uk = `Мати — ${mom.first} ${mom.last}. Батька вже немає.`;
    } else if (home) {
      en = `You live with your mother ${mom.first} and your father ${dad.first}.`;
      uk = `Ви живете з мамою ${mom.first} і татом ${dad.first}.`;
    } else {
      en = `Your mother is ${mom.first} ${mom.last}. Your father is ${dad.first} ${dad.last}.`;
      uk = `Мати — ${mom.first} ${mom.last}. Батько — ${dad.first} ${dad.last}.`;
    }
  } else if (mom) {
    if (!mom.alive) {
      en = "Your mother raised you alone. She is dead.";
      uk = "Вас виростила мати. Її вже немає.";
    } else if (home) {
      en = `You live with your mother, ${mom.first}. There is no father in the house.`;
      uk = `Ви живете з мамою, ${mom.first}. Батька в хаті немає.`;
    } else {
      en = `Your mother, ${mom.first} ${mom.last}, raised you alone.`;
      uk = `Вас виростила мати, ${mom.first} ${mom.last}. Батька в хаті не було.`;
    }
  } else if (dad) {
    if (!dad.alive) {
      en = "Your father raised you alone. He is dead.";
      uk = "Вас виростив батько. Його вже немає.";
    } else if (home) {
      en = `You live with your father, ${dad.first}. There is no mother in the house.`;
      uk = `Ви живете з татом, ${dad.first}. Матері в хаті немає.`;
    } else {
      en = `Your father, ${dad.first} ${dad.last}, raised you alone.`;
      uk = `Вас виростив батько, ${dad.first} ${dad.last}. Матері в хаті не було.`;
    }
  }
  const sibEn = sibs.length === 0
    ? "You have no brothers or sisters."
    : sibs.length === 1
      ? `You have one ${sibs[0].gender === "woman" ? "sister" : "brother"}, ${sibs[0].first}, ${sibs[0].age}.`
      : `You have ${sibs.length} siblings: ${sibs.map((p) => `${p.first} (${p.age})`).join(", ")}.`;
  const sibUk = sibs.length === 0
    ? "Братів і сестер немає."
    : sibs.length === 1
      ? `У вас ${sibs[0].gender === "woman" ? "сестра" : "брат"} ${sibs[0].first}, ${sibs[0].age}.`
      : `Братів і сестер: ${sibs.length} — ${sibs.map((p) => `${p.first} (${p.age})`).join(", ")}.`;
  return bi(`${en} ${sibEn}`, `${uk} ${sibUk}`);
}

function familyRibbon(life: Life): Bi {
  const mom = life.people.some((p) => p.alive && p.relation === "parent" && p.gender === "woman");
  const dad = life.people.some((p) => p.alive && p.relation === "parent" && p.gender === "man");
  const age = life.player.age;
  if (age < 18 && mom && dad) return bi(`${age}, with your parents, Kalininskyi, April 2014.`, `${age}, з батьками, Калінінський, квітень 2014.`);
  if (age < 18 && mom) return bi(`${age}, with your mother, Kalininskyi, April 2014.`, `${age}, з мамою, Калінінський, квітень 2014.`);
  if (age < 18 && dad) return bi(`${age}, with your father, Kalininskyi, April 2014.`, `${age}, з татом, Калінінський, квітень 2014.`);
  if (mom && dad) return bi(`${age}. Your parents are in Donetsk. A room in Kalininskyi, April 2014.`, `${age}. Батьки в Донецьку. Кімната в Калінінському, квітень 2014.`);
  if (mom) return bi(`${age}. Your mother raised you. A room in Kalininskyi, April 2014.`, `${age}. Вас виростила мати. Кімната в Калінінському, квітень 2014.`);
  if (dad) return bi(`${age}. Your father raised you. A room in Kalininskyi, April 2014.`, `${age}. Вас виростив батько. Кімната в Калінінському, квітень 2014.`);
  return bi(`${age}, Kalininskyi, Donetsk, April 2014.`, `${age}, Калінінський район Донецька, квітень 2014.`);
}

function finishOpening(life: Life, c: Card): Card {
  const note = familyNote(life);
  return { ...c, body: bi(`${c.body.en}\n\n${note.en}`, `${c.body.uk}\n\n${note.uk}`) };
}

function giveSiblings(life: Life, stem: string): Life {
  let s = life;
  const r0 = roll(s);
  s = r0.life;
  const n = r0.n < 0.4 ? 0 : r0.n < 0.75 ? 1 : r0.n < 0.93 ? 2 : 3;
  const youngestParent = s.people.filter((p) => p.relation === "parent").reduce((m, p) => Math.min(m, p.age), 200);
  for (let i = 0; i < n; i++) {
    const r = roll(s);
    s = r.life;
    const older = r.n > 0.45;
    const gap = 1 + (Math.floor(r.n * 1000) % 8);
    let age = older ? s.player.age + gap : Math.max(0, s.player.age - gap);
    if (age === s.player.age) age = Math.max(0, age - 2);
    if (age > youngestParent - 16) age = Math.max(0, youngestParent - 16);
    if (age > 70) age = Math.max(0, s.player.age - 4);
    const made = makePerson(s, "sibling", age);
    s = made.life;
    s = {
      ...s,
      people: [...s.people, {
        ...made.person,
        last: lastNameFor(made.person.gender, stem),
        love: 62,
        closeness: 54,
        together: s.player.age < 18 && age < 18,
      }],
    };
  }
  return s;
}

function openingCard(life: Life): Card {
  const age = life.player.age;
  const fact = bi("Seizure of the Donetsk regional administration on 6 April 2014, and of the SBU building on 7 April 2014.", "Захоплення Донецької обласної адміністрації 6 квітня 2014-го і будівлі СБУ 7 квітня 2014-го.");
  if (age < 6) {
    return card("apr2014", bi("6 April 2014", "6 квітня 2014"), bi(
      `You are ${age === 0 ? "a baby" : age + " years old"}. The room is in Kalininskyi, not far from 66 Volochaivska Street. You do not know the date. You know the noise, and the arms you are in.\n\nOn 6 April, armed men take the regional administration. Nobody takes you down to see it.`,
      `Вам ${age === 0 ? "не виповнилося й року" : age + " років"}. Кімната в Калінінському районі, недалеко від Волочаївської, 66. Дати ви не знаєте. Ви знаєте шум і руки, в яких ви є.\n\n6 квітня озброєні люди захоплюють обласну адміністрацію. Вас туди не несуть.`,
    ), [
      ch("sleep", "Sleep", "Спати"),
      ch("cry", "Cry", "Плакати"),
      ch("quiet", "Stay quiet", "Мовчати"),
    ], fact);
  }
  if (age < 13) {
    return card("apr2014", bi("6 April 2014", "6 квітня 2014"), bi(
      `You are ${age}. You live in Kalininskyi, Donetsk, not far from 66 Volochaivska Street. School is your job.\n\nOn 6 April, armed men take the regional administration on Pushkin Boulevard. On 7 April they announce a "Donetsk People's Republic". In the kitchen they argue about whether you go to school tomorrow.`,
      `Вам ${age}. Ви живете в Калінінському районі Донецька, недалеко від Волочаївської, 66. Ваша робота — школа.\n\n6 квітня озброєні люди захоплюють обласну адміністрацію на бульварі Пушкіна. 7 квітня оголошують «Донецьку народну республіку». На кухні сперечаються, чи йти вам завтра до школи.`,
    ), [
      ch("school", "Ask to go to school", "Попроситися до школи"),
      ch("home", "Stay home", "Лишитися вдома"),
      ch("listen", "Listen at the door", "Слухати під дверима"),
    ], fact);
  }
  if (age < 18) {
    return card("apr2014", bi("6 April 2014", "6 квітня 2014"), bi(
      `You are ${age}. You live in Kalininskyi. You are still in school. A part-time job is possible. Leaving the city is not your decision alone.\n\nOn 6 April, armed men take the regional administration. On 7 April they take the security service building and announce a "Donetsk People's Republic".`,
      `Вам ${age}. Ви живете в Калінінському районі. Ви ще в школі. Підробіток можливий. Виїзд з міста — не лише ваше рішення.\n\n6 квітня озброєні люди захоплюють обласну адміністрацію. 7 квітня захоплюють СБУ й оголошують «Донецьку народну республіку».`,
    ), [
      ch("stay", "Stay in", "Лишитися вдома"),
      ch("look", "Go and look, then come back", "Піти подивитися і повернутися"),
      ch("ask", "Ask at home what they will do", "Спитати вдома, що вони робитимуть"),
    ], fact);
  }
  return card("apr2014", bi("6 April 2014", "6 квітня 2014"), bi(
    `You are ${age}. ${age >= 55 ? "You have lived in this district a long time." : "You rent a room in Kalininskyi, Donetsk, not far from 66 Volochaivska Street."} ${age < 30 ? "You live alone." : ""}\n\nOn 6 April, armed men take the regional administration on Pushkin Boulevard. On 7 April they take the security service building and announce a "Donetsk People's Republic". Your phone still works. Nobody in this room is going to decide for you.`,
    `Вам ${age}. ${age >= 55 ? "Ви давно живете в цьому районі." : "Ви винаймаєте кімнату в Калінінському районі Донецька, недалеко від вулиці Волочаївської, 66."} ${age < 30 ? "Ви живете самі." : ""}\n\n6 квітня озброєні люди захоплюють обласну адміністрацію на бульварі Пушкіна. 7 квітня вони захоплюють будівлю СБУ й оголошують «Донецьку народну республіку». Телефон іще працює. У цій кімнаті за вас ніхто не вирішить.`,
  ), [
    ch("stay", "Stay in the room", "Залишитися в кімнаті"),
    ch("look", "Walk down and see the building", "Піти й подивитися на будівлю"),
    ch("trains", "Find out which trains still go west", "Дізнатися, які поїзди ще йдуть на захід"),
  ], fact);
}

function chanceOf(life: Life, base: number, dest: Place) {
  const checkpoint = checkpointRoad(life, dest);
  const destNation = nationHere(dest);
  if (!checkpoint && destNation !== "ua" && citizenList(life).includes(destNation)) return 0.96;
  if (!checkpoint) {
    const same = life.place === dest;
    const papers = life.documents || life.papers === "ua" || life.papers === "both" || life.papers === "ru";
    let c = same ? 0.95 : papers ? 0.84 : 0.48;
    if (life.player.health < 25) c -= 0.06;
    return Math.max(0.4, Math.min(0.96, Math.max(c, base)));
  }
  let c = base;
  const far = dest === "Poland" || dest === "Russia" || dest === "Germany" || dest === "Czechia" || dest === "England";
  const russianPapers = life.papers === "ru" || life.papers === "both";
  const citizenExit = life.place === "Russia" && dest !== "Russia" && dest !== "Donetsk" && russianPapers;
  if (life.car && !far) c += 0.05;
  if (!citizenExit && dest !== "Russia" && dest !== "Donetsk") {
    c += life.documents ? 0.05 : -0.16;
    if (life.collaborator) c -= 0.2;
  }
  if (life.flagged && !citizenExit) c -= 0.15;
  c -= livingChildren(life).length * (citizenExit ? 0.03 : 0.08);
  if (spouse(life)) c -= citizenExit ? 0.02 : 0.04;
  if (life.player.health < 35) c -= 0.08;
  const cap = citizenExit ? 0.86 : 0.62;
  return Math.max(citizenExit ? 0.45 : 0.05, Math.min(cap, c));
}

function checkpointRoad(life: Life, dest?: Place) {
  const free = life.place === "Poland" || life.place === "Germany" || life.place === "Czechia" || life.place === "England" || life.place === "Kyiv" || life.place === "Lviv" || life.place === "Dnipro" || life.place === "Kharkiv" || life.place === "Odesa" || life.place === "Vinnytsia" || life.place === "Chernihiv" || life.place === "Uzhhorod";
  if (free) return false;
  if (life.place === "Donetsk" && (life.year > 2014 || life.month >= 5)) return !dest || dest !== "Donetsk";
  if (life.place === "Mariupol" && life.year >= 2022 && life.year <= 2023) return true;
  if (life.place === "Russia" && dest && dest !== "Russia" && !(life.papers === "ru" || life.papers === "both")) return true;
  return false;
}

function failLeave(life: Life, dest?: Place): Life {
  let life0: Life = { ...life, road: null, transit: false };
  if (!checkpointRoad(life0, dest)) {
    const country = dest ? countryName(dest, "en") : "there";
    const countryUk = dest ? countryName(dest, "uk") : "туди";
    const r = roll(life0);
    const s = r.life;
    if (dest && dest === s.place) {
      return say(stats(s, { happiness: -1 }), "The train inside the country is full. You stay where you are and try again next month. Nobody stops you. There is no checkpoint.", "Поїзд усередині країни повний. Ви лишаєтесь де є і спробуєте наступного місяця. Вас ніхто не зупиняє. Блокпоста немає.");
    }
    const lines: [string, string][] = [
      [`The visa for ${country} is refused. You are still free to be where you are. The fee is gone. You can apply again.`, `Візу до країни ${countryUk} не дають. Ви й далі вільні там, де є. Збір зник. Можна подати ще раз.`],
      [`The flight to ${country} is cancelled. You sleep in the same city. This is a booking, not a checkpoint.`, `Рейс до країни ${countryUk} скасовують. Ви спите в тому самому місті. Це бронювання, не блокпост.`],
      [`The papers for ${country} come back short one stamp. You do not go. You are not under occupation here.`, `На паперах для країни ${countryUk} бракує однієї печатки. Ви не їдете. Тут ви не під окупацією.`],
    ];
    const line = lines[Math.floor(r.n * lines.length) % lines.length];
    return say(stats(s, { happiness: -2 }), line[0], line[1]);
  }
  const legalExit = life0.place === "Russia" && (life0.papers === "ru" || life0.papers === "both");
  if (legalExit) {
    return say(stats(life0, { happiness: -3 }), "The visa is refused. You are still in Russia. The fee is gone. You can try again.", "Візу не дають. Ви все ще в Росії. Збір зник. Можна спробувати ще.");
  }
  const r = roll(life0);
  let s = r.life;
  s = { ...s, flagged: true };
  if (r.n < 0.05 && (s.year >= 2015 || s.place === "Mariupol")) {
    return die(s, "You did not come back from the road.", "Ви не повернулися з дороги.");
  }
  if (r.n < 0.28) {
    s = stats(s, { health: -16, happiness: -10, money: -3000 });
    return say(s, "They beat you and send you back. Your name is written down.", "Вас б'ють і повертають. Прізвище записують.");
  }
  if (r.n < 0.48) {
    s = setPaper({ ...stats(s, { happiness: -8, money: -2000 }), documents: false }, "passport", "seized");
    return say(s, "They take the passport out of the folder and send you back. It is seized, not lost in a drawer.", "Забирають паспорт із теки і повертають вас. Вилучено, не загублено в шухляді.");
  }
  s = stats(s, { happiness: -6 });
  return say(s, "You are turned around. The money for the attempt is gone. You sleep in the same room.", "Вас розвертають. Гроші за спробу зникли. Ви спите в тій самій кімнаті.");
}

function arrive(life: Life, place: Place, en: string, uk: string, city?: string): Life {
  const from = life.place;
  const cityId = city || (CITIES.some((c) => c.id === place) ? place : "rostov");
  const owned = life.home === "owned";
  const ownedName = PROPERTIES.find((p) => p.id === life.property);
  const fromJob = life.job;
  const fromSide = life.sideJob;
  const paid = fromJob !== "none" && fromJob !== "school" && fromJob !== "child" && fromJob !== "student";
  const wasStudent = fromJob === "student";
  const hadSide = !!fromSide && fromSide !== "none";
  let s: Life = {
    ...life,
    place,
    city: cityId,
    home: owned ? "room" : life.home,
    property: null,
    job: fromJob === "school" || fromJob === "child" ? fromJob : "none",
    sideJob: "none",
    major: wasStudent ? null : life.major,
    jobMonths: fromJob === "school" || fromJob === "child" ? life.jobMonths : 0,
    jobYears: fromJob === "school" || fromJob === "child" ? life.jobYears : 0,
  };
  if (from === "Donetsk" && place !== "Donetsk") s = ribbon(s, `Left Donetsk for ${cityLabel(cityId, "en")} in ${s.year}.`, `Виїхали з Донецька до міста ${cityLabel(cityId, "uk")} у ${s.year}.`);
  s = say(s, en, uk);
  if (owned) s = say(s, `You leave the ${ownedName ? ownedName.en.toLowerCase() : "flat"} behind. In ${cityLabel(cityId, "en")} you rent a room.`, `Ви лишаєте ${ownedName ? ownedName.uk.toLowerCase() : "квартиру"}. У місті ${cityLabel(cityId, "uk")} винаймаєте кімнату.`);
  const found: string[] = [];
  const foundUk: string[] = [];
  s = {
    ...s,
    people: s.people.map((p) => {
      const comes = p.alive && !p.taken && (p.together || p.relation === "spouse" || p.relation === "engaged" || (p.relation === "child" && p.age < 18));
      if (!comes) return p;
      if ((p.relation === "spouse" || p.relation === "engaged") && p.age >= 18 && p.job !== "school" && p.job !== "child" && p.job !== "home" && p.job !== "none") {
        const pool = ["shop", "cleaner", "factory", "construction", "clerk", "cook", "market"];
        const next = pool[Math.abs([...p.id].reduce((n, ch) => n + ch.charCodeAt(0), 0)) % pool.length];
        if (p.relation === "spouse") {
          found.push(`${p.first} loses the old job and finds work here as a ${jobName(next, "en", p.gender)}.`);
          foundUk.push(`${p.first} втрачає стару роботу і знаходить тут місце: ${jobName(next, "uk", p.gender)}.`);
        }
        return { ...p, city: cityId, place, job: next };
      }
      return { ...p, city: cityId, place };
    }),
  };
  const withYou = s.people.filter((p) => p.alive && !p.taken && p.city === cityId && (p.relation === "spouse" || p.relation === "engaged" || p.relation === "child"));
  if (withYou.length) s = say(s, `${withYou.map((p) => p.first).join(", ")} comes with you to ${cityLabel(cityId, "en")}.`, `${withYou.map((p) => p.first).join(", ")} їде з вами до міста ${cityLabel(cityId, "uk")}.`);
  if (paid || wasStudent || hadSide) {
    const bits = [
      paid ? `${jobName(fromJob, "en", s.player.gender)} does not come with you.` : "",
      wasStudent ? "The university stays in the city you left. You are not enrolled here." : "",
      hadSide ? `The part-time job (${jobName(fromSide || "none", "en", s.player.gender)}) ends.` : "",
      `You have to find work again in ${cityLabel(cityId, "en")}.`,
    ].filter(Boolean);
    const bitsUk = [
      paid ? `${jobName(fromJob, "uk", s.player.gender)} з вами не їде.` : "",
      wasStudent ? "Університет лишається в місті, яке ви покинули. Тут ви не студент." : "",
      hadSide ? `Підробіток (${jobName(fromSide || "none", "uk", s.player.gender)}) закінчується.` : "",
      `Роботу в місті ${cityLabel(cityId, "uk")} треба шукати знову.`,
    ].filter(Boolean);
    s = say(s, bits.join(" "), bitsUk.join(" "));
  }
  if (found.length) s = say(s, found.join(" "), foundUk.join(" "));
  s = rememberLeft(s, cityId);
  s = { ...s, crew: null };
  return s;
}
function placeNameUk(p: Place) {
  return ({ Donetsk: "Донецька", Dnipro: "Дніпра", Kyiv: "Києва", Kharkiv: "Харкова", Lviv: "Львова", Mariupol: "Маріуполя", Odesa: "Одеси", Zaporizhzhia: "Запоріжжя", Vinnytsia: "Вінниці", Chernihiv: "Чернігова", Uzhhorod: "Ужгорода", Russia: "Росії", Poland: "Польщі", Germany: "Німеччини", Czechia: "Чехії", England: "Англії" } as Record<Place, string>)[p];
}

function movePlan(life: Life, dest: "lviv" | "poland" | "germany" | "czechia") {
  if (dest === "lviv") return { cost: life.place === "Donetsk" ? 14000 : 4000, base: life.place === "Donetsk" ? 0.12 : 0.55 };
  if (dest === "poland") {
    const fromEast = life.place === "Russia";
    const fromEu = life.place === "Germany" || life.place === "Czechia" || life.place === "England";
    return {
      cost: fromEast ? 28000 : fromEu ? 5000 : 14000,
      base: fromEast ? 0.16 : fromEu ? 0.6 : life.place === "Lviv" || life.year >= 2022 ? 0.4 : 0.18,
    };
  }
  if (dest === "germany") {
    const near = life.place === "Poland" || life.place === "Czechia" || life.place === "England";
    return {
      cost: life.place === "Russia" ? 36000 : near ? 8000 : 18000,
      base: life.place === "Russia" ? 0.08 : near ? 0.55 : life.year >= 2022 ? 0.34 : 0.16,
    };
  }
  const near = life.place === "Poland" || life.place === "Germany" || life.place === "England" || life.place === "Lviv";
  return {
    cost: life.place === "Russia" ? 32000 : near ? 6000 : 12000,
    base: life.place === "Russia" ? 0.08 : near ? 0.5 : life.year >= 2022 ? 0.36 : 0.18,
  };
}

function roadChance(life: Life, base: number, dest: Place) {
  let c = chanceOf(life, base, dest);
  if (life.car) c += 0.1;
  c -= livingChildren(life).length * 0.04;
  if (holding(life, "passport")) c += 0.08;
  else c -= 0.2;
  if (paperState(life, "passport") === "hidden") c -= 0.05;
  const russian = life.papers === "ru" || life.papers === "both";
  if (russian && dest === "Russia") c += 0.22;
  if (life.papers === "ru" && dest !== "Russia" && dest !== "Donetsk") c -= 0.08;
  return Math.max(0.04, Math.min(0.96, c));
}

function fieldCard(life: Life): Card {
  const road = life.road;
  const dest = cityLabel(road?.city || road?.place || life.place, "en");
  const destUk = cityLabel(road?.city || road?.place || life.place, "uk");
  const desk = road ? !checkpointRoad(life, road.place) : true;
  const who = life.people.filter((p) => p.alive && !p.taken && (p.together || p.relation === "spouse" || p.relation === "engaged" || (p.relation === "child" && p.age < 18)));
  const names = who.map((p) => p.first).join(", ");
  const withEn = names ? `${names} ${who.length === 1 ? "is" : "are"} with you. ` : "";
  const withUk = names ? `${names} з вами. ` : "";
  return card(desk ? "road-field" : "road-field",
    desk ? bi("The night on the way", "Ніч у дорозі") : bi("A night between places", "Ніч між містами"),
    desk
      ? bi(`You are not in ${dest} yet. ${life.car ? "The car is not on this train. " : ""}${withEn}You can go on in the morning, or turn back. The fare is already spent.`, `Вас ще немає в місті ${destUk}. ${withUk}Вранці можна їхати далі або повернутись. За проїзд уже сплачено.`)
      : bi(`You spend the night short of ${dest}. ${life.car ? "The car is here. " : "You are on foot. "}${withEn}A field, a shoulder, a bench. You can try the last leg, or turn back.`, `Ніч, не доїхавши до міста ${destUk}. ${life.car ? "Машина тут. " : "Ви пішки. "}${withUk}Поле, узбіччя, лавка. Можна пройти останню ділянку або повернутись.`),
    [ch("go", "Go on", "Їхати далі"), ch("back", "Turn back", "Повернутись")],
  );
}

function completeRoad(life: Life): Life {
  const road = life.road;
  if (!road) return life;
  let s = arrive({ ...life, road: null, transit: false }, road.place, road.okEn, road.okUk, road.city);
  const d = s.people.find((p) => p.alive && !p.taken && p.relation === "dating" && (p.city || p.place) !== (s.city || s.place))
    ?? s.people.find((p) => p.alive && !p.taken && p.relation === "engaged" && !p.together && (p.city || p.place) !== (s.city || s.place));
  if (d) {
    s = enqueue(s, card("come-with", bi(d.first, d.first), bi(
      `${d.first} is not your spouse. Ask ${obj(d.gender, "en")} to come, or stay without them. They will remember if you leave them.`,
      `${d.first} — не чоловік і не дружина. Покликати з собою чи лишити. Вони запам'ятають, якщо ви поїдете без них.`,
    ), [
      ch("ask", `Ask ${d.first} to come`, `Покликати ${d.first}`),
      ch("alone", "Go alone", "Їхати самим"),
    ], undefined, d.id));
  }
  return s;
}

function resolveRoad(life: Life, id: string, choice: string): Life {
  const road = life.road;
  if (!road) return say(life, "You are not on the road.", "Ви не в дорозі.");
  if (choice === "back") {
    return say({ ...life, road: null, transit: false }, "You turn around. The money for the ticket stays spent. You sleep in the city you paid to leave.", "Ви розвертаєтесь. Гроші за квиток лишаються витраченими. Ви спите в місті, з якого платили, щоб виїхати.");
  }
  if (id === "road-check") {
    const r = roll(life);
    let s = r.life;
    if (r.n < roadChance(s, road.base, road.place)) {
      s = { ...s, road: { ...road, stage: "field" }, transit: true };
      const desk = !checkpointRoad(s, road.place);
      return say(s,
        desk ? "The desk stamps what you showed. You are not in the city yet. The next month is the night on the way. No wage until you arrive." : "They wave you past the checkpoint. You are not in the city yet. The next month is a night between places. No wage until you arrive.",
        desk ? "На столі ставлять печатку на те, що ви показали. Вас ще немає в місті. Наступний місяць — ніч у дорозі. Зарплати немає, поки не доїдете." : "На блокпості махають рукою. Вас ще немає в місті. Наступний місяць — ніч між містами. Зарплати немає, поки не доїдете.");
    }
    return failLeave(s, road.place);
  }
  const r = roll(life);
  let s = r.life;
  if (r.n < Math.min(0.94, roadChance(s, road.base, road.place) + 0.2)) return completeRoad(s);
  return say({ ...s, transit: true }, "The road stops. You are stuck between places for another month. Nobody pays you while you wait.", "Дорога стає. Ви застрягли між містами ще на місяць. Поки чекаєте, вам ніхто не платить.");
}

function tryMove(life: Life, place: Place, cost: number, base: number, okEn: string, okUk: string, city?: string): Life {
  if (life.road) return say(life, "You are already between places. Age up. The road is the next card.", "Ви вже між містами. Посуньте час. Дорога — це наступна картка.");
  if (life.player.money < cost) {
    return say(life, `You need ${moneyText(life, cost, "en")} for that. You have ${moneyText(life, life.player.money, "en")}.`, `Для цього треба ${moneyText(life, cost, "uk")}. У вас ${moneyText(life, life.player.money, "uk")}.`);
  }
  let s = stats(life, { money: -cost });
  const cityId = city || place;
  const desk = !checkpointRoad(s, place);
  const russian = s.papers === "ru" || s.papers === "both";
  const who = s.people.filter((p) => p.alive && !p.taken && (p.together || p.relation === "spouse" || p.relation === "engaged" || (p.relation === "child" && p.age < 18))).map((p) => p.first);
  const pass = paperState(s, "passport");
  s = { ...s, transit: true, road: { place, city: cityId, base, okEn, okUk, stage: "checkpoint" } };
  return enqueue(s, card("road-check",
    desk ? bi("The desk", "Стіл") : bi("The checkpoint", "Блокпост"),
    bi(
      `You paid ${moneyText(life, cost, "en")} toward ${cityLabel(cityId, "en")}. ${s.car ? "The car is in this." : "There is no car."} ${who.length ? `${who.join(", ")} would come if you get through.` : "You are the only one in it."} Passport: ${pass}. ${russian && place === "Russia" ? "A Russian passport makes this eastern road easier." : ""} ${russian && place !== "Russia" && desk ? "The Russian passport makes this a visa desk, not a welcome." : ""} ${life.papers === "ru" && !desk && place !== "Russia" ? "A Russian passport makes the western checkpoint harder." : ""} You can still turn around. The money stays spent.`,
      `Ви заплатили ${moneyText(life, cost, "uk")} у бік міста ${cityLabel(cityId, "uk")}. ${s.car ? "Машина в цьому." : "Машини немає."} ${who.length ? `${who.join(", ")} поїдуть, якщо пройдете.` : "У цьому лише ви."} Паспорт: ${pass}. ${russian && place === "Russia" ? "Російський паспорт робить східну дорогу легшою." : ""} ${russian && place !== "Russia" && desk ? "Російський паспорт робить це візовим столом, не запрошенням." : ""} ${life.papers === "ru" && !desk && place !== "Russia" ? "Російський паспорт робить західний блокпост важчим." : ""} Можна ще розвернутись. Гроші лишаються витраченими.`,
    ),
    [ch("go", desk ? "Show the papers" : "Go to the checkpoint", desk ? "Показати папери" : "Іти на блокпост"), ch("back", "Turn around", "Розвернутись")],
  ));
}

function takeChild(life: Life, id: string): Life {
  const kid = life.people.find((p) => p.id === id);
  if (!kid) return life;
  let s = patchPerson(life, id, (p) => ({ ...p, taken: true }));
  s = stats(s, { happiness: -42 });
  s = ribbon(s, `${kid.first} was taken in ${s.year}.`, `${kid.first} забирають у ${s.year}.`);
  return say(s,
    `${kid.first} is taken. You are not told where. The register is a list. Your child is on it. The list is not the same thing as getting ${obj(kid.gender, "en")} back.`,
    `${kid.first} забирають. Куди — не кажуть. Реєстр — це список. Ваша дитина в ньому. Список — не те саме, що повернути ${obj(kid.gender, "uk")}.`);
}

function geneOf(p: { gender?: Gender; nose?: number; jaw?: number; brows?: number; lips?: number }, fallback: number) {
  return {
    nose: p.nose ?? fallback,
    jaw: p.jaw ?? (p.gender === "man" ? 3 : 1),
    brows: p.brows ?? (p.gender === "man" ? 3 : 1),
    lips: p.lips ?? (p.gender === "woman" ? 3 : 1),
  };
}

function inheritFrom(life: Life, other: Person | undefined, gender: Gender) {
  let s = life;
  const a = life.player;
  const ag = geneOf(a, 2);
  const bg = geneOf(other ?? a, 2);
  const blend = (x: number, y: number) => {
    const r = roll(s);
    s = r.life;
    if (r.n < 0.42) return x;
    if (r.n < 0.84) return y;
    return Math.max(0, Math.min(4, Math.round((x + y) / 2 + (r.n > 0.92 ? 1 : -1))));
  };
  let r = roll(s); s = r.life;
  const skin = r.n < 0.45 ? a.skin : r.n < 0.9 ? (other?.skin ?? a.skin) : Math.round((a.skin + (other?.skin ?? a.skin)) / 2) % 5;
  r = roll(s); s = r.life;
  const hairColor = r.n < 0.5 ? a.hairColor : (other?.hairColor ?? a.hairColor);
  r = roll(s); s = r.life;
  const eyes: Eyes = r.n < 0.47 ? a.eyes : r.n < 0.94 ? (other?.eyes ?? a.eyes) : (["brown", "green", "blue", "grey"] as Eyes[])[Math.floor(r.n * 40) % 4];
  r = roll(s); s = r.life;
  const freckles = (!!a.freckles || !!other?.freckles) && r.n < (a.freckles && other?.freckles ? 0.8 : 0.5);
  r = roll(s); s = r.life;
  const looks = clamp(Math.round((a.looks + (other?.looks ?? a.looks)) / 2 + (r.n * 18 - 9)));
  r = roll(s); s = r.life;
  const smarts = clamp(Math.round((a.smarts + (other?.smarts ?? 50)) / 2 + (r.n * 16 - 8)));
  const hairStyle: HairStyle = gender === "woman"
    ? (a.gender === "woman" && (HAIR_WOMEN as string[]).includes(a.hairStyle) ? a.hairStyle : other?.gender === "woman" && other.hairStyle && (HAIR_WOMEN as string[]).includes(other.hairStyle) ? other.hairStyle : "long")
    : (a.gender === "man" && (HAIR_MEN as string[]).includes(a.hairStyle) ? a.hairStyle : other?.gender === "man" && other.hairStyle && (HAIR_MEN as string[]).includes(other.hairStyle) ? other.hairStyle : "short");
  return {
    life: s,
    look: {
      skin, hairColor, eyes, freckles, looks, smarts, hairStyle,
      nose: blend(ag.nose, bg.nose),
      jaw: blend(ag.jaw, bg.jaw),
      brows: blend(ag.brows, bg.brows),
      lips: blend(ag.lips, bg.lips),
      build: "slight" as Build,
    },
  };
}

function startBaby(life: Life, otherId: string, how: "born" | "adopted", lead?: Bi): Life {
  let s = life;
  const r = roll(s);
  s = r.life;
  const gender: Gender = r.n < 0.5 ? "woman" : "man";
  const other = s.people.find((p) => p.id === otherId);
  const got = inheritFrom(s, other, gender);
  s = got.life;
  const look = got.look;
  const girl = gender === "woman";
  const seen = other
    ? bi(` You can see yourself and ${other.first} in the face.`, ` В обличчі видно вас і ${other.first}.`)
    : bi(" You can see your own face.", " В обличчі видно вас.");
  const surnames = parentSurnames(s, other, gender);
  const otherRole = other?.gender === "man" ? "the baby's father" : "the baby's mother";
  const otherRoleUk = other?.gender === "man" ? "батько дитини" : "мати дитини";
  const prompt: NamePrompt = {
    kind: "name", id: "name-child", gender, otherId, how,
    ...look,
    motherLast: surnames.yours,
    fatherLast: surnames.theirs,
    yoursLast: surnames.yours,
    otherLast: surnames.theirs,
    otherFirst: other?.first,
    title: how === "adopted" ? bi("The adoption", "Усиновлення") : bi(girl ? "A girl" : "A boy", girl ? "Дівчинка" : "Хлопчик"),
    body: how === "adopted"
      ? bi(`${lead?.en ?? "The adoption is approved."} It's a ${girl ? "girl" : "boy"}.${seen.en} Give the first name. Then choose your surname, or ${other ? `${other.first}'s, ${otherRole}` : "the other parent's"}.`, `${lead?.uk ?? "Усиновлення погоджено."} Це ${girl ? "дівчинка" : "хлопчик"}.${seen.uk} Дайте ім'я. Потім ваше прізвище або прізвище ${other ? `${other.first} (${otherRoleUk})` : "другого з батьків"}.`)
      : bi(`${lead ? `${lead.en} ` : ""}It's a ${girl ? "girl" : "boy"}.${seen.en} Give the first name. Then choose your surname, or ${other ? `${other.first}'s, ${otherRole}` : "the other parent's"}.`, `${lead ? `${lead.uk} ` : ""}Це ${girl ? "дівчинка" : "хлопчик"}.${seen.uk} Дайте ім'я. Потім ваше прізвище або прізвище ${other ? `${other.first} (${otherRoleUk})` : "другого з батьків"}.`),
  };
  return { ...s, pending: prompt };
}

function scenarioCard(life: Life): Card | null {
  const id = `sc-${life.year}-${life.month}`;
  if (life.seen.includes(id)) return null;
  const n = (life.year * 12 + life.month) % 8;
  const city = hereName(life, "en");
  const cityUk = hereName(life, "uk");
  if (n === 0) return card(id, bi("A bag", "Сумка"), bi(`A neighbour in ${city} asks you to keep a bag overnight. He will not say what is in it.`, `Сусід у місті ${cityUk} просить перетримати сумку до ранку. Що в ній, не каже.`), [ch("keep", "Keep it", "Перетримати"), ch("refuse", "Refuse", "Відмовити")]);
  if (n === 1) return card(id, bi("On the stair", "На сходах"), bi("You find a fold of cash on the stair. Nobody is looking up.", "На сходах лежить пачка грошей. Ніхто не дивиться вгору."), [ch("pocket", "Take it", "Взяти"), ch("handin", "Leave it where it is", "Лишити, де лежить")]);
  if (n === 2) return card(id, bi("A loan", "Позика"), bi(`Someone you know in ${city} asks to borrow a month of wages. They say it is for medicine.`, `Знайомий у місті ${cityUk} просить позичити місячну зарплату. Каже, що на ліки.`), [ch("lend", "Lend it", "Позичити"), ch("nolend", "Say you don't have it", "Сказати, що немає")]);
  if (n === 3) return card(id, bi("Extra shift", "Додаткова зміна"), bi("A man offers cash for a night shift. Less than the work is worth. He does not want your name on a paper.", "Чоловік пропонує готівку за нічну зміну. Менше, ніж робота варта. Прізвища на папері він не хоче."), [ch("shift", "Take the shift", "Взяти зміну"), ch("noshift", "Turn it down", "Відмовитися")]);
  if (n === 4) return card(id, bi("The phone", "Телефон"), bi(`At a stop in ${city} a stranger asks to use your phone. He is in a hurry.`, `На зупинці в місті ${cityUk} незнайомець просить ваш телефон. Він поспішає.`), [ch("givephone", "Hand it over", "Дати"), ch("nophone", "Say it is dead", "Сказати, що розряджений")]);
  if (n === 5) {
    const parent = life.people.find((p) => p.alive && p.relation === "parent");
    if (parent) return card(id, bi(parent.first, parent.first), bi(`${parent.first} calls from ${livesIn(parent, "en")}. The line is bad.`, `${parent.first} телефонує з міста ${livesIn(parent, "uk")}. Зв'язок поганий.`), [ch("talktalk", "Stay on the line", "Лишитися на лінії"), ch("later", "Say you will call back", "Сказати, що передзвоните")], undefined, parent.id);
  }
  if (n === 6 && life.home === "room") return card(id, bi("The rent", "Оренда"), bi(`The landlord in ${city} wants more next month. He does not write it down.`, `Господар у місті ${cityUk} хоче більше з наступного місяця. На папері цього немає.`), [ch("paymore", "Agree", "Погодитися"), ch("argue", "Argue", "Сперечатися")]);
  return card(id, bi("The queue", "Черга"), bi(`A clinic queue in ${city}. Someone offers to sell you their place.`, `Черга в поліклініці, ${cityUk}. Хтось пропонує продати своє місце.`), [ch("buyplace", "Pay for the place", "Заплатити за місце"), ch("waitq", "Wait", "Чекати")]);
}

function resolveScenario(life: Life, choice: string): Life {
  const bit = price(life, 0.35);
  if (choice === "keep") {
    const r = roll(life);
    if (r.n < 0.22) return say(stats({ ...r.life, flagged: true }, { happiness: -6 }), "In the morning two men come for the bag. They also write your name.", "Вранці по сумку приходять двоє. Прізвище теж записують.");
    return say(stats(r.life, { money: bit, happiness: -2 }), "He collects the bag and leaves some cash. You still do not know what was in it.", "Він забирає сумку і лишає трохи грошей. Ви так і не знаєте, що там було.");
  }
  if (choice === "refuse") return say(stats(life, { happiness: 1 }), "You refuse. He does not knock again.", "Ви відмовляєте. Більше він не стукає.");
  if (choice === "pocket") return say(stats(life, { money: price(life, 0.4), happiness: -1 }), "You take the cash. You do not tell anyone.", "Ви берете гроші. Нікому не кажете.");
  if (choice === "handin") return say(stats(life, { happiness: 2 }), "You leave it. By evening it is gone anyway.", "Ви лишаєте. До вечора грошей усе одно немає.");
  if (choice === "lend") {
    if (life.player.money < price(life, 1)) return say(life, "You do not have a month of wages to lend.", "Місячної зарплати, щоб позичити, у вас немає.");
    const r = roll(stats(life, { money: -price(life, 1) }));
    if (r.n < 0.45) return say(r.life, "The money does not come back.", "Гроші не повертаються.");
    return say(stats(r.life, { money: price(life, 1), happiness: 2 }), "They pay you back the next month.", "Наступного місяця вам повертають.");
  }
  if (choice === "nolend") return say(life, "You say no. The friendship is thinner after that.", "Ви кажете ні. Після цього дружба тонша.");
  if (choice === "shift") return say(stats(life, { money: price(life, 0.25), health: -2, happiness: -1 }), "You work the night. The cash is real. Your name is not on anything.", "Ви працюєте ніч. Готівка справжня. Прізвища ніде немає.");
  if (choice === "noshift") return say(life, "You turn it down.", "Ви відмовляєтесь.");
  if (choice === "givephone") return say(stats(life, { happiness: -1 }), "He talks for a minute and gives it back. You do not know who he called.", "Він говорить хвилину і повертає. Ви не знаєте, кому він дзвонив.");
  if (choice === "nophone") return say(life, "You say the battery is dead. He walks on.", "Ви кажете, що батарея сіла. Він іде далі.");
  if (choice === "talktalk") return say(stats(life, { happiness: 2 }), "You stay on the line until it drops.", "Ви лишаєтесь на лінії, поки вона не обривається.");
  if (choice === "later") return say(stats(life, { happiness: -1 }), "You say you will call back. The evening goes and you do not.", "Ви кажете, що передзвоните. Вечір минає, і ви не дзвоните.");
  if (choice === "paymore") return say(stats(life, { money: -price(life, 0.15), happiness: -2 }), "You agree. Next month the room costs more.", "Ви погоджуєтесь. Наступного місяця кімната дорожча.");
  if (choice === "argue") return say(stats(life, { happiness: -2 }), "You argue. He says the next person will pay it. He does not put you out tonight.", "Ви сперечаєтесь. Він каже, що наступний заплатить. Сьогодні вас не виганяє.");
  if (choice === "buyplace") {
    if (life.player.money < bit) return say(life, "You cannot pay for the place in the queue.", "За місце в черзі заплатити не можете.");
    return say(stats(life, { money: -bit, health: 2 }), "You pay. You are seen before noon.", "Ви платите. Вас приймають до полудня.");
  }
  return say(stats(life, { health: -1 }), "You wait. The doctor leaves before you reach the door.", "Ви чекаєте. Лікар іде, перш ніж ви доходите до дверей.");
}

function narrateMonth(before: Life, after: Life, id: string, choice: string, who?: string): Life {
  if (id.startsWith("exam-") && after.schoolClass) {
    const mark = after.schoolClass.mark;
    const failed = after.schoolClass.failed > (before.schoolClass?.failed ?? 0);
    if (failed) return say(after, `The year fails. The mark is ${mark} out of 12. You repeat.`, `Рік не зданий. Оцінка ${mark} з 12. Ви лишаєтесь на другий рік.`);
    return say(after, `The mark is ${mark} out of 12.`, `Оцінка ${mark} з 12.`);
  }
  if (id.startsWith("uniexam-") && after.uniClass) {
    const counts = after.uniCounts !== false && after.uniClass.recognized;
    return say(after, counts
      ? `The exam is marked ${after.uniClass.mark}%. This diploma can still count.`
      : `The exam is marked ${after.uniClass.mark}%. This diploma may not count once you leave.`,
    counts
      ? `Сесія: ${after.uniClass.mark}%. Цей диплом іще може рахуватися.`
      : `Сесія: ${after.uniClass.mark}%. За виїздом цей диплом можуть не зарахувати.`);
  }
  if (id.startsWith("shift-")) {
    const up = (after.crew?.rank ?? 0) > (before.crew?.rank ?? 0);
    if (up) return say(after, `Rank ${(after.crew?.rank ?? 0) + 1}. The wage moves with the rank. You cannot ask again until next year.`, `Розряд ${(after.crew?.rank ?? 0) + 1}. Зарплата рухається разом із розрядом. До наступного року просити не можна.`);
    if (choice === "ask" && before.crew?.asked === before.year) return say(after, "You already asked this year. A raise is once a year.", "Ви вже просили цього року. Підвищення — раз на рік.");
    if (choice === "ask") return say(after, "They say no. Most asks end this way. Next year, not this one.", "Кажуть ні. Більшість прохань так і закінчуються. Наступного року, не цього.");
    return say(after, "You keep your head down. The shift stays the same.", "Ви не висовуєтесь. Зміна та сама.");
  }
  if (id.startsWith("kidill-")) {
    const cost = choice === "clinic" ? 1500 : choice === "medicine" ? 800 : 0;
    if (choice !== "wait" && before.player.money < cost) return say(after, "You don't have the money. The illness stays.", "Грошей немає. Хвороба лишається.");
    const kid = after.people.find((p) => p.id === who);
    if (choice === "wait") return say(after, `${kid?.first ?? "The child"} stays ill. You waited.`, `${kid?.first ?? "Дитина"} лишається хворою. Ви чекали.`);
    return say(after, `${kid?.first ?? "The child"} is treated. It costs ${moneyText(before, cost)}.`, `${kid?.first ?? "Дитину"} лікують. Це коштує ${moneyText(before, cost)}.`);
  }
  if ((id.startsWith("bday-") || id.startsWith("deport-")) && choice === "west") {
    const kid = before.people.find((p) => p.id === who);
    return say(after, `${kid?.first ?? "The child"} goes west with a relative. They are not in the flat.`, `${kid?.first ?? "Дитина"} їде на захід із родичем. У квартирі їх немає.`);
  }
  if (id.startsWith("deport-") && choice === "hide") return say(after, "You hide them. The list does not get the name this month.", "Ви їх ховаєте. Цього місяця списку немає імені.");
  if (id.startsWith("deport-") && choice === "refuse") return say(after, "You refuse the list. They write your name instead.", "Ви відмовляєтесь від списку. Замість цього записують ваше прізвище.");
  if (id.startsWith("cold-") && choice === "go") return say(after, "You spend the day. It is warmer than it was.", "Ви проводите день. Тепліше, ніж було.");
  if (id.startsWith("cold-")) return say(after, "You let it cool.", "Ви лишаєте, щоб хололо.");
  if (id.startsWith("league-")) {
    const prize = after.player.money - before.player.money;
    return say(after, prize > 0 ? `The season pays ${moneyText(before, prize)}.` : "The season ends. There is no prize.", prize > 0 ? `Сезон платить ${moneyText(before, prize)}.` : "Сезон закінчується. Призу немає.");
  }
  if (id.startsWith("langfire-")) {
    if (after.job === "none" && before.job !== "none") return say(after, "The job ends. It was the language.", "Робота закінчується. Через мову.");
    return say(after, "You still have the shift. They heard you.", "Зміна ще ваша. Вони вас чули.");
  }
  if (id.startsWith("friendbreak-")) {
    const p = before.people.find((x) => x.id === who);
    if (choice === "let") return say(after, `${p?.first ?? "They"} are not your friend after that.`, `${p?.first ?? "Вони"} після цього не друг.`);
    return say(after, `${p?.first ?? "They"} stays.`, `${p?.first ?? "Вони"} лишається.`);
  }
  if (id.startsWith("fight-") && choice === "join") return say(after, "You join the fight. Your lip splits. Both names go in the book.", "Ви влізаєте в бійку. Губина тріскається. Обидва прізвища йдуть у журнал.");
  if (id.startsWith("fight-")) return say(after, "You walk away. The corridor stays loud behind you.", "Ви проходите. Коридор лишається гучним за спиною.");
  if (id.startsWith("close-")) return say(after, "The place is shut. You are not employed.", "Місце зачинене. Ви не працюєте.");
  if (id.startsWith("mate-")) return say(after, "The desk stays empty.", "Парта лишається порожня.");
  if (id.startsWith("convert-")) return say(after, "You take what the rate left you.", "Ви берете те, що лишив курс.");
  if (id.startsWith("seize-")) return say(after, "The paper is gone from the folder.", "Папірця в теці більше немає.");
  if (id.startsWith("langschool-")) return say(after, "The lesson is in the other language now.", "Урок тепер іншою мовою.");
  if (id.startsWith("bday-")) return say(after, "You mark the day. They stay.", "Ви позначаєте день. Вони лишаються.");
  if (id === "dorm-pick") return say(after, choice === "dorm" ? "You take the dorm." : "You study from home.", choice === "dorm" ? "Ви берете гуртожиток." : "Ви вчитесь з дому.");
  return after;
}

function resolveDateOut(life: Life, choice: string, who: string): Life {
  const p = life.people.find((x) => x.id === who);
  if (!p) return life;
  if (choice === "back") return life;
  const share = choice === "cafe" ? 0.35 : choice === "walk" ? 0.05 : 0;
  const cost = share ? price(life, share) : 0;
  if (life.player.money < cost) return say(life, `That evening is ${moneyText(life, cost)}. You don't have it.`, `Цей вечір коштує ${moneyText(life, cost)}. У вас цього немає.`);
  const where = choice === "cafe" ? "a cafe" : choice === "walk" ? "a walk" : "the flat";
  const whereUk = choice === "cafe" ? "кафе" : choice === "walk" ? "прогулянка" : "квартира";
  let s = stats(patchPerson(life, who, (q) => ({ ...q, love: clamp(q.love + (choice === "home" ? 5 : 8)), closeness: clamp(q.closeness + 5), seenAt: life.year * 12 + life.month })), { money: -cost, happiness: 4 });
  return say(s, `You take ${p.first} to ${where}. It costs ${moneyText(life, cost)}.`, `Ви ведете ${p.first}: ${whereUk}. Це коштує ${moneyText(life, cost)}.`);
}

function resolveWedding(life: Life, choice: string, who: string): Life {
  if (choice === "back") return say(life, "You stay engaged. The wedding is not today.", "Ви лишаєтесь зарученими. Весілля не сьогодні.");
  const share = choice === "guests" ? 5.5 : 2.2;
  return wed(life, who, share);
}

function resolveWedName(life: Life, choice: string, who: string): Life {
  const p = life.people.find((x) => x.id === who);
  if (!p) return life;
  if (choice === "theirs") {
    const last = lastNameFor(life.player.gender, p.last);
    return say({ ...life, player: { ...life.player, last } }, `You take ${p.first}'s surname. You are ${life.player.first} ${last}.`, `Ви берете прізвище ${p.first}. Ви ${life.player.first} ${last}.`);
  }
  if (choice === "yours") {
    const last = lastNameFor(p.gender, life.player.last);
    return say(patchPerson(life, who, (q) => ({ ...q, last })), `${p.first} takes your surname. They are ${p.first} ${last}. You stay ${life.player.last}.`, `${p.first} бере ваше прізвище. Тепер ${p.first} ${last}. Ви лишаєтесь ${life.player.last}.`);
  }
  return say(life, `You both keep the names you had. You are ${life.player.last}. ${p.first} is ${p.last}.`, `Ви обидва лишаєте свої прізвища. Ви ${life.player.last}. ${p.first} — ${p.last}.`);
}

function resolve(life: Life, id: string, choice: string, who?: string): Life {
  if (id.startsWith("iv-")) return resolveInterview(life, id, choice);
  if (id.startsWith("do-")) {
    if (choice === "back" || choice === "no" || choice === "not") return life;
    return act(life, id.slice(3), choice);
  }
  if (id === "road-check" || id === "road-field") return resolveRoad(life, id, choice);
  if (id.startsWith("dateout-") && who) return resolveDateOut(life, choice, who);
  if (id === "wedding" && who) return resolveWedding(life, choice, who);
  if (id.startsWith("wed-name") && who) return resolveWedName(life, choice, who);
  const monthHit = resolveMonthCard(life, id, choice, who);
  if (monthHit) return narrateMonth(life, monthHit, id, choice, who);
  if (id.startsWith("sc-")) return resolveScenario(life, choice);
  if (id.startsWith("wm-")) return resolveWar(life, id.split("-")[3] || "shell", choice);
  if (id === "apr2014") {
    if (choice === "stay") return say(stats(life, { happiness: -5 }), "You stay in the room. You hear trucks, then shouting a long way off. Nobody knocks.", "Ви лишаєтесь у кімнаті. Чути вантажівки, потім далекі крики. У двері ніхто не стукає.");
    if (choice === "sleep") return say(stats(life, { health: 2, happiness: 1 }), "You sleep. The noise is still there when you wake.", "Ви спите. Коли прокидаєтесь, шум іще є.");
    if (choice === "cry") return say(stats(life, { happiness: -2 }), "You cry until someone picks you up. They do not explain the trucks.", "Ви плачете, поки вас не беруть на руки. Вантажівки вам не пояснюють.");
    if (choice === "quiet") return say(life, "You stay quiet. A hand stays on your back.", "Ви мовчите. Рука лишається на спині.");
    if (choice === "school") return say(stats(life, { smarts: 1, happiness: -2 }), "You ask to go to school. They say not tomorrow. You do sums at the table instead.", "Ви проситесь до школи. Кажуть: завтра ні. Замість цього рахуєте за столом.");
    if (choice === "home") return say(stats(life, { happiness: -1 }), "You stay home. The courtyard is empty in the afternoon.", "Ви лишаєтесь вдома. Вдень двір порожній.");
    if (choice === "listen") return say(stats(life, { smarts: 2, happiness: -3 }), "Through the door you hear the word republic, and your mother's voice go flat.", "Крізь двері чуєте слово «республіка», і голос матері стає рівним.");
    if (choice === "ask") return say(stats(life, { happiness: -2, smarts: 1 }), "You ask what they will do. They say they do not know yet. That is the whole answer.", "Ви питаєте, що вони робитимуть. Кажуть, що ще не знають. Це вся відповідь.");
    if (choice === "look") {
      const r = roll(life);
      if (r.n < 0.34) {
        const s = stats(r.life, { health: -20, smarts: 2 }, bi("You were hit near the administration and you did not get up.", "Вас ударило біля адміністрації, і ви не підвелися."));
        if (s.dead) return s;
        return say({ ...s, flagged: r.n < 0.12 }, "You get as far as the administration. Someone fires. A piece of stone cuts your arm. You go home holding it. A man looked at your face.", "Ви доходите до адміністрації. Хтось стріляє. Камінь січе руку. Ви йдете додому, тримаючись за неї. Чоловік подивився вам в обличчя.");
      }
      return say(stats(r.life, { smarts: 4, happiness: -7 }), "You see the flags and the rifles at the doors. Nobody asks your name. You leave before they do.", "Ви бачите прапори і рушниці при дверях. Імені не питають. Ви йдете, поки не спитали.");
    }
    return say(stats(life, { smarts: 2 }), "You write down the trains toward Dnipro. Half of them are cancelled by evening. The list is still worth having.", "Ви записуєте поїзди на Дніпро. До вечора половину скасовують. Список усе одно вартий того.");
  }
  if (id === "y2015") {
    if (choice === "shelter") return say(stats(life, { health: 2, happiness: -8 }), "You sleep in the basement. In the morning a shed in the yard is gone. The people in the basement are still there.", "Ви спите в підвалі. Вранці сараю у дворі немає. Люди в підвалі ще там.");
    if (choice === "work") {
      const r = roll(life);
      if (r.n < 0.28) {
        const s = stats(r.life, { health: -24 }, bi("You were outside when a shell hit.", "Ви були надворі, коли вдарив снаряд."));
        if (s.dead) return s;
        return say(s, "You go to work. A blast throws you into a wall. You miss two weeks. The wage for those weeks does not come.", "Ви йдете на роботу. Вибух кидає вас у стіну. Два тижні вас немає. Зарплати за них немає.");
      }
      return say(stats(r.life, { money: 1500, happiness: -5 }), "You go to work. The walk is the dangerous part. The wage arrives late.", "Ви ходите на роботу. Небезпечна частина — дорога. Зарплата приходить пізно.");
    }
    return tryMove(life, "Dnipro", 6000, 0.28, "You get through toward Dnipro while the talks are the excuse on the road.", "Ви проїжджаєте в бік Дніпра, поки переговори є приводом на дорозі.");
  }
  if (id === "y2016") {
    if (choice === "papers") return say(stats({ ...life, documents: true, papers: "ua" }, { happiness: -4, money: -2500 }), "You keep the Ukrainian citizenship and refuse the other paper. The clerk pays you less for it.", "Ви лишаєте українське громадянство і відмовляєтесь від іншого папірця. Чиновник платить за це менше.");
    if (choice === "local") return say({ ...stats(life, { money: 2000 }), documents: false, papers: "ru" }, "You take a Russian passport. The wage is paid. The Ukrainian citizenship is no longer in your hands.", "Ви берете російський паспорт. Зарплату платять. Українського громадянства у вас у руках більше немає.");
    return say({ ...stats(life, { money: 800, smarts: 1 }), documents: true, papers: "both", flagged: true }, "You take the local papers and you keep the Ukrainian passport hidden. If the wrong person finds both, your name is written down.", "Ви берете місцеві папірці і ховаєте український паспорт. Якщо не та людина знайде обидва, прізвище запишуть.");
  }
  if (id === "y2017" || id === "y2019") {
    if (choice === "stay" || choice === "news") return say(stats(life, { happiness: choice === "news" ? -2 : 0 }), choice === "news" ? "You go to work. The phone stays in your pocket." : "You turn around. The room is where it was.", choice === "news" ? "Ви йдете на роботу. Телефон лишається в кишені." : "Ви розвертаєтесь. Кімната там, де була.");
    if (choice === "bribe") {
      let s = tryMove(stats(life, { happiness: -4 }), "Dnipro", 15000, 0.34, "The money changes hands. You are through, toward Dnipro. You do not feel clean.", "Гроші переходять з рук у руки. Вас пропускають у бік Дніпра. Чисто вам від цього не є.");
      if (s.place === "Donetsk") {
        const r = roll(s);
        if (r.n < 0.35) return say({ ...stats(r.life, { happiness: -6 }), flagged: true }, "He takes the money and he does not wave you through. He writes the name.", "Він бере гроші і не махає рукою. Він записує прізвище.");
      }
      return s;
    }
    const cost = life.documents ? 4000 : 9000;
    const base = life.documents ? 0.3 : 0.14;
    return tryMove(life, "Dnipro", cost, base, "The queue takes most of a day. They let you through. Dnipro by the next morning.", "Черга з'їдає майже день. Вас пропускають. Наступного ранку ви в Дніпрі.");
  }
  if (id === "y2020") {
    if (choice === "clinic") return life.player.money < 2000 ? say(life, "The clinic wants 2,000. You don't have it.", "Поліклініка хоче 2 000. У вас їх немає.") : say(stats(life, { health: 8, money: -2000 }), "The clinic gives you what they have. You go home.", "Поліклініка дає те, що в них є. Ви йдете додому.");
    if (choice === "cross") return say(stats({ ...life, flagged: true }, { happiness: -5 }), "The checkpoint is shut. They take your name for coming anyway. You go home.", "Блокпост зачинений. Прізвище все одно записують, бо ви прийшли. Ви йдете додому.");
    return say(stats(life, { health: 1, happiness: -4 }), "You stay in. The cough passes. The crossings stay shut.", "Ви сидите вдома. Кашель минає. Переходи лишаються зачиненими.");
  }
  if (id.startsWith("rumour-")) {
    if (choice === "hide") return say(stats(life, { happiness: -6, money: -1500 }), "You stay off the street. The job notices. Nobody comes to the door this time.", "Ви не виходите. На роботі помічають. Цього разу у двері ніхто не приходить.");
    if (choice === "leave") return tryMove(life, "Dnipro", 8000, 0.22, "You leave before anyone reads a list out loud.", "Ви їдете, поки список не читають уголос.");
    return say(stats(life, { happiness: -4 }), "You go to work. Nobody stops you. You still don't know if the list was real.", "Ви ходите на роботу. Ніхто не зупиняє. Чи був список справжнім, ви так і не знаєте.");
  }
  if (id === "news-2015") {
    if (choice === "call") return say(stats(life, { happiness: -6 }), "Someone answers. They are alive. They will not say more on the phone.", "Хтось бере слухавку. Вони живі. Більше по телефону не скажуть.");
    return say(life, "You go to work. In the evening the phone is still there.", "Ви йдете на роботу. Увечері телефон усе ще там.");
  }
  if (id === "camp-2022" && who) {
    const name = life.people.find((p) => p.id === who)?.first ?? "";
    if (choice === "refuse") return say(stats(life, { happiness: -8 }), `You refuse. ${name} stays. The woman from the school writes your name down anyway.`, `Ви відмовляєте. ${name} лишається. Жінка зі школи все одно записує ваше прізвище.`);
    if (choice === "sign") return takeChild(life, who);
    return tryMove(life, "Dnipro", 7000, 0.2, `You get ${name} out. One bag. Dnipro.`, `Ви вивозите ${name}. Одна сумка. Дніпро.`);
  }
  if (id === "draft-2022") {
    if (choice === "hide") return say(stats({ ...life, flagged: true }, { happiness: -10, health: -5 }), "You sleep in other flats. They come to yours and find it empty. They will come again.", "Ви спите в чужих квартирах. Вони приходять до вашої і не застають. Прийдуть ще.");
    if (choice === "leave") return tryMove(life, "Dnipro", 9000, 0.18, "You get out before the second knock.", "Ви виїжджаєте до другого стуку.");
    const r = roll(life);
    if (r.n < 0.28) return die(r.life, "You reported. They sent you to the front they were building. You did not come back.", "Ви з'явилися. Вас послали на фронт, який вони будували. Ви не повернулися.");
    return say(stats(r.life, { health: -28, happiness: -32 }), "You report. They put you in a unit. You are not asked which war you think this is. You are alive at the end of the year. You are not the same.", "Ви з'являєтесь. Вас ставлять у підрозділ. Ніхто не питає, якою ви вважаєте цю війну. На кінець року ви живі. Ви вже не той.");
  }
  if (id === "city-2022") {
    if (choice === "hide") return say(stats(life, { happiness: -7 }), "You keep the flat shut. The year is sirens and rumours.", "Квартира зачинена. Рік — це сирени і чутки.");
    if (choice === "leave") return tryMove(life, "Dnipro", 8000, 0.2, "You get out toward Dnipro.", "Ви виїжджаєте в бік Дніпра.");
    return say(stats(life, { money: 1000, happiness: -5 }), "You open the door of the shop. People buy bread and do not talk.", "Ви відчиняєте двері крамниці. Люди купують хліб і не розмовляють.");
  }
  if (id === "mariupol-2022") {
    if (choice === "basement") {
      const r = roll(life);
      if (r.n < 0.22) return die(r.life, "The basement did not hold.", "Підвал не втримався.");
      return arrive(stats(r.life, { health: -24, happiness: -28 }), "Dnipro", "You stay until a bus is allowed out. You reach Dnipro thinner than you left.", "Ви лишаєтесь, поки не випускають автобус. До Дніпра ви доїжджаєте худіші, ніж їхали.");
    }
    const r = roll(stats(life, { money: -1500 }));
    if (r.n < 0.3) return die(r.life, "You did not get through the road out of Mariupol.", "Ви не проїхали дорогою з Маріуполя.");
    if (r.n < 0.6) return arrive(stats(r.life, { health: -20, happiness: -16 }), "Dnipro", "You get onto the evacuation road. You are hurt. You are in Dnipro.", "Ви виходите на дорогу евакуації. Вас поранено. Ви в Дніпрі.");
    return arrive(r.life, "Dnipro", "The evacuation road holds long enough. You are in Dnipro with what you could carry.", "Дорога евакуації тримається достатньо довго. Ви в Дніпрі з тим, що змогли нести.");
  }
  if (id === "kharkiv-2022") {
    if (choice === "metro") return say(stats(life, { health: 3, happiness: -8 }), "You sleep in the metro. In the morning the room is still there.", "Ви спите в метро. Вранці кімната ще є.");
    if (choice === "lviv") return tryMove(life, "Lviv", 3500, 0.55, "The train west is standing room only. You are in Lviv.", "У поїзді на захід стоять у проході. Ви у Львові.");
    return say(stats(life, { happiness: -8, health: -8 }), "You stay. The glass rattles. The room is still a room.", "Ви лишаєтесь. Скло дрижить. Кімната ще кімната.");
  }
  if (id === "kyiv-2022") {
    if (choice === "lviv") return tryMove(life, "Lviv", 3000, 0.6, "You are on the train to Lviv.", "Ви в поїзді до Львова.");
    return say(stats(life, { happiness: -6 }), "You stay. The column does not take the city. The year is sirens and work.", "Ви лишаєтесь. Колона міста не бере. Рік — сирени і робота.");
  }
  if (id === "dnipro-2022") {
    if (choice === "floor") return say(stats(life, { happiness: 5, money: -2500 }), "A woman and her son sleep on your floor for eleven nights. Then a cousin finds them a room.", "Жінка з сином сплять на вашій підлозі одинадцять ночей. Потім двоюрідний брат знаходить їм кімнату.");
    if (choice === "lviv") return tryMove(life, "Lviv", 3000, 0.58, "You move to Lviv.", "Ви переїжджаєте до Львова.");
    return say(life, "You keep the door shut and you keep the job. People knock. You do not always open it.", "Двері зачинені, робота лишається. Люди стукають. Ви не завжди відчиняєте.");
  }
  if (id === "lviv-2022") {
    if (choice === "poland") return tryMove(life, "Poland", 12000, 0.4, "You cross into Poland. A hall, a cot, a stamp.", "Ви перетинаєте кордон із Польщею. Зал, ліжко, печатка.");
    return say(stats(life, { happiness: -3 }), "You find a corner and, later, work. Lviv is not Donetsk. That is both the point and the loss.", "Ви знаходите куток і згодом роботу. Львів — не Донецьк. У цьому і сенс, і втрата.");
  }
  if (id === "poland-2022") {
    if (choice === "back") return arrive(life, "Lviv", "You go back as far as Lviv.", "Ви повертаєтесь, але лише до Львова.");
    return say(stats(life, { happiness: 2 }), "You stay. Work is slow to come. The language sits in your mouth like a stone.", "Ви лишаєтесь. Робота приходить повільно. Мова лежить у роті як камінь.");
  }
  if (id === "eu-2022") {
    if (choice === "lviv") return tryMove(life, "Lviv", 4000, 0.62, "You go back as far as Lviv.", "Ви повертаєтесь, але лише до Львова.");
    return say(stats(life, { happiness: -2 }), "You stay. The news is on. Your street here is quiet. That is not the same as home.", "Ви лишаєтесь. Новини йдуть. Вулиця тут тиха. Це не те саме, що дім.");
  }
  if (id === "russia-2022") {
    if (choice === "out") return tryMove(life, "Poland", 28000, 0.16, "You get out on a route that costs almost everything. Poland.", "Ви виїжджаєте маршрутом, який коштує майже все. Польща.");
    return say(stats(life, { happiness: -7 }), "You stay. You watch what you say. The television in the shop is talking about a different war.", "Ви лишаєтесь. Стежите за тим, що кажете. Телевізор у крамниці розповідає про іншу війну.");
  }
  if (id === "raid-2023" && who) {
    const kid = life.people.find((p) => p.id === who);
    if (choice === "hide") {
      const r = roll(life);
      if (r.n < 0.28) return say(stats(r.life, { happiness: -10 }), `They search the flat and do not find ${kid?.first ?? "the child"}. They say they will come back.`, `Вони обшукують квартиру і не знаходять ${kid?.first ?? "дитину"}. Кажуть, що повернуться.`);
      return takeChild(r.life, who);
    }
    if (choice === "leave") return tryMove(life, "Dnipro", 5000, 0.16, `You leave with ${kid?.first ?? "the child"} and almost nothing.`, `Ви їдете з ${kid?.first ?? "дитиною"} і майже ні з чим.`);
    return takeChild(life, who);
  }
  if (id === "search-2023" && who) {
    const kid = life.people.find((p) => p.id === who);
    if (choice === "wait") return say(life, `You do not have the money. ${kid?.first ?? "Your child"} stays on the list.`, `Грошей немає. ${kid?.first ?? "Дитина"} лишається в списку.`);
    if (life.player.money < 15000) return say(life, "The lawyer wants 15,000 before she opens a file. You don't have it.", "Адвокатка хоче 15 000, перш ніж відкриє справу. У вас їх немає.");
    let s = stats(life, { money: -15000 });
    const r = roll(s);
    s = r.life;
    if (r.n < 0.22) {
      s = patchPerson(s, who, (p) => ({ ...p, taken: false }));
      s = stats(s, { happiness: 20 });
      s = ribbon(s, `${kid?.first ?? "A child"} came back in ${s.year}.`, `${kid?.first ?? "Дитина"} повертається в ${s.year}.`);
      return say(s, `${kid?.first} is brought back. ${cap(subj(kid?.gender ?? "woman", "en"))} does not want to talk about the school on the first night.`, `${kid?.first} повертають. Про школу ${subj(kid?.gender ?? "woman", "uk")} першої ночі говорити не хоче.`);
    }
    return say(s, `The money is spent. ${kid?.first} is not found this year.`, `Гроші витрачено. ${kid?.first} цього року не знаходять.`);
  }
  if (id === "stay-2023") {
    if (choice === "leave") return tryMove(life, "Dnipro", 10000, 0.16, "You get out. Dnipro.", "Ви виїжджаєте. Дніпро.");
    return say(life, "You keep the job. The quiet is not peace.", "Ви лишаєте роботу. Тиша — це не мир.");
  }
  if (id.startsWith("school-") && who) {
    const kid = life.people.find((p) => p.id === who);
    if (choice === "home") return say(stats(life, { happiness: -4, smarts: 1 }), `You keep ${kid?.first} home. You teach letters at the table. It is not a school.`, `Ви лишаєте ${kid?.first} вдома. Вчите літери за столом. Це не школа.`);
    if (choice === "leave") return tryMove(life, "Dnipro", 8000, 0.24, `You leave because of the school. ${kid?.first} starts again in Dnipro.`, `Ви їдете через школу. ${kid?.first} починає знову в Дніпрі.`);
    return say(life, `${kid?.first} goes to school. You pack the bag the night before.`, `${kid?.first} іде до школи. Рюкзак ви збираєте звечора.`);
  }
  if (id.startsWith("want-child") && who) {
    if (choice === "no") return say(patchPerson(stats(life, { happiness: -2 }), who, (q) => ({ ...q, love: clamp(q.love - 8) })), "Not this year. The question stays in the room.", "Не цього року. Питання лишається в кімнаті.");
    return tryChild(life, who);
  }
  if (id.startsWith("propose-you") && who) {
    const p = life.people.find((x) => x.id === who);
    if (choice === "yes" && p) {
      let s = patchPerson(life, who, (q) => ({ ...q, relation: "engaged", love: clamp(q.love + 12), together: true }));
      s = ribbon(s, `Engaged to ${p.first} in ${s.year}.`, `Заручини з ${p.first} у ${s.year}.`);
      return say(stats(s, { happiness: 8 }), `You and ${p.first} are engaged. The wedding is not today. It costs money, and you choose the day.`, `Ви і ${p.first} заручені. Весілля не сьогодні. Воно коштує гроші, і день обираєте ви.`);
    }
    return say(patchPerson(life, who!, (q) => ({ ...q, love: clamp(q.love - 14) })), `${p?.first} goes quiet after that.`, `${p?.first} після цього замовкає.`);
  }
  if (id.startsWith("wed-you") && who) {
    if (choice === "wait") return say(life, "You put the wedding off. You are still engaged.", "Ви відкладаєте весілля. Ви ще заручені.");
    return wed(life, who);
  }
  if (id.startsWith("work-late")) {
    if (choice === "quit") return say({ ...life, job: "none", jobYears: 0 }, "You quit. The money stops.", "Ви звільняєтесь. Гроші зупиняються.");
    return say(stats(life, { happiness: -4 }), "You stay. The wage comes two weeks late, then a month late.", "Ви лишаєтесь. Зарплата запізнюється на два тижні, потім на місяць.");
  }
  if (id.startsWith("ill-")) {
    if (choice === "clinic") {
      if (life.player.money < 2500) return say(stats(life, { health: -10 }), "You cannot pay. You stay in bed. It takes longer.", "Заплатити не можете. Лежите. Це триває довше.");
      return say(stats(life, { health: 7, money: -2500 }), "The clinic helps. You are back after a week, poorer.", "Поліклініка допомагає. Через тиждень ви знову на ногах, бідніші.");
    }
    return say(stats(life, { health: -12, happiness: -5 }), "You wait it out. You lose the month.", "Ви перечікуєте. Місяць зникає.");
  }
  if (id.startsWith("siren-")) {
    if (choice === "basement") return say(stats(life, { happiness: -2 }), "You sit in the basement until it stops.", "Ви сидите в підвалі, поки не стихне.");
    if (choice === "street") {
      const s = stats(life, { health: -10, happiness: -5 }, bi("You went out during the siren and did not come back.", "Ви вийшли під час сирени і не повернулися."));
      if (s.dead) return s;
      return say(s, "You go out during the siren. You get back. It was a stupid minute.", "Ви виходите під час сирени. Повертаєтесь. Це була дурна хвилина.");
    }
    return say(stats(life, { happiness: -3 }), "You stay where you are. The building holds this time.", "Ви лишаєтесь де є. Цього разу будинок тримається.");
  }
  if (id.startsWith("hit-")) {
    if (choice === "hospital") {
      if (life.player.money < 3000) return say(stats(life, { health: -6 }), "The hospital wants money you do not have. You go back to the room.", "Лікарня хоче гроші, яких немає. Ви повертаєтесь у кімнату.");
      return say(stats(life, { health: 8, money: -3000 }), "They clean the cut. You go home the same day.", "Поріз обробляють. Того ж дня ви вдома.");
    }
    if (choice === "basement") return say(stats(life, { happiness: -4, health: 2 }), "You sit in the basement until the stairwell is quiet.", "Ви сидите в підвалі, поки на сходах не стихає.");
    return say(stats(life, { happiness: -6, health: -4 }), "You tape plastic over the frame. The room is colder.", "Ви заклеюєте раму плівкою. У кімнаті холодніше.");
  }
  if (id.startsWith("debt-")) {
    if (choice === "pay") return say(stats(life, { money: -Math.min(8000, Math.max(0, life.player.money)), happiness: -4 }), "You put what you have in his hand. He says he will be back if it is short.", "Ви кладете те, що є, йому в руку. Він каже, що повернеться, якщо не вистачить.");
    if (choice === "plead") return say({ ...life, garnish: life.garnish + 10000 }, "You promise the next wage. He agrees, and he will collect it.", "Ви обіцяєте наступну зарплату. Він згоден і забере її.");
    const r = roll(life);
    if (r.n < 0.45) {
      const s = stats(r.life, { health: -18, happiness: -8 }, bi("The man who came for the debt did not leave you alive.", "Чоловік, який прийшов по борг, не лишив вас живими."));
      if (s.dead) return s;
      return say(s, "He does not leave quietly. You are on the floor. The debt is still there.", "Він не йде тихо. Ви на підлозі. Борг на місці.");
    }
    return say(stats(r.life, { happiness: -4 }), "He looks at you, says a date, and goes. You have not won.", "Він дивиться на вас, називає дату і йде. Ви не виграли.");
  }
  if (id === "date" && who) {
    const p = life.people.find((x) => x.id === who);
    if (!p) return life;
    if (choice === "pass") return say({ ...life, people: life.people.filter((x) => x.id !== who) }, `You let ${p.first} walk on.`, `Ви даєте ${p.first} піти.`);
    const r = roll(life);
    const chance = 0.18 + life.player.looks / 280 + life.player.happiness / 500 - (life.collaborator ? 0.15 : 0);
    if (r.n < chance) return say(patchPerson(r.life, who, (q) => ({ ...q, relation: "dating", love: 46, closeness: 28 })), `${p.first} says yes. You see each other again on Thursday.`, `${p.first} каже так. Ви бачитесь знову в четвер.`);
    return say({ ...r.life, people: r.life.people.filter((x) => x.id !== who) }, `${p.first} is polite and does not give you a number.`, `${p.first} ввічливо не дає номера.`);
  }
  if (id === "come-with" && who) {
    const p = life.people.find((x) => x.id === who);
    if (!p) return life;
    if (choice === "alone") return say(patchPerson(life, who, (q) => ({ ...q, relation: "ex", love: clamp(q.love - 20) })), `You go without ${p.first}. They will remember it.`, `Ви їдете без ${p.first}. Вони це запам'ятають.`);
    if (p.love >= 55) {
      return say(patchPerson(life, who, (q) => ({
        ...q,
        city: life.city,
        place: life.place,
        together: true,
        grudge: (q.grudge ?? []).filter((g) => g !== "left"),
      })), `${p.first} comes with you.`, `${p.first} їде з вами.`);
    }
    return say(patchPerson(life, who, (q) => ({ ...q, relation: "ex" })), `${p.first} will not leave.`, `${p.first} не поїде.`);
  }
  if (id.startsWith("pull-")) {
    if (choice === "go") return tryMove(life, "Dnipro", 9000, 0.14, "The road holds. You are in Dnipro, still with the unit. It was not given to you. You asked, and this time it worked.", "Дорога тримається. Ви в Дніпрі, ще з підрозділом. Вам це не подарували. Ви попросили, і цього разу вийшло.");
    return say(stats({ ...life, flagged: true }, { happiness: -6 }), "You stay in Donetsk. The unit goes without you. People here will hear which uniform you wore.", "Ви лишаєтесь у Донецьку. Підрозділ їде без вас. Тут почують, яку форму ви носили.");
  }
  if (id.startsWith("sick-")) return resolveSick(life, choice);
  if (id === "leave" || id === "leave-city") return resolveLeave(life, choice);
  return life;
}

function countryBucket(place: Place): string {
  if (place === "Russia" || place === "Poland" || place === "Germany" || place === "Czechia" || place === "England") return place;
  return "Ukraine";
}
const COUNTRY_ORDER = ["Ukraine", "Russia", "Poland", "Germany", "Czechia", "England"];
const COUNTRY_LABEL: Record<string, [string, string]> = {
  Ukraine: ["Ukraine", "Україна"],
  Russia: ["Russia", "Росія"],
  Poland: ["Poland", "Польща"],
  Germany: ["Germany", "Німеччина"],
  Czechia: ["Czechia", "Чехія"],
  England: ["England", "Англія"],
};

function fare(life: Life, choice: string): { place: Place; city: string; cost: number; base: number; en: string; uk: string } | null {
  const key = choice.toLowerCase();
  const preset: Record<string, { place: Place; city: string; share: number; base: number; en: string; uk: string }> = {
    rostov: { place: "Russia", city: "rostov", share: 0.9, base: 0.48, en: "The bus reaches Rostov-on-Don. The queue was long. The questions were short.", uk: "Автобус доїжджає до Ростова-на-Дону. Черга була довга. Питання короткі." },
    belgorod: { place: "Russia", city: "belgorod", share: 0.85, base: 0.46, en: "You reach Belgorod.", uk: "Ви доїжджаєте до Бєлгорода." },
    taganrog: { place: "Russia", city: "taganrog", share: 0.7, base: 0.5, en: "You reach Taganrog, on the sea, still in Russia.", uk: "Ви доїжджаєте до Таганрога, до моря, і це все ще Росія." },
    moscow: { place: "Russia", city: "moscow", share: 2.4, base: 0.34, en: "You reach Moscow. It is a bigger city and the same state.", uk: "Ви доїжджаєте до Москви. Місто більше. Держава та сама." },
    rzeszow: { place: "Poland", city: "rzeszow", share: 3.2, base: 0.22, en: "You cross into Poland and stop in Rzeszow.", uk: "Ви перетинаєте кордон із Польщею і зупиняєтесь у Ряшеві." },
    warsaw: { place: "Poland", city: "warsaw", share: 3.6, base: 0.2, en: "You reach Warsaw.", uk: "Ви доїжджаєте до Варшави." },
    krakow: { place: "Poland", city: "krakow", share: 3.4, base: 0.2, en: "You reach Krakow.", uk: "Ви доїжджаєте до Кракова." },
    wroclaw: { place: "Poland", city: "wroclaw", share: 3.5, base: 0.18, en: "You reach Wroclaw.", uk: "Ви доїжджаєте до Вроцлава." },
    berlin: { place: "Germany", city: "berlin", share: 4.2, base: 0.16, en: "You reach Berlin. A hall, a form, a language you do not have yet.", uk: "Ви доїжджаєте до Берліна. Зал, бланк, мова, якої у вас ще немає." },
    hamburg: { place: "Germany", city: "hamburg", share: 4.4, base: 0.14, en: "You reach Hamburg.", uk: "Ви доїжджаєте до Гамбурга." },
    munich: { place: "Germany", city: "munich", share: 4.8, base: 0.12, en: "You reach Munich. The rent will hurt before the work does.", uk: "Ви доїжджаєте до Мюнхена. Оренда вдарить раніше за роботу." },
    prague: { place: "Czechia", city: "prague", share: 3.8, base: 0.16, en: "You reach Prague.", uk: "Ви доїжджаєте до Праги." },
    brno: { place: "Czechia", city: "brno", share: 3.4, base: 0.18, en: "You reach Brno.", uk: "Ви доїжджаєте до Брно." },
    london: { place: "England", city: "london", share: 5.4, base: 0.1, en: "You reach London. The visa was the hard part. The rent is the next one.", uk: "Ви доїжджаєте до Лондона. Важкою була віза. Далі — оренда." },
    leeds: { place: "England", city: "leeds", share: 4.6, base: 0.12, en: "You reach Leeds. A smaller city than London, and still England.", uk: "Ви доїжджаєте до Лідса. Місто менше за Лондон, і це все ще Англія." },
  };
  const known = preset[key];
  const city = CITIES.find((c) => c.id.toLowerCase() === key);
  if (!known && !city) return null;
  const place = known?.place ?? city!.place;
  const cityId = known?.city ?? city!.id;
  const label = known ? cityLabel(cityId, "en") : city!.en;
  const labelUk = known ? cityLabel(cityId, "uk") : city!.uk;
  const same = countryBucket(life.place) === countryBucket(place) && !(life.place === "Donetsk" && (life.year > 2014 || life.month >= 5) && place !== "Donetsk");
  const fromOcc = life.place === "Donetsk" && (life.year > 2014 || life.month >= 5);
  const russianPapers = life.papers === "ru" || life.papers === "both";
  const leavingRussia = life.place === "Russia" && place !== "Russia";
  const near = life.place === "Poland" || life.place === "Germany" || life.place === "Czechia" || life.place === "England";
  let share = known?.share ?? (1.2 + (city?.cost ?? 1));
  let base = known?.base ?? 0.2;
  if (key === "dnipro") { share = life.year === 2014 ? 0.7 : fromOcc ? 1.6 : 0.55; base = life.year === 2014 ? 0.4 : fromOcc ? 0.22 : 0.72; }
  else if (key === "kyiv") { share = fromOcc ? 1.8 : 0.55; base = fromOcc ? 0.18 : 0.7; }
  else if (key === "lviv" || key === "uzhhorod") { share = fromOcc ? 1.8 : 0.7; base = fromOcc ? 0.16 : 0.62; }
  else if (fromOcc && place === "Russia") { share = known?.share ?? 0.9; base = known?.base ?? 0.46; }
  else if (fromOcc) { share = 1.6 + (city?.cost ?? 1); base = life.documents ? 0.2 : 0.1; }
  else if (same) { share = Math.max(0.22, (city?.cost ?? 0.8) * 0.28); base = 0.9; }
  else if (leavingRussia) { share = russianPapers ? 1.1 : (known?.share ?? 4) * 1.4; base = russianPapers ? 0.72 : Math.min(known?.base ?? 0.12, 0.12); }
  else if (near && place !== "Russia") { share = Math.max(0.28, (city?.cost ?? 1) * 0.35); base = 0.62; }
  const en = key === "dnipro"
    ? "You reach Dnipro. It takes longer than the timetable said, and you are searched twice."
    : key === "kyiv" ? "You reach Kyiv."
    : key === "lviv" ? "You reach Lviv."
    : known?.en ?? `The road ends in ${label}.`;
  const uk = key === "dnipro"
    ? "Ви доїжджаєте до Дніпра. Це довше, ніж у розкладі, і вас обшукують двічі."
    : key === "kyiv" ? "Ви доїжджаєте до Києва."
    : key === "lviv" ? "Ви доїжджаєте до Львова."
    : known?.uk ?? `Дорога закінчується: ${labelUk}.`;
  return { place, city: cityId, cost: price(life, share), base, en, uk };
}

function resolveLeave(life: Life, choice: string): Life {
  if (choice === "back" || choice === "stay") return say(life, "You stay.", "Ви лишаєтесь.");
  if (choice === "countries") return enqueue(life, leaveCard(life));
  if (choice.startsWith("country:")) return enqueue(life, leaveCityCard(life, choice.slice(8)));
  const key = choice.toLowerCase();
  if (key === "russia") return resolveLeave(life, "rostov");
  if (key === "poland") return resolveLeave(life, life.place === "Germany" || life.place === "Czechia" || life.place === "England" ? "warsaw" : "rzeszow");
  if (key === "germany") return resolveLeave(life, "berlin");
  if (key === "czechia") return resolveLeave(life, "prague");
  if (key === "west") return tryMove(life, "Dnipro", price(life, life.documents ? 1.8 : 3.2), life.documents ? 0.24 : 0.1, "The checkpoint lets you through. Dnipro.", "Блокпост пропускає. Дніпро.", "Dnipro");
  if (key === "return") return arrive(life, "Donetsk", "You go back to Donetsk. The room is not your old room. The same people hold the buildings.", "Ви повертаєтесь у Донецьк. Кімната не стара. Будівлі тримають ті самі люди.", "Donetsk");
  const q = fare(life, choice);
  if (q) return tryMove(life, q.place, q.cost, q.base, q.en, q.uk, q.city);
  return life;
}

function leaveCityCard(life: Life, bucket: string): Card {
  const here = (life.city || life.place).toLowerCase();
  const cities = CITIES.filter((c) => countryBucket(c.place) === bucket && c.id.toLowerCase() !== here);
  const [en, uk] = COUNTRY_LABEL[bucket] ?? [bucket, bucket];
  const choices = cities.map((c) => {
    const q = fare(life, c.id);
    const cost = q ? moneyText(life, q.cost) : "";
    const costUk = q ? moneyText(life, q.cost, "uk") : "";
    return ch(c.id, `${c.en} · ${cost}`, `${c.uk} · ${costUk}`);
  });
  choices.push(ch("countries", "Back to countries", "Назад до країн"));
  choices.push(ch("back", "Stay", "Лишитися"));
  return card("leave-city", bi(en, uk), bi(
    `Cities in ${en}. The price is the ticket. You pay it before you know if the road lets you through.`,
    `Міста: ${uk}. Ціна — це квиток. Ви платите його до того, як зрозумієте, чи дорога вас пропустить.`,
  ), choices);
}

export function leaveCard(life: Life): Card {
  const here = (life.city || life.place).toLowerCase();
  const fam = spouse(life) || engagedTo(life) || livingChildren(life).length
    ? bi(" Anyone who lives with you comes only if you actually get through.", " Усі, хто живе з вами, їдуть лише якщо ви справді проїдете.")
    : bi("", "");
  const choices = COUNTRY_ORDER.filter((bucket) => CITIES.some((c) => countryBucket(c.place) === bucket && c.id.toLowerCase() !== here))
    .map((bucket) => ch(`country:${bucket}`, COUNTRY_LABEL[bucket][0], COUNTRY_LABEL[bucket][1]));
  choices.push(ch("back", "Stay", "Лишитися"));
  const where = hereName(life, "en");
  const whereUk = hereName(life, "uk");
  const occ = life.place === "Donetsk" && (life.year > 2014 || life.month >= 5);
  return card("leave", bi("Where to", "Куди"), bi(
    `You are in ${where}. Pick a country. The city comes after you press it.${occ ? " West of Donetsk is a checkpoint. East is still Russia." : " Most attempts fail if the border is real."}${fam.en}`,
    `Ви в місті ${whereUk}. Спершу країна. Місто — після того, як натиснете.${occ ? " На захід від Донецька блокпост. На схід усе ще Росія." : " Якщо кордон справжній, більшість спроб зривається."}${fam.uk}`,
  ), choices);
}

function tryChild(life: Life, otherId: string): Life {
  const other = life.people.find((p) => p.id === otherId);
  if (!other || !other.alive) return life;
  if (life.pregnant) {
    const due = `${monthName(life.pregnant.dueMonth, "en")} ${life.pregnant.dueYear}`;
    const dueUk = `${monthName(life.pregnant.dueMonth, "uk")} ${life.pregnant.dueYear}`;
    return say(life, `A child is already coming, in ${due}.`, `Дитина вже має народитися: ${dueUk}.`);
  }
  if (life.player.age < 16 || other.age < 16) return say(life, "Not at this age.", "Не в цьому віці.");
  const bothMen = life.player.gender === "man" && other.gender === "man";
  if (bothMen) {
    if (life.player.money < 12000) return say(life, "The adoption needs 12,000 before anyone opens a file. The child would not arrive today anyway.", "Усиновлення вимагає 12 000, перш ніж хтось відкриє справу. Дитина все одно не з'явиться сьогодні.");
    let s = stats(life, { money: -12000 });
    const r = roll(s);
    s = r.life;
    if (r.n < 0.6) return conceive(s, other, "adopted");
    return say(s, "The file comes back refused. The money does not.", "Справу повертають з відмовою. Гроші не повертають.");
  }
  const r = roll(life);
  if (life.player.health < 30 && r.n < 0.25) return say(stats(r.life, { health: -6, happiness: -10 }), "It does not take. You are ill for a while.", "Не виходить. Ви якийсь час хворієте.");
  if (r.n < 0.55) return conceive(r.life, other, "born");
  return say(stats(r.life, { happiness: -4 }), "Not this time.", "Не цього разу.");
}

function conceive(life: Life, other: Person, how: "born" | "adopted", surprise = false): Life {
  const wait = how === "adopted" ? (life.pace === "year" ? 12 : 6) : (life.pace === "year" ? 12 : 9);
  const due = addMonths(life.year, life.month, wait);
  const carrier: Pregnancy["carrier"] = how === "adopted" || life.player.gender === "woman" ? "you" : "them";
  const when = `${monthName(due.month, "en")} ${due.year}`;
  const whenUk = `${monthName(due.month, "uk")} ${due.year}`;
  const yearish = life.pace === "year";
  const married = other.relation === "spouse";
  const unplanned = surprise ? "This was not planned. " : "";
  const unplannedUk = surprise ? "Це не було заплановано. " : "";
  let en: string;
  let uk: string;
  if (how === "adopted") {
    en = `The adoption is accepted. The child does not come home today. You will meet them in ${when}${yearish ? ", when the next year turns" : ""}.`;
    uk = `Усиновлення погоджено. Дитина не приїде сьогодні. Ви побачите її в ${whenUk}${yearish ? ", коли настане наступний рік" : ""}.`;
  } else if (carrier === "them") {
    en = `${unplanned}${other.first} is pregnant. The baby is due ${when}. ${yearish ? "That is the next year you move through." : "Nine months. Not today."}${married ? "" : " You do not have to be married."}`;
    uk = `${unplannedUk}${other.first} вагітна. Пологи — ${whenUk}. ${yearish ? "Це наступний рік, який ви проходите." : "Дев'ять місяців. Не сьогодні."}${married ? "" : " Шлюб для цього не потрібен."}`;
  } else {
    en = `${unplanned}You are pregnant. The baby is due ${when}. ${yearish ? "The birth is in the next year, not this one." : "Nine months. Not today."}${married ? "" : " You do not have to be married."}`;
    uk = `${unplannedUk}Ви вагітні. Пологи — ${whenUk}. ${yearish ? "Народження в наступному році, не в цьому." : "Дев'ять місяців. Не сьогодні."}${married ? "" : " Шлюб для цього не потрібен."}`;
  }
  return say({
    ...life,
    pregnant: { otherId: other.id, dueYear: due.year, dueMonth: due.month, how, carrier },
  }, en, uk);
}

function coveredFor(life: Life, other: Person) {
  const youCarry = life.player.gender === "woman";
  return youCarry ? !!life.pill : life.partnerPill === other.id;
}

function maybeSurprise(life: Life): Life {
  if (life.pregnant || life.dead || life.pending) return life;
  const partner = romantic(life);
  if (!partner || !partner.alive) return life;
  if (life.player.gender === "man" && partner.gender === "man") return life;
  if (life.player.age < 12 || partner.age < 12 || life.player.age >= 48 || partner.age >= 48) return life;
  const younger = Math.min(life.player.age, partner.age);
  const covered = coveredFor(life, partner);
  let chance = younger < 16 ? 0.004 : younger < 18 ? 0.012 : 0.03;
  if (partner.love < 45) chance *= 0.35;
  if (covered) chance = 0.003;
  const r = roll(life);
  if (r.n > chance) return r.life;
  return conceive(r.life, partner, "born", true);
}

function advancePregnancy(life: Life): Life {
  const preg = life.pregnant;
  if (!preg || life.dead) return life;
  const other = life.people.find((p) => p.id === preg.otherId);
  if (preg.how === "born" && (life.player.health < 26 || (other && !other.alive))) {
    const r = roll(life);
    if (!other?.alive || r.n < 0.12) {
      return sayAnyway(stats({ ...r.life, pregnant: null }, { health: preg.carrier === "you" ? -8 : -2, happiness: -16 }),
        other && !other.alive ? `The pregnancy ends. ${other.first} is gone.` : "The pregnancy does not hold. You are ill afterwards. There is no baby.",
        other && !other.alive ? `Вагітність обривається. ${other.first} вже немає.` : "Вагітність не втримується. Потім ви хворієте. Дитини немає.");
    }
    life = r.life;
  }
  const due = life.year > preg.dueYear || (life.year === preg.dueYear && life.month >= preg.dueMonth);
  if (!due) {
    if (preg.carrier === "you" && preg.how === "born") return stats(life, { health: -1 });
    return life;
  }
  const who = other?.first ?? "";
  const lead = preg.how === "adopted"
    ? bi(`The adoption comes through in ${monthName(life.month, "en")}.`, `Усиновлення доходить у місяці: ${monthName(life.month, "uk")}.`)
    : preg.carrier === "them"
      ? bi(`${who} gives birth.`, `${who} народжує.`)
      : bi("You give birth.", "Ви народжуєте.");
  return startBaby({ ...life, pregnant: null }, preg.otherId, preg.how, lead);
}

export function choose(life: Life, choiceId: string): Life {
  if (life.dead || !life.pending || life.pending.kind !== "choice") return life;
  const pending = life.pending;
  let s: Life = { ...life, pending: null };
  s = resolve(s, pending.id, choiceId, pending.who);
  if (s.dead) return s;
  if ((pending.id === "leave" || pending.id === "leave-city") && choiceId !== "back" && choiceId !== "stay" && choiceId !== "countries" && !choiceId.startsWith("country:") && s.place !== life.place) {
    const d = s.people.find((p) => p.alive && !p.taken && p.relation === "dating")
      ?? s.people.find((p) => p.alive && !p.taken && p.relation === "engaged" && !p.together);
    if (d) {
      s = enqueue(s, card("come-with", bi(d.first, d.first), bi(
        `${d.first} is not your spouse. Ask ${obj(d.gender, "en")} to come, or go alone.`,
        `${d.first} — не чоловік і не дружина. Покликати з собою чи їхати самим.`,
      ), [
        ch("ask", `Ask ${d.first} to come`, `Покликати ${d.first}`),
        ch("alone", "Go alone", "Їхати самим"),
      ], undefined, d.id));
    }
  }
  return showNext(s);
}

export function nameChild(life: Life, raw: string, side: "yours" | "other" | "mother" | "father" = "yours"): Life {
  if (!life.pending || life.pending.kind !== "name") return life;
  const name = capName(raw.trim().replace(/\s+/g, " "));
  if (name.length < 1 || name.length > 24) return life;
  const prompt = life.pending;
  const other = life.people.find((p) => p.id === prompt.otherId);
  const girl = prompt.gender === "woman";
  const eyeYours = (prompt.eyes ?? life.player.eyes) === life.player.eyes;
  const hairYours = (prompt.hairColor ?? life.player.hairColor) === life.player.hairColor;
  const eyeEn = eyeYours ? "your eyes" : `${other?.first ?? "the other parent's"} eyes`;
  const hairEn = hairYours ? "your hair" : `${other?.first ?? "the other parent's"} hair`;
  const eyeUk = eyeYours ? "ваші очі" : `очі ${other?.first ?? "другого з батьків"}`;
  const hairUk = hairYours ? "ваше волосся" : `волосся ${other?.first ?? "другого з батьків"}`;
  const yours = prompt.yoursLast || lastNameFor(prompt.gender, life.player.last);
  const theirs = prompt.otherLast || lastNameFor(prompt.gender, other?.last || life.player.last);
  const last = side === "other" || side === "father" ? theirs : yours;
  const child: Person = {
    id: `c${life.seed.toString(16)}`,
    first: name,
    last,
    gender: prompt.gender,
    age: 0,
    looks: prompt.looks ?? clamp(Math.round((life.player.looks + (other?.looks ?? 50)) / 2)),
    smarts: prompt.smarts ?? clamp(Math.round((life.player.smarts + (other?.smarts ?? 50)) / 2)),
    relation: "child",
    love: 86,
    closeness: 90,
    alive: true,
    taken: false,
    job: "child",
    met: life.year,
    birthMonth: life.month,
    skin: prompt.skin ?? life.player.skin,
    hairStyle: prompt.hairStyle ?? (girl ? "pixie" : "short"),
    hairColor: prompt.hairColor ?? life.player.hairColor,
    eyes: prompt.eyes ?? life.player.eyes,
    build: "slight",
    glasses: false,
    beard: false,
    freckles: !!prompt.freckles,
    shirt: girl ? 0 : 1,
    happiness: 70,
    health: 92,
    nose: prompt.nose ?? life.player.nose,
    jaw: prompt.jaw ?? life.player.jaw,
    brows: prompt.brows ?? life.player.brows,
    lips: prompt.lips ?? life.player.lips,
    nation: childNation(life, other),
    city: life.city || life.place,
    place: life.place,
    together: true,
  };
  let s: Life = { ...life, pending: null, people: [...life.people, child] };
  s = stats(s, { happiness: 12, health: prompt.how === "born" && life.player.gender === "woman" ? -6 : 0 });
  s = ribbon(s, prompt.how === "adopted" ? `Adopted ${name} in ${s.year}.` : `${name} born in ${s.year}.`, prompt.how === "adopted" ? `Усиновили ${name} у ${s.year}.` : `${name} народжується у ${s.year}.`);
  const who = girl ? "a girl" : "a boy";
  const whoUk = girl ? "дівчинка" : "хлопчик";
  return showNext(say(s,
    `${name} ${last} is ${who}. ${cap(eyeEn)} and ${hairEn}.`,
    `${name} ${last} — ${whoUk}. ${cap(eyeUk)} і ${hairUk}.`,
  ));
}

export function setLang(life: Life, lang: Lang): Life {
  return { ...life, lang };
}

export const TONGUES: { id: Tongue; en: string; uk: string }[] = [
  { id: "ru", en: "Russian", uk: "Російська" },
  { id: "ukr", en: "Ukrainian", uk: "Українська" },
  { id: "en", en: "English", uk: "Англійська" },
  { id: "pl", en: "Polish", uk: "Польська" },
  { id: "de", en: "German", uk: "Німецька" },
  { id: "cs", en: "Czech", uk: "Чеська" },
  { id: "es", en: "Spanish", uk: "Іспанська" },
  { id: "pt", en: "Portuguese", uk: "Португальська" },
];

export function tongueName(id: string, lang: Lang) {
  const t = TONGUES.find((x) => x.id === id);
  if (!t) return id;
  return lang === "uk" ? t.uk : t.en;
}

export function setPace(life: Life, pace: Pace): Life {
  if (life.pace === pace) return life;
  const en = pace === "year" ? "Time will move a year at a time. A bad month can still stop you." : pace === "half" ? "Time will move six months at a time. Illness and a war card can still stop the jump." : "Time will move one month at a time.";
  const uk = pace === "year" ? "Час іде по році. Поганий місяць все одно може вас зупинити." : pace === "half" ? "Час іде по пів року. Хвороба і картка війни все одно можуть зупинити стрибок." : "Час іде по одному місяцю.";
  return say({ ...life, pace }, en, uk);
}

export function langLevel(pct: number, lang: Lang): string {
  const steps: [number, string, string][] = [
    [100, "Fluent", "вільно"],
    [90, "Near fluent", "майже вільно"],
    [75, "Advanced", "просунутий"],
    [60, "Conversational", "розмовний"],
    [45, "Intermediate", "середній"],
    [30, "Basic", "базовий"],
    [15, "Beginner", "початковий"],
    [1, "A few words", "кілька слів"],
    [0, "Can't speak", "не говорите"],
  ];
  const hit = steps.find(([n]) => pct >= n) ?? steps[steps.length - 1];
  return lang === "uk" ? hit[2] : hit[1];
}

export function studyLanguage(life: Life, id: Tongue): Life {
  if (life.dead || life.pending) return life;
  if (life.player.age < 5) return say(life, "You are too young to study a language on purpose.", "Ви замалі, щоб навмисно вчити мову.");
  const known = life.languages ?? ["ru"];
  const name = tongueName(id, "en");
  const nameUk = tongueName(id, "uk");
  const already = known.includes(id) || (life.langProgress?.[id] ?? 0) >= 100;
  if (already) return say(life, `You already speak ${name}. Fluent.`, `Ви вже говорите: ${nameUk}. Вільно.`);
  if ((life.langYear ?? {})[id] === life.year) {
    return say(life, `You already studied ${name} in ${life.year}. One lesson a year. Next one is ${life.year + 1}.`, `Ви вже вчили ${nameUk} у ${life.year}. Один урок на рік. Наступний — ${life.year + 1}.`);
  }
  const r = roll(life);
  const gain = 10 + Math.floor(r.n * 11);
  const prev = life.langProgress?.[id] ?? (known.includes(id) ? 100 : 0);
  const next = Math.min(100, prev + gain);
  const before = langLevel(prev, "en");
  const after = langLevel(next, "en");
  const beforeUk = langLevel(prev, "uk");
  const afterUk = langLevel(next, "uk");
  const moved = before !== after;
  const base: Life = {
    ...r.life,
    langProgress: { ...(life.langProgress ?? {}), [id]: next },
    langYear: { ...(life.langYear ?? {}), [id]: life.year },
  };
  if (next >= 100) {
    return say({ ...base, languages: [...known, id] },
      `${name}: +${gain}%. ${before} becomes fluent. You can hold a conversation. You cannot study it again. There is nothing left to study.`,
      `${nameUk}: +${gain}%. ${beforeUk} стає вільним. Ви можете тримати розмову. Вчити далі нічого.`);
  }
  return say(base,
    moved
      ? `${name}: +${gain}%. ${before} becomes ${after.toLowerCase()}, ${next}%. One lesson a year. Next one is ${life.year + 1}.`
      : `${name}: +${gain}%. Still ${after.toLowerCase()}, ${next}%. One lesson a year. Next one is ${life.year + 1}.`,
    moved
      ? `${nameUk}: +${gain}%. ${beforeUk} стає: ${afterUk}, ${next}%. Один урок на рік. Наступний — ${life.year + 1}.`
      : `${nameUk}: +${gain}%. Досі ${afterUk}, ${next}%. Один урок на рік. Наступний — ${life.year + 1}.`);
}

export function setPapers(life: Life, next: Papers): Life {
  if (life.dead || life.pending) return life;
  const occupied = (life.place === "Donetsk" && life.year >= 2015) || life.place === "Russia";
  if ((next === "ru" || next === "both") && !occupied) {
    return say(life, "Nobody here is issuing a Russian passport.", "Тут російський паспорт не видають.");
  }
  if (next === "ru") {
    const citizenship = Array.from(new Set([...(life.citizenship ?? ["ua"]).filter((c) => c !== "ua"), "ru"])) as Nation[];
    let s = setPaper({ ...life, papers: "ru", documents: false, citizenship }, "passport", "seized");
    s = rememberPapers(s);
    return say(s, "You take Russian citizenship. The Ukrainian passport is seized, not hidden. East gets easier. West gets harder.", "Ви берете російське громадянство. Український паспорт вилучено, не сховано. На схід легше. На захід важче.");
  }
  if (next === "both") {
    const citizenship = Array.from(new Set([...(life.citizenship ?? []), "ua", "ru"])) as Nation[];
    let s = setPaper({ ...life, papers: "both", documents: true, flagged: true, citizenship }, "passport", "hidden");
    s = rememberPapers(s);
    return say(s, "You take the Russian passport and hide the Ukrainian one in the folder. If the wrong search finds both, your name is written down.", "Ви берете російський паспорт і ховаєте український у теці. Якщо не той обшук знайде обидва, прізвище запишуть.");
  }
  if (next === "none") {
    const s = setPaper({ ...life, papers: "none", documents: false, citizenship: (life.citizenship ?? ["ua"]).filter((c) => c !== "ua" && c !== "ru") }, "passport", "lost");
    return say(s, "You hold no papers anyone at a checkpoint wants.", "У вас немає документів, які хоче блокпост.");
  }
  const citizenship = Array.from(new Set([...(life.citizenship ?? []).filter((c) => c !== "ru"), "ua"])) as Nation[];
  return say(setPaper({ ...life, papers: "ua", documents: true, citizenship }, "passport", "held"), "You keep Ukrainian citizenship only. The passport is in the folder.", "Ви лишаєте лише українське громадянство. Паспорт у теці.");
}

export function localTongue(place: Place, year = 2014): Tongue {
  if (place === "Poland") return "pl";
  if (place === "Germany") return "de";
  if (place === "Czechia") return "cs";
  if (place === "England") return "en";
  if (place === "Russia") return "ru";
  if (place === "Donetsk" && year >= 2015) return "ru";
  return "ukr";
}

const CITIZEN_MONTHS: Record<Nation, number> = { ua: 12, ru: 18, pl: 24, de: 36, cz: 30, gb: 48 };

export function citizenList(life: Life): Nation[] {
  const fromPapers: Nation[] = life.papers === "ru" ? ["ru"] : life.papers === "both" ? ["ua", "ru"] : life.papers === "none" ? [] : ["ua"];
  return Array.from(new Set([...(life.citizenship ?? fromPapers)]));
}

export function applyCitizenship(life: Life): Life {
  if (life.dead || life.pending) return life;
  const country = nationHere(life.place);
  if (country === "ua" && life.place !== "Donetsk") {
    return say(life, "You are still in Ukraine. This office is for the country you moved to.", "Ви ще в Україні. Цей офіс — для країни, до якої ви переїхали.");
  }
  if (life.place === "Donetsk") return say(life, "There is no immigration office on this street. You already live here.", "На цій вулиці немає імміграційного офісу. Ви й так тут живете.");
  if (life.player.age < 18) return say(life, "They will not take a citizenship file from a child.", "Справу на громадянство від дитини не візьмуть.");
  const held = citizenList(life);
  const name = nationLabel(country, "en");
  const nameUk = nationLabel(country, "uk");
  if (held.includes(country)) return say(life, `You are already a citizen of ${name}.`, `Ви вже громадянин: ${nameUk}.`);
  const months = life.residentCountry === country ? (life.residentMonths ?? 0) : 0;
  const need = CITIZEN_MONTHS[country];
  if (months < need) {
    return say(life, `You have lived here ${months} month${months === 1 ? "" : "s"}. They want ${need} before they will even open a file.`, `Ви живете тут ${months} міс. Їм треба ${need}, перш ніж відкриють справу.`);
  }
  const tongue = localTongue(life.place, life.year);
  const speaks = (life.languages ?? ["ru"]).includes(tongue);
  const cost = price(life, 1.4);
  if (life.player.money < cost) return say(life, `The fee is ${moneyText(life, cost)}. You don't have it.`, `Збір ${moneyText(life, cost)}. У вас цього немає.`);
  let s = stats(life, { money: -cost });
  const r = roll(s);
  s = r.life;
  const chance = (speaks ? 0.72 : 0.18) + Math.min(0.12, (months - need) / 200);
  if (r.n > chance) {
    return say(s, speaks
      ? `The file comes back refused. The fee does not. You can apply again.`
      : `They refuse you. You do not speak ${tongueName(tongue, "en")} well enough for this office. Learn it, then try again.`,
    speaks
      ? `Справу повертають з відмовою. Збір не повертають. Можна подати ще раз.`
      : `Відмовляють. Ви недостатньо говорите: ${tongueName(tongue, "uk")}. Вивчіть, потім спробуйте ще.`);
  }
  const citizenship = Array.from(new Set([...held, country]));
  const papers: Papers = country === "ru" ? (held.includes("ua") ? "both" : "ru") : (s.papers ?? "ua");
  return say({ ...s, citizenship, papers, documents: papers !== "ru" && papers !== "none" },
    `You are a citizen of ${name}. ${held.includes("ua") ? "The Ukrainian passport is still yours." : "This is the passport you can show now."} It does not undo the years it took.`,
    `Ви громадянин: ${nameUk}. ${held.includes("ua") ? "Український паспорт іще ваш." : "Це паспорт, який тепер можна показати."} Років, які на це пішли, це не скасовує.`);
}

export function nationHere(place: Place): Nation {
  if (place === "Russia") return "ru";
  if (place === "Poland") return "pl";
  if (place === "Germany") return "de";
  if (place === "Czechia") return "cz";
  if (place === "England") return "gb";
  return "ua";
}

function personNation(life: Life, relation: Relation, age: number): Nation {
  if (relation === "parent" || relation === "sibling" || relation === "child") return "ua";
  const here = nationHere(life.place);
  if (here !== "ua") return here;
  if (life.place === "Donetsk" && life.year >= 2019 && age >= 18 && stableMod(`nat${life.seed}`, 10) < 3) return "ru";
  return "ua";
}

function childNation(life: Life, other?: Person): Nation {
  const yours = life.papers === "ru" ? "ru" : "ua";
  const theirs = other?.nation ?? "ua";
  const abroad = nationHere(life.place) !== "ua";
  if (yours === "ru" && theirs === "ru") return abroad ? nationHere(life.place) : "ru";
  if (abroad && life.papers !== "ua" && life.papers !== "both" && theirs !== "ua") return nationHere(life.place);
  return "ua";
}

export function nationOf(p: Person, life: Life): Nation {
  if (p.nation) return p.nation;
  if (p.relation === "parent" || p.relation === "sibling" || p.relation === "child") return "ua";
  return nationHere(life.place);
}

export function nationLabel(n: Nation, lang: Lang) {
  const en: Record<Nation, string> = { ua: "Ukrainian", ru: "Russian", pl: "Polish", de: "German", cz: "Czech", gb: "English" };
  const uk: Record<Nation, string> = { ua: "українське", ru: "російське", pl: "польське", de: "німецьке", cz: "чеське", gb: "англійське" };
  return lang === "uk" ? uk[n] : en[n];
}

export function occupied(life: Life) {
  return life.place === "Donetsk" && (life.year > 2014 || life.month >= 5);
}

export function occupy(life: Life, id: string): Life {
  if (life.dead || life.pending) return life;
  const here = occupied(life) || life.place === "Russia";
  if (!here) return say(life, "That choice belongs to a street under occupation, or to Russia. This is not that street.", "Цей вибір є на вулиці під окупацією або в Росії. Це не та вулиця.");
  if (life.player.age < 14 && id !== "curfew" && id !== "aid" && id !== "quiet") {
    return say(life, "You are too young. An adult makes that choice, or you stay inside.", "Ви замалі. Це вирішує дорослий, або ви сидите вдома.");
  }
  if (id === "passport") return setPapers(life, "ru");
  if (id === "both") return setPapers(life, "both");
  if (id === "keepua") return setPapers(life, "ua");
  if (id === "protest") {
    const r = roll(life);
    let s = r.life;
    if (r.n < 0.16) {
      s = rememberProtest(stats({ ...s, flagged: true }, { health: -16, happiness: -8 }, bi("You were killed at the protest.", "Вас убили на протесті.")));
      if (s.dead) return s;
      return say(s, "It does not stay a protest. You are hit, and your name is written down. You get home. People remember that you went.", "Це не лишається протестом. Вас б'ють, і прізвище записують. Ви доходите додому. Люди пам'ятають, що ви ходили.");
    }
    if (r.n < 0.42) return say(rememberProtest(stats({ ...s, flagged: true }, { happiness: -3 })), "You stand there. There is a camera. You leave before the vans. The list is not a rumour. Friends will remember.", "Ви стоїте. Є камера. Ви йдете до фургонів. Список — не чутка. Друзі запам'ятають.");
    return say(rememberProtest(stats(s, { happiness: 4 })), "You go. Not many people. You say the thing you came to say, and you leave while the square is still only a square.", "Ви йдете. Людей небагато. Ви кажете те, заради чого прийшли, і йдете, поки площа ще просто площа.");
  }
  if (id === "curfew") return say(stats(life, { happiness: -1, health: 1 }), "You stay in after the hour. The street is not yours tonight.", "Після години ви вдома. Сьогодні вулиця не ваша.");
  if (id === "aid") {
    const r = roll(life);
    if (r.n < 0.28) return say(r.life, "The aid is already gone. You stood in the queue anyway.", "Допомоги вже немає. Ви все одно стояли в черзі.");
    const gain = Math.max(200, Math.round(localAverage(life.place, life.year) * 0.08));
    return say(stats(r.life, { money: gain, happiness: 1 }), `You come back with food, and with ${moneyText(life, gain, "en")} of what they were handing out. It is not a wage.`, `Ви повертаєтесь з їжею і з ${moneyText(life, gain, "uk")} того, що роздавали. Це не зарплата.`);
  }
  if (id === "bribe") {
    const cost = Math.max(800, Math.round(localAverage(life.place, life.year) * 0.3));
    if (life.player.money < cost) return say(life, `A man at the checkpoint wants ${moneyText(life, cost, "en")}. You don't have it.`, `Чоловік на блокпосту хоче ${moneyText(life, cost, "uk")}. У вас цього немає.`);
    return say(stats({ ...life, flagged: false }, { money: -cost, happiness: -2 }), `You pay ${moneyText(life, cost, "en")}. The bag goes through. He will not remember it as a favour.`, `Ви платите ${moneyText(life, cost, "uk")}. Сумку пропускають. Він не запам'ятає це як послугу.`);
  }
  if (id === "hide") {
    const r = roll(life);
    if (r.n < 0.14) return say(stats({ ...r.life, flagged: true }, { happiness: -8 }), "Someone saw the extra boots by the door. You are asked questions. Your answers are thin.", "Хтось побачив зайві чоботи біля дверей. Вам ставлять питання. Відповіді тонкі.");
    return say(stats(r.life, { happiness: 2 }), "A neighbour needs the night. You put them in the room that does not face the street. In the morning they are gone.", "Сусіду потрібна ніч. Ви садите їх у кімнату, з якої не видно вулиці. Вранці їх уже немає.");
  }
  if (id === "summons") {
    if (life.player.gender !== "man" || life.player.age < 18 || life.player.age > 60) return say(life, "That paper is not for you.", "Цей папір не для вас.");
    const r = roll(life);
    if (r.n < 0.2) return say(stats({ ...r.life, flagged: true }, { happiness: -6 }), "You tear the summons. They already have the address. A man comes to ask why you were not at the office.", "Ви рвете повістку. Адреса в них уже є. Приходять спитати, чому вас не було в установі.");
    return say(stats(r.life, { happiness: -3 }), "You tear the summons and you do not go. They can print another one.", "Ви рвете повістку і не йдете. Вони можуть надрукувати ще одну.");
  }
  if (id === "vote") {
    const pay = Math.max(300, Math.round(localAverage(life.place, life.year) * 0.05));
    return say(stats({ ...life, collaborator: true }, { money: pay, happiness: -4 }), `You vote the way the paper is already marked. They give you ${moneyText(life, pay, "en")}. People you know saw the queue.`, `Ви голосуєте так, як папір уже позначений. Вам дають ${moneyText(life, pay, "uk")}. Знайомі бачили чергу.`);
  }
  if (id === "refusevote") return say(stats({ ...life, flagged: life.year >= 2022 || life.flagged }, { happiness: 2 }), "You do not go to the poll. In this city that is also an answer.", "Ви не йдете на дільницю. У цьому місті це теж відповідь.");
  if (id === "quiet") return say(stats(life, { happiness: -1 }), "You use the language the checkpoint is using. The conversation stays short.", "Ви говорите мовою блокпоста. Розмова лишається короткою.");
  if (id === "ukrainian") {
    const r = roll(life);
    if (r.n < 0.3) return say(stats({ ...r.life, flagged: true }, { happiness: -2 }), "You speak Ukrainian in the shop. The person behind you writes something down, or pretends not to.", "Ви говорите українською в крамниці. Людина за спиною щось записує. Або вдає, що ні.");
    return say(stats(r.life, { happiness: 2 }), "You speak Ukrainian. The woman at the counter answers in it, quietly, and then switches back.", "Ви говорите українською. Жінка за прилавком відповідає тихо, тією самою, і знову переходить.");
  }
  return life;
}

export function sitLicense(life: Life): Life {
  if (life.dead || life.pending) return life;
  if (life.license) return say(life, "You already have a driving licence.", "Посвідчення водія вже є.");
  if (life.player.age < 18) return say(life, "A driving licence is from 18.", "Посвідчення водія — з 18.");
  if (life.player.money < price(life, 1.5)) return say(life, `The test and the paper cost ${moneyText(life, price(life, 1.5))}. You don't have it.`, `Іспит і папірець коштують ${moneyText(life, price(life, 1.5))}. У вас їх немає.`);
  const r = roll(stats(life, { money: -price(life, 1.5) }));
  if (r.n < 0.22 + life.player.smarts / 220) return say({ ...r.life, license: true }, "You pass. You have a driving licence. It is not a pass through a checkpoint.", "Ви складаєте. У вас є посвідчення водія. Це не перепустка через блокпост.");
  return say(r.life, "You fail the test. The money is gone. You can try again.", "Ви не складаєте. Гроші зникли. Можна спробувати ще.");
}

const WAR_LONG: Record<string, Bi> = {
  "2014-5": bi("On 26 May 2014 Ukrainian forces tried to retake Donetsk airport from armed men who had seized it. The battle did not end that day. For the next months the airport was shelled, held, and shelled again. People in the city heard it. It was not a rumour on a phone.", "26 травня 2014 українські сили спробували повернути донецький аеропорт, який захопили озброєні люди. Бій того дня не скінчився. Місяцями аеропорт обстрілювали, тримали і знову обстрілювали. У місті це було чути. Це не була чутка в телефоні."),
  "2014-6": bi("Through June the fighting moved out of single buildings and into the region: towns, roads, and the edge of the city. Shells started landing in districts that had thought of themselves as behind the noise.", "У червні бої вийшли з окремих будівель у регіон: міста, дороги, край Донецька. Снаряди почали падати в районах, які вважали себе за шумом."),
  "2014-7": bi("On 17 July 2014 Malaysia Airlines flight MH17 was shot down over the region. All 298 people on board were killed, 80 of them children. The wreckage fell on ground people from Donetsk knew by name.", "17 липня 2014 над регіоном збили рейс MH17 Malaysia Airlines. Загинули всі 298 людей на борту, 80 з них діти. Уламки впали на землю, яку люди з Донецька знають поіменно."),
  "2014-8": bi("In late August, at Ilovaisk, Ukrainian units were promised a corridor out of an encirclement. The corridor was fired on. Hundreds were killed. In Donetsk people heard the numbers the way you hear a number when it includes someone you might know.", "Наприкінці серпня в Іловайську українським підрозділам пообіцяли коридор з оточення. По коридору вдарили. Сотні загиблих. У Донецьку ці числа чули так, як чують число, коли в ньому може бути знайомий."),
  "2014-9": bi("On 5 September 2014 the first Minsk agreement was signed. It was called a ceasefire. The shelling in Donetsk did not stop because a paper in another city said it should.", "5 вересня 2014 підписали перші Мінські угоди. Це назвали перемир'ям. Обстріл Донецька не зупинився від того, що папір в іншому місті так сказав."),
  "2014-10": bi("The airport was still being fought over into the autumn. Winter was close. In some blocks the windows were already gone, and the people who stayed taped what they could find over the frames.", "За аеропорт билися і восени. Зима була близько. У деяких будинках вікон уже не було, і ті, хто лишився, заклеювали рами тим, що знаходили."),
  "2015-1": bi("In January 2015 the fight moved onto Debaltseve, north-east of Donetsk. The town was being cut off. Donetsk itself was shelled hard through the same weeks.", "У січні 2015 бої перейшли на Дебальцеве, на північний схід від Донецька. Місто відрізали. Сам Донецьк у ті самі тижні сильно обстрілювали."),
  "2015-2": bi("Minsk II was signed on 12 February 2015. Around 18 February Debaltseve fell anyway. The agreement reduced the open battles later. It did not give the city back, and it did not make the line a border you could ignore.", "Мінськ-2 підписали 12 лютого 2015. Близько 18 лютого Дебальцеве все одно впало. Угода згодом зменшила відкриті бої. Міста вона не повернула і не зробила лінію кордоном, на який можна не зважати."),
  "2015-6": bi("By summer 2015 the line was quieter than the winter and it was not peace. Crossings existed, with queues, papers, and men who could refuse you for the look of your face.", "До літа 2015 на лінії було тихіше, ніж узимку, і це не був мир. Переходи існували: черги, документи, і чоловіки, які могли відмовити за вираз обличчя."),
  "2016-3": bi("By 2016 occupied Donetsk was on the ruble. Ukrainian banks were gone. A paper issued by the men who held the city was not a Ukrainian passport, and a Ukrainian passport was no longer something you showed at their office.", "До 2016 окупований Донецьк був на рублі. Українських банків не було. Папірець від тих, хто тримав місто, не був українським паспортом, а український паспорт уже не показували в їхній установі."),
  "2017-3": bi("In March 2017 the trade blockade across the line hardened, and enterprises in occupied Donetsk that had still answered to Ukrainian owners were seized. Work that had depended on that trade got thinner.", "У березні 2017 блокада торгівлі через лінію стала жорсткішою, а підприємства окупованого Донецька, що ще відповідали українським власникам, забрали. Робота, яка трималась на тій торгівлі, стала тоншою."),
  "2019-4": bi("Ukraine elected a president in 2019. From occupied Donetsk you could watch it on a phone. You could not stand in the queue.", "У 2019 в Україні обрали президента. З окупованого Донецька це можна було дивитися в телефоні. Стати в чергу не можна було."),
  "2020-3": bi("In March 2020 the crossings closed for the pandemic. For months the legal road west was shut. People who were on one side stayed on that side.", "У березні 2020 переходи закрили через пандемію. Місяцями легальна дорога на захід була зачинена. Хто був по один бік — там і лишався."),
  "2022-2": bi("On 24 February 2022 Russia began the full-scale invasion of Ukraine. Donetsk had already been at war for eight years. From that morning the rest of the country was in it too. Missiles, columns, and a new count of the dead.", "24 лютого 2022 Росія почала повномасштабне вторгнення в Україну. Донецьк уже вісім років був у війні. З того ранку в ній була і решта країни. Ракети, колони, і новий рахунок загиблих."),
  "2022-3": bi("On 16 March 2022 a bomb destroyed the Donetsk Regional Academic Drama Theatre in Mariupol. People sheltering there had written CHILDREN in large letters on the ground outside. Hundreds were killed.", "16 березня 2022 бомба зруйнувала Донецький академічний обласний драматичний театр у Маріуполі. Люди, які там ховалися, написали на асфальті великими літерами ДІТИ. Загинули сотні."),
  "2022-4": bi("In April 2022, after Russian forces pulled back from towns north of Kyiv, the killings in Bucha were documented. Mariupol was still encircled. Donetsk was still occupied.", "У квітні 2022, після відходу російських сил з міст на північ від Києва, зафіксували вбивства в Бучі. Маріуполь іще був в оточенні. Донецьк іще був окупований."),
  "2022-5": bi("On 20 May 2022 the last Ukrainian defenders at Azovstal in Mariupol laid down their arms under orders. The city was taken. The siege had lasted almost three months.", "20 травня 2022 останні українські захисники Азовсталі в Маріуполі склали зброю за наказом. Місто взяли. Облога тривала майже три місяці."),
  "2022-9": bi("In September 2022 Ukrainian forces retook most of the occupied part of Kharkiv region in a few days. The front moved. People who had lived under occupation for months were suddenly on the other side of it. The war did not end.", "У вересні 2022 українські сили за кілька днів повернули більшу частину окупованої Харківщини. Фронт зрушив. Люди, які місяцями жили під окупацією, раптом опинились по інший бік. Війна не скінчилась."),
  "2022-10": bi("In October 2022 the Crimean bridge was hit, and Russia answered with missiles on cities far from the 2014 line: power stations, blocks of flats, streets that had not been a front.", "У жовтні 2022 вдарили по Кримському мосту, і Росія відповіла ракетами по містах далеко від лінії 2014-го: електростанції, житлові будинки, вулиці, які не були фронтом."),
  "2022-11": bi("On 11 November 2022 Ukrainian forces entered Kherson after the Russian command pulled out of the city, the only regional capital it had taken and then left. The east of the country, including Donetsk, stayed occupied.", "11 листопада 2022 українські сили зайшли в Херсон після того, як російське командування вивело війська з міста — єдиного обласного центру, який воно взяло і потім лишило. Схід країни, включно з Донецьком, лишився окупованим."),
  "2023-6": bi("In June 2023 Ukraine began a counteroffensive along the southern and eastern front. It did not reach Donetsk. If you had left, the street you left was still not yours. If you had stayed, the occupation was still the law in the room.", "У червні 2023 Україна почала контрнаступ на південному і східному фронті. До Донецька він не дійшов. Якщо ви виїхали, вулиця, яку ви лишили, все ще не ваша. Якщо лишились — окупація все ще закон у кімнаті."),
};

export function warDetail(life: Life): Bi | null {
  if (!life.briefing) return null;
  const extra = WAR_LONG[`${life.year}-${life.month}`];
  if (!extra) return life.briefing;
  return { en: `${life.briefing.en}\n\n${extra.en}`, uk: `${life.briefing.uk}\n\n${extra.uk}` };
}

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_UK = ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];

export function monthName(month: number, lang: Lang) {
  const i = Math.min(12, Math.max(1, month)) - 1;
  const name = lang === "uk" ? MONTHS_UK[i] : MONTHS_EN[i];
  return lang === "uk" ? name : name;
}

export function whenLabel(year: number, month: number, lang: Lang) {
  const n = monthName(month, lang);
  return lang === "uk" ? `${n} ${year}` : `${n} ${year}`;
}

const WAR_NEWS: { y: number; m: number; en: string; uk: string }[] = [
  { y: 2014, m: 5, en: "26 May. The battle for Donetsk airport begins. It will go on for months.", uk: "26 травня. Починається бій за донецький аеропорт. Він триватиме місяцями." },
  { y: 2014, m: 6, en: "Fighting spreads through the region. Shells reach the city more often.", uk: "Бої розходяться регіоном. Снаряди частіше долітають до міста." },
  { y: 2014, m: 7, en: "17 July. A Malaysian airliner is shot down over the region. 298 people die, 80 of them children.", uk: "17 липня. Над регіоном збивають малайзійський літак. Гине 298 людей, 80 з них діти." },
  { y: 2014, m: 8, en: "Late August, Ilovaisk. Men are promised a corridor out. The corridor is fired on.", uk: "Кінець серпня, Іловайськ. Чоловікам обіцяють коридор. По коридору стріляють." },
  { y: 2014, m: 9, en: "5 September. A ceasefire is signed in Minsk. The shelling does not stop.", uk: "5 вересня. У Мінську підписують перемир'я. Обстріли не зупиняються." },
  { y: 2014, m: 10, en: "The airport is still being fought over. Winter is coming and the windows are already gone in some blocks.", uk: "За аеропорт іще б'ються. Зима близько, а в деяких будинках вікон уже немає." },
  { y: 2015, m: 1, en: "Debaltseve, to the north-east, is being encircled. Donetsk is shelled hard.", uk: "Дебальцеве, на північний схід, беруть в оточення. Донецьк сильно обстрілюють." },
  { y: 2015, m: 2, en: "12 February, Minsk II. Around 18 February Debaltseve falls. The deal does not hold the quiet.", uk: "12 лютого — Мінськ-2. Близько 18 лютого Дебальцеве падає. Угода тиші не тримає." },
  { y: 2015, m: 6, en: "The line is quieter than winter and it is not peace. People still die on it.", uk: "На лінії тихіше, ніж узимку, і це не мир. На ній іще гинуть." },
  { y: 2016, m: 3, en: "The city is on the ruble. Ukrainian banks are gone. A local paper is not a Ukrainian passport.", uk: "Місто на рублі. Українських банків немає. Місцевий папірець — не український паспорт." },
  { y: 2017, m: 3, en: "Trade across the line is cut. Factories that still answered to Ukrainian owners are taken.", uk: "Торгівлю через лінію ріжуть. Заводи, що ще відповідали українським власникам, забирають." },
  { y: 2019, m: 4, en: "Ukraine elects a president. From occupied Donetsk it is a picture on a phone, not a queue you can join.", uk: "В Україні обирають президента. З окупованого Донецька це картинка в телефоні, не черга, в яку можна стати." },
  { y: 2020, m: 3, en: "The crossings close for the pandemic. The road west is shut for months.", uk: "Переходи зачиняють через пандемію. Дорога на захід зачинена на місяці." },
  { y: 2022, m: 2, en: "24 February. Russia begins the full-scale invasion. The war that was already in Donetsk becomes the whole country.", uk: "24 лютого. Росія починає повномасштабне вторгнення. Війна, яка вже була в Донецьку, стає війною всієї країни." },
  { y: 2022, m: 3, en: "16 March. The Mariupol drama theatre is destroyed. People had written CHILDREN on the ground in front of it.", uk: "16 березня. Знищують маріупольський драмтеатр. Перед ним на асфальті було написано ДІТИ." },
  { y: 2022, m: 4, en: "Bucha is uncovered after the column pulls back. Mariupol is still encircled.", uk: "Після відходу колони відкривається Буча. Маріуполь іще в оточенні." },
  { y: 2022, m: 5, en: "20 May. Azovstal falls. Mariupol is taken.", uk: "20 травня. Азовсталь падає. Маріуполь беруть." },
  { y: 2022, m: 9, en: "Ukrainian forces retake much of Kharkiv region. The front moves. It does not disappear.", uk: "Українські сили повертають більшу частину Харківщини. Фронт рухається. Він не зникає." },
  { y: 2022, m: 10, en: "The Crimean bridge is hit. Missiles hit cities far from the old line.", uk: "Б'ють по Кримському мосту. Ракети падають на міста далеко від старої лінії." },
  { y: 2022, m: 11, en: "11 November. Kherson city is retaken.", uk: "11 листопада. Херсон повертають." },
  { y: 2023, m: 6, en: "The fighting goes on. A counteroffensive does not give you your old street back.", uk: "Бої тривають. Контрнаступ не повертає вам стару вулицю." },
];

function warBrief(life: Life): Bi | null {
  const hits = WAR_NEWS.filter((n) => n.y === life.year && n.m === life.month);
  if (!hits.length) return null;
  return { en: hits.map((h) => h.en).join(" "), uk: hits.map((h) => h.uk).join(" ") };
}

function randomWar(life: Life): { life: Life; card: Card | null } {
  const hot = hotCity(life) || (life.year >= 2022 && life.year <= 2023 && ukraineSide(life.place));
  if (!hot) return { life, card: null };
  const r = roll(life);
  let s = r.life;
  const chance = s.place === "Donetsk" && s.year <= 2022 ? 0.18 : 0.08;
  if (s.player && (s as Life).job && FRONT.has(s.job)) {
    /* already handled in militaryMonth */
  }
  if (r.n > chance) return { life: s, card: null };
  const band = r.n / chance;
  if (band < 0.28) {
    const cut = 6 + Math.floor(r.n * 18);
    s = stats(s, { health: -cut, happiness: -5 }, bi("A shell killed you.", "Вас убило снарядом."));
    if (s.dead) return { life: s, card: null };
    return {
      life: s,
      card: card(`hit-${s.year}-${s.month}`, bi("After the hit", "Після удару"), bi(
        "Something lands close. The window is gone. You can hear people on the stairs.",
        "Щось падає близько. Вікна немає. На сходах чути людей.",
      ), [
        ch("basement", "Go down to the basement", "Спуститися в підвал"),
        ch("hospital", "Try to reach the hospital", "Спробувати дістатися лікарні"),
        ch("stay", "Tape the frame and stay", "Заклеїти раму і лишитися"),
      ]),
    };
  }
  if (band < 0.5) {
    s = stats(s, { happiness: -4 });
    s = say(s, "The power is gone for days. You cook nothing. You listen.", "Світла немає кілька днів. Ви нічого не варите. Ви слухаєте.");
    return { life: s, card: null };
  }
  if (band < 0.72) {
    return {
      life: s,
      card: card(`siren-${s.year}-${s.month}`, bi("Siren", "Сирена"), bi(
        "The siren starts in the middle of something ordinary. You have a minute to decide where to be.",
        "Сирена починається посеред чогось звичайного. У вас хвилина, щоб вирішити, де бути.",
      ), [
        ch("basement", "Basement", "Підвал"),
        ch("stay", "Stay where you are", "Лишитися де є"),
        ch("street", "Go and check on someone", "Піти перевірити когось"),
      ]),
    };
  }
  if (band < 0.88) {
    s = stats(s, { happiness: -6, health: -2 });
    return { life: say(s, "A building in the next street is open to the sky. You know people who lived there. You do not know yet who was inside.", "Будинок на сусідній вулиці відкритий у небо. Ви знаєте людей, які там жили. Ви ще не знаєте, хто був усередині."), card: null };
  }
  s = stats(s, { happiness: -3 });
  return { life: say(s, "No water from the tap. You queue with a canister.", "З крана немає води. Ви стоїте з каністрою."), card: null };
}

function stableMod(id: string, mod: number) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) % mod;
}

function driftRelations(people: Person[], month: number): Person[] {
  const close = new Set(["spouse", "engaged", "dating", "friend", "parent", "stepparent", "sibling", "child", "grandparent"]);
  return people.map((p) => {
    if (!p.alive || p.taken || !close.has(p.relation)) return p;
    const romantic = p.relation === "spouse" || p.relation === "engaged" || p.relation === "dating";
    const loveDrop = romantic ? 3 : 1;
    const closeDrop = romantic ? 2 : month % 2 === 0 ? 1 : 0;
    const birthday = month === (p.birthMonth ?? 1);
    const wobble = birthday ? ((stableMod(`${p.id}${month}`, 5) - 2)) : 0;
    return {
      ...p,
      love: clamp(p.love - loveDrop),
      closeness: clamp((p.closeness ?? 0) - closeDrop),
      happiness: birthday ? clamp((p.happiness ?? 50) + wobble) : p.happiness,
      health: birthday ? clamp((p.health ?? 60) + (wobble > 0 ? 1 : -1)) : p.health,
      looks: birthday ? clamp(p.looks + (wobble % 2)) : p.looks,
    };
  });
}

function settleJob(p: Person, age: number) {
  if (age >= 18 && (p.job === "school" || p.job === "child")) {
    const pool = ["shop", "factory", "cleaner", "clerk", "construction", "cook", "market", "warehouse", "home"];
    return pool[stableMod(`${p.id}work`, pool.length)];
  }
  if (age < 6 && (p.relation === "child" || p.relation === "sibling" || p.job === "school" || p.job === "child")) return "child";
  if (age < 18 && (p.relation === "child" || p.relation === "sibling") && (p.job === "child" || p.job === "school" || p.job === "home" || p.job === "none")) return "school";
  return p.job;
}

function agePeople(life: Life, month: number): Person[] {
  const parentGlasses = life.player.glasses || life.people.some((p) => (p.relation === "spouse" || p.relation === "parent") && p.glasses);
  return life.people.map((p) => {
    if (!p.alive) return p;
    const born = Number(p.birthMonth ?? 1) || 1;
    let age = month === born ? p.age + 1 : p.age;
    const romantic = p.relation === "spouse" || p.relation === "engaged" || p.relation === "dating";
    const known = Math.max(0, life.year - (p.met || life.year));
    if (romantic && age < 18 && life.player.age >= 20) age = Math.max(age, Math.min(life.player.age + 2, 18 + known));
    const job = settleJob({ ...p, age }, age);
    let glasses = !!p.glasses;
    if (!glasses && age >= 8 && (p.relation === "child" || p.relation === "sibling") && parentGlasses && stableMod(p.id, 4) === 0) glasses = true;
    let beard = p.gender === "man" && age >= 18 && !!p.beard;
    if (!beard && p.gender === "man" && age >= 18 && p.age < 18 && (p.relation === "child" || p.relation === "sibling") && stableMod(`${p.id}b`, 10) < 3) beard = true;
    let hairStyle = p.hairStyle;
    if ((p.relation === "child" || p.relation === "sibling") && p.gender === "man" && age >= 13) hairStyle = coerceHair("man", hairStyle, age);
    if ((p.relation === "child" || p.relation === "sibling") && p.gender === "woman" && age >= 13 && age < 18 && !hairStyle) {
      hairStyle = life.player.gender === "woman" ? coerceHair("woman", life.player.hairStyle, 30) : "long";
    }
    return { ...p, age, job, glasses, beard, hairStyle };
  });
}

type Zone = "donetsk" | "hot" | "ua";

function warZone(life: Life): Zone | null {
  if (life.place === "Donetsk" && (life.year > 2014 || life.month >= 5)) return "donetsk";
  if (life.place === "Mariupol" && life.year >= 2022 && life.year <= 2023) return "hot";
  if ((life.year === 2022 || life.year === 2023) && (life.place === "Kharkiv" || life.place === "Kyiv" || life.place === "Dnipro" || life.place === "Zaporizhzhia" || life.place === "Odesa" || life.place === "Chernihiv")) return "ua";
  if (life.place === "Lviv" && life.year === 2022) return "ua";
  return null;
}

function warMonthCard(life: Life): { life: Life; card: Card | null } {
  const zone = warZone(life);
  if (!zone) return { life, card: null };
  const r = roll(life);
  const s = r.life;
  const kid = livingChildren(s).find((c) => c.age >= 6 && c.age <= 17);
  const winter = s.month <= 2 || s.month === 12;
  const draftable = s.player.gender === "man" && s.player.age >= 18 && s.player.age <= 55 && zone === "donetsk" && (s.year >= 2022 || (s.year === 2014 && s.month >= 8));
  const pool = [
    "shell", "siren", "blackout", "clinic",
    zone === "donetsk" ? "checkpoint" : "",
    zone === "donetsk" ? "door" : "",
    zone === "donetsk" ? "water" : "",
    zone === "donetsk" ? "prices" : "",
    zone === "donetsk" ? "funeral" : "",
    zone === "donetsk" ? "list" : "",
    zone === "donetsk" && s.year >= 2015 ? "labour" : "",
    zone === "donetsk" ? "phone" : "",
    zone === "donetsk" ? "curfew" : "",
    draftable ? "draft" : "",
    winter && zone === "donetsk" ? "heat" : "",
    kid && zone === "donetsk" && s.year >= 2015 ? "school" : "",
    zone === "ua" || zone === "hot" ? "missile" : "",
  ].filter((k) => k);
  const key = pool[Math.floor(r.n * pool.length) % pool.length] || "shell";
  return { life: s, card: buildWarCard(s, `wm-${s.year}-${s.month}-${key}`, key, kid) };
}

function buildWarCard(life: Life, id: string, key: string, kid?: Person): Card {
  const prep = life.prepared ? bi(" You already cleared a corner of the basement.", " Кут у підвалі ви вже звільнили.") : bi("", "");
  if (key === "checkpoint") return card(id, bi("Checkpoint", "Блокпост"), bi(
    "Men with rifles stop you on the way back along Volochaivska. They want papers. One of them is bored, which is not the same as kind.",
    "Чоловіки з рушницями зупиняють вас на Волочаївській, по дорозі назад. Хотять документи. Один з них нудьгує. Це не те саме, що добрий.",
  ), [
    ch("show", "Show what you have", "Показати те, що є"),
    ch("bribe", "Offer money", "Запропонувати гроші"),
    ch("turn", "Turn around and go home", "Розвернутися і йти додому"),
  ]);
  if (key === "door") return card(id, bi("A knock", "Стук"), bi(
    `After curfew, a knock. A man says he is checking who lives in the flat.${kid ? ` ${kid.first} is inside.` : ""} If you open, he sees the room.`,
    `Після комендантської години стук. Чоловік каже, що перевіряє, хто живе в квартирі.${kid ? ` ${kid.first} усередині.` : ""} Якщо відчините, він побачить кімнату.`,
  ), [
    ch("open", "Open the door", "Відчинити"),
    ch("quiet", "Stay quiet", "Мовчати"),
    ch("back", "Try the courtyard door", "Спробувати двері у двір"),
  ], undefined, kid?.id);
  if (key === "blackout") return card(id, bi("No power", "Немає світла"), bi(
    "The power has been off for days. The fridge is warm. The radio is a brick unless you have batteries.",
    "Світла немає кілька днів. Холодильник теплий. Радіо — цегла, якщо немає батарейок.",
  ), [
    ch("neighbour", "Knock for a kettle", "Постукати, щоб дали чайник"),
    ch("candles", "Buy candles", "Купити свічки"),
    ch("dark", "Sit in the dark", "Сидіти в темряві"),
  ]);
  if (key === "water") return card(id, bi("No water", "Немає води"), bi(
    "The tap coughs and stops. The queue is by the school, with canisters.",
    "Кран кашляє і стихає. Черга біля школи, з каністрами.",
  ), [
    ch("queue", "Stand in the queue", "Стати в чергу"),
    ch("buy", "Pay someone who already has water", "Заплатити тому, у кого вода вже є"),
    ch("ration", "Drink what is left in the kettle", "Пити те, що лишилось у чайнику"),
  ]);
  if (key === "prices") return card(id, bi("The stall", "Ятка"), bi(
    "Bread is double. The woman at the stall does not argue about it. She has a line behind you.",
    "Хліб удвічі дорожчий. Жінка на ятці про це не сперечається. За вами черга.",
  ), [
    ch("buy", "Buy the bread", "Купити хліб"),
    ch("skip", "Walk away", "Піти"),
    ch("share", "Buy less and split it at home", "Купити менше і розділити вдома"),
  ]);
  if (key === "draft") return card(id, bi("The list", "Список"), bi(
    "Someone at the entrance says men your age are being written down. It is not the Ukrainian army. It is the men who hold the city.",
    "Хтось біля під'їзду каже, що чоловіків вашого віку записують. Це не українська армія. Це ті, хто тримає місто.",
  ), [
    ch("hide", "Sleep somewhere else", "Спати в іншому місці"),
    ch("leave", "Try to get out tonight", "Спробувати виїхати сьогодні"),
    ch("report", "Go when they tell you", "Піти, коли кажуть"),
  ]);
  if (key === "funeral") return card(id, bi("The cemetery", "Цвинтар"), bi(
    "A neighbour's son is being buried. The cemetery is close enough that people look at the sky while they walk.",
    "Ховають сина сусідки. Цвинтар досить близько, щоб люди по дорозі дивились у небо.",
  ), [
    ch("go", "Go", "Піти"),
    ch("stay", "Stay in the kitchen", "Лишитися на кухні"),
    ch("help", "Give the family what money you can", "Віддати родині гроші, які можете"),
  ]);
  if (key === "list") return card(id, bi("Your name", "Ваше прізвище"), bi(
    "A neighbour says someone mentioned you. A flag, a video, a relative on the other side of the line. It may be gossip. Gossip here is how lists start.",
    "Сусід каже, що хтось згадав вас. Прапор, відео, родич по той бік лінії. Може, плітки. Тут зі пліток починаються списки.",
  ), [
    ch("deny", "Say it is a lie, if they come", "Сказати, що це брехня, якщо прийдуть"),
    ch("pay", "Pay to have the talk stopped", "Заплатити, щоб розмову припинили"),
    ch("leave", "Leave before they knock", "Виїхати, поки не постукали"),
  ]);
  if (key === "siren") return card(id, bi("Siren", "Сирена"), bi(
    `The siren starts in the middle of a meal. You have a minute.${prep.en}`,
    `Сирена починається посеред їжі. У вас хвилина.${prep.uk}`,
  ), [
    ch("basement", "Basement", "Підвал"),
    ch("bed", "Stay in the room", "Лишитися в кімнаті"),
    ch("stairs", "The stairwell", "Сходова клітка"),
  ]);
  if (key === "labour") return card(id, bi("Saturday", "Субота"), bi(
    "They want people to clear rubble on Saturday. There is no wage. There is a man with a list of who did not come.",
    "У суботу хочуть, щоб люди розбирали завали. Зарплати немає. Є чоловік зі списком тих, хто не прийшов.",
  ), [
    ch("go", "Go and carry", "Піти і носити"),
    ch("refuse", "Stay home", "Лишитися вдома"),
    ch("pay", "Pay someone to put your name down as present", "Заплатити, щоб прізвище записали як присутнє"),
  ]);
  if (key === "phone") return card(id, bi("The phone", "Телефон"), bi(
    "At a stop they want the phone. They do not say for how long.",
    "На зупинці хочуть телефон. Не кажуть, наскільки.",
  ), [
    ch("give", "Hand it over", "Віддати"),
    ch("wipe", "Delete what you can, then hand it over", "Витерти, що встигнете, і віддати"),
    ch("none", "Say it broke in April", "Сказати, що зламався ще в квітні"),
  ]);
  if (key === "heat") return card(id, bi("No heat", "Немає тепла"), bi(
    "The boiler is dead. You can see your breath in the kitchen.",
    "Котел мертвий. На кухні видно подих.",
  ), [
    ch("wood", "Buy fuel", "Купити паливо"),
    ch("neighbour", "Spend the night next door", "Переночувати в сусідів"),
    ch("coats", "Sleep in coats", "Спати в пальтах"),
  ]);
  if (key === "school" && kid) return card(id, bi(kid.first, kid.first), bi(
    `${kid.first} comes home with a song you did not teach, and a form that wants a signature. The school is not asking. It is telling you which country the lesson belongs to.`,
    `${kid.first} приходить додому з піснею, якої ви не вчили, і бланком, де потрібен підпис. Школа не просить. Вона каже, якій країні належить урок.`,
  ), [
    ch("send", "Sign. Reading is still reading", "Підписати. Читати — це все одно читати"),
    ch("home", "Keep the child home this month", "Лишити дитину вдома цього місяця"),
    ch("leave", "Leave because of the form", "Їхати через цей бланк"),
  ], bi("Schools in occupied Donetsk were moved onto Russian curricula.", "Школи окупованого Донецька перевели на російські програми."), kid.id);
  if (key === "missile") return card(id, bi("Sirens again", "Знову сирени"), bi(
    "The city you reached is not Donetsk, and it is not quiet. Something hits far enough away that the glass only shivers.",
    "Місто, до якого ви доїхали, не Донецьк, і воно не тихе. Щось б'є досить далеко, щоб скло лише здригнулось.",
  ), [
    ch("basement", "Go down", "Спуститися"),
    ch("bed", "Stay in bed", "Лишитися в ліжку"),
    ch("call", "Call someone and stay on the line", "Подзвонити комусь і не класти слухавку"),
  ]);
  if (key === "curfew") return card(id, bi("Curfew", "Комендантська година"), bi(
    "You need the pharmacy, and the pharmacy is past the hour they told you to be inside.",
    "Вам потрібна аптека, а аптека вже за годиною, коли вам сказали бути вдома.",
  ), [
    ch("wait", "Wait until morning", "Чекати до ранку"),
    ch("go", "Go anyway", "Піти все одно"),
    ch("ask", "Ask a neighbour who works nights", "Попросити сусіда, який працює вночі"),
  ]);
  if (key === "clinic") return card(id, bi("The hospital", "Лікарня"), bi(
    "You are ill, and the hospital is full of people from the last strike. A nurse says she can see you if you can pay, or you can sit until morning.",
    "Ви хворієте, а лікарня повна людей з останнього удару. Медсестра каже, що прийме, якщо зможете заплатити, або можете сидіти до ранку.",
  ), [
    ch("pay", "Pay and be seen", "Заплатити і щоб вас прийняли"),
    ch("wait", "Sit until morning", "Сидіти до ранку"),
    ch("home", "Go home and wait it out", "Піти додому і перечекати"),
  ]);
  return card(id, bi("Close", "Близько"), bi(
    `Something lands in the next courtyard. The window bows in.${prep.en}`,
    `Щось падає в сусідній двір. Вікно прогинається всередину.${prep.uk}`,
  ), [
    ch("basement", "Get to the basement", "Спуститися в підвал"),
    ch("tape", "Tape the frame and stay", "Заклеїти раму і лишитися"),
    ch("street", "Go and see who is in the yard", "Вийти подивитися, хто у дворі"),
  ]);
}

function resolveWar(life: Life, key: string, choice: string): Life {
  const prep = !!life.prepared;
  if (key === "checkpoint") {
    if (choice === "turn") return say(stats(life, { happiness: -3, money: life.job !== "none" && life.job !== "student" ? -600 : 0 }), "You go home. The shift, if you had one, notices.", "Ви йдете додому. Зміна, якщо вона була, це помічає.");
    if (choice === "bribe") {
      if (life.player.money < 4000) return say({ ...life, flagged: true }, "You do not have the money you offered. He writes the name anyway.", "Грошей, які ви запропонували, немає. Він все одно записує прізвище.");
      const r = roll(stats(life, { money: -4000 }));
      if (r.n < 0.4) return say({ ...r.life, flagged: true, player: { ...r.life.player, happiness: clamp(r.life.player.happiness - 6) } }, "He takes the money and writes the name. You are waved back, not through.", "Він бере гроші і записує прізвище. Вас махають назад, не вперед.");
      return say(stats(r.life, { happiness: -4 }), "He takes the money. You walk on. You do not feel that you won.", "Він бере гроші. Ви йдете далі. Перемоги ви не відчуваєте.");
    }
    if (!life.documents) return say(stats({ ...life, flagged: true }, { happiness: -6, money: -1500 }), "You have nothing he will accept. He takes cash from the pocket and writes the name.", "У вас немає того, що він прийме. Він забирає готівку з кишені і записує прізвище.");
    return say(stats(life, { happiness: -2 }), "You show the passport. He looks at it for too long. He gives it back.", "Ви показуєте паспорт. Він дивиться занадто довго. Віддає.");
  }
  if (key === "door") {
    const kid = livingChildren(life)[0];
    if (choice === "open") {
      const r = roll(life);
      let s = { ...r.life, flagged: true };
      s = stats(s, { happiness: -6 });
      if (kid && s.year >= 2022 && r.n < 0.08) return takeChild(s, kid.id);
      return say(s, kid ? `You open. He looks at ${kid.first} longer than at you. He writes something. He leaves.` : "You open. He looks at the room, writes something, and leaves.", kid ? `Ви відчиняєте. Він дивиться на ${kid.first} довше, ніж на вас. Щось пише. Іде.` : "Ви відчиняєте. Він дивиться на кімнату, щось пише і йде.");
    }
    if (choice === "quiet") {
      const r = roll(life);
      if (r.n < 0.32) return say(stats({ ...r.life, flagged: true }, { health: -8, happiness: -6 }), "They kick the door until the lock gives. You are on the floor when they come in.", "Вони б'ють у двері, поки замок не здається. Коли вони заходять, ви на підлозі.");
      return say(stats(r.life, { happiness: -3 }), "The knock stops. You stay on the floor until your legs hurt.", "Стук стихає. Ви лежите, поки не затерпнуть ноги.");
    }
    const r = roll(life);
    if (r.n < 0.18) return say(stats({ ...r.life, flagged: true }, { health: -6 }), "The courtyard is not empty. They walk you back upstairs.", "Двір не порожній. Вас ведуть назад нагору.");
    return say(stats(r.life, { happiness: -2 }), "You get into the courtyard and wait until the stairwell is quiet.", "Ви виходите у двір і чекаєте, поки на сходах стихне.");
  }
  if (key === "blackout") {
    if (choice === "neighbour") {
      const friend = life.people.find((p) => p.alive && (p.relation === "friend" || p.relation === "spouse"));
      if (!friend) return say(stats(life, { happiness: -3, health: -2 }), "Nobody opens. You go back to a dark room.", "Ніхто не відчиняє. Ви повертаєтесь у темну кімнату.");
      return say(stats(patchPerson(life, friend.id, (q) => ({ ...q, love: clamp(q.love + 4) })), { happiness: 2 }), `${friend.first} boils water on a gas ring. You stand in their kitchen until your hands work.`, `${friend.first} кип'ятить воду на газовій конфорці. Ви стоїте в них на кухні, поки руки не починають слухатись.`);
    }
    if (choice === "candles") {
      if (life.player.money < 200) return say(life, "Candles are 200. You don't have it.", "Свічки коштують 200. У вас їх немає.");
      return say(stats(life, { money: -200, happiness: -1 }), "You buy two candles. They last shorter than the dark.", "Ви купуєте дві свічки. Вони закінчуються раніше за темряву.");
    }
    return say(stats(life, { health: -3, happiness: -4 }), "You sit in the dark. You eat nothing hot.", "Ви сидите в темряві. Гарячого ви нічого не їсте.");
  }
  if (key === "water") {
    if (choice === "buy") {
      if (life.player.money < 900) return say(stats(life, { health: -4 }), "You cannot pay. You drink less.", "Заплатити не можете. П'єте менше.");
      return say(stats(life, { money: -900, health: 1, happiness: -1 }), "You pay. The canister is heavy. The water is real.", "Ви платите. Каністра важка. Вода справжня.");
    }
    if (choice === "ration") return say(stats(life, { health: -6, happiness: -3 }), "The kettle runs out on the second day. Your mouth is dry at night.", "На другий день чайник порожній. Вночі в роті сухо.");
    return say(stats(life, { health: -2, happiness: -2 }), "You stand for three hours. You come home with water and a worse back.", "Ви стоїте три години. Додому приходите з водою і гіршою спиною.");
  }
  if (key === "prices") {
    if (choice === "skip") return say(stats(life, { health: -7, happiness: -4 }), "You walk away. Supper is tea.", "Ви йдете. Вечеря — це чай.");
    if (choice === "share") {
      const who = spouse(life) ?? life.people.find((p) => p.alive && p.relation === "friend");
      if (life.player.money < 600) return say(stats(life, { health: -5 }), "You cannot buy even the smaller loaf.", "Навіть меншу хлібину купити не можете.");
      let s = stats(life, { money: -600, health: 1 });
      if (who) s = patchPerson(s, who.id, (q) => ({ ...q, love: clamp(q.love + 5) }));
      return say(s, who ? `You split the bread with ${who.first}. It is not a meal. It is not nothing.` : "You buy less. There is nobody at home to split it with.", who ? `Ви ділите хліб із ${who.first}. Це не обід. Це не ніщо.` : "Ви купуєте менше. Вдома нікого, з ким ділити.");
    }
    if (life.player.money < 1200) return say(stats(life, { health: -5, happiness: -2 }), "The price is 1,200. You put the bread back.", "Ціна 1 200. Ви кладете хліб назад.");
    return say(stats(life, { money: -1200, health: 2, happiness: -2 }), "You pay double. You eat.", "Ви платите вдвічі. Ви їсте.");
  }
  if (key === "draft") {
    if (choice === "hide") {
      const r = roll({ ...life, flagged: true });
      if (r.n < 0.22) return say(stats(r.life, { health: -12, happiness: -10 }), "They find the flat you moved to. You are not taken this time. You are hurt.", "Вони знаходять квартиру, куди ви перебралися. Цього разу не забирають. Вас побито.");
      return say(stats(r.life, { happiness: -8, health: -3 }), "You sleep on other floors. They come to yours and find it empty. They will come again.", "Ви спите на чужих підлогах. Вони приходять до вас і не застають. Прийдуть ще.");
    }
    if (choice === "leave") return tryMove(life, "Dnipro", 9000, 0.16, "You get out before the second knock.", "Ви виїжджаєте до другого стуку.");
    const r = roll(life);
    if (r.n < 0.25) return die(r.life, "You reported. They sent you to the front they were building. You did not come back.", "Ви з'явилися. Вас послали на фронт, який вони будували. Ви не повернулися.");
    return say(stats(r.life, { health: -22, happiness: -28 }), "You report. They put you in a unit and do not ask which war you think this is. You are alive at the end of the month. You are not the same.", "Ви з'являєтесь. Вас ставлять у підрозділ і не питають, якою ви вважаєте цю війну. На кінець місяця ви живі. Ви вже не той.");
  }
  if (key === "funeral") {
    if (choice === "stay") return say(stats(life, { happiness: -4 }), "You hear it from the kitchen. You wash a cup that was already clean.", "Ви чуєте це з кухні. Миєте чашку, яка вже була чиста.");
    if (choice === "help") {
      const gift = Math.min(800, Math.max(0, life.player.money));
      const who = life.people.find((p) => p.alive && p.relation === "friend");
      let s = stats(life, { money: -gift, happiness: -2 });
      if (who) s = patchPerson(s, who.id, (q) => ({ ...q, love: clamp(q.love + 6) }));
      return say(s, "You put the money in an envelope and you do not stay for the speech.", "Ви кладете гроші в конверт і не лишаєтесь на промову.");
    }
    const r = roll(life);
    if (r.n < 0.12) return say(stats(r.life, { health: -10, happiness: -8 }), "You go. Something falls close enough to throw grit in your face. You come home.", "Ви йдете. Щось падає досить близько, щоб пісок ударив в обличчя. Ви доходите додому.");
    return say(stats(r.life, { happiness: -6 }), "You go. You know the mother by sight. You do not know what to do with your hands.", "Ви йдете. Матір ви знаєте в обличчя. Не знаєте, куди діти руки.");
  }
  if (key === "list") {
    if (choice === "leave") return tryMove(life, "Dnipro", 8000, 0.2, "You leave before anyone reads a list out loud.", "Ви їдете, поки список не читають уголос.");
    if (choice === "pay") {
      if (life.player.money < 5000) return say({ ...stats(life, { happiness: -4 }), flagged: true }, "You cannot pay. The talk does not stop.", "Заплатити не можете. Розмова не стихає.");
      return say(stats(life, { money: -5000, happiness: -6 }), "The money changes hands. You are not told whose. The knock does not come this month.", "Гроші переходять з рук у руки. Вам не кажуть, чиї. Цього місяця стуку немає.");
    }
    const r = roll(life);
    if (r.n < 0.42) return say(stats(r.life, { happiness: -2 }), "Nobody comes. You still sleep lightly.", "Ніхто не приходить. Ви все одно спите чутко.");
    return say(stats({ ...r.life, flagged: true }, { happiness: -8, money: -3000 }), "They come. They do not believe you. The fine is not a fine. It is what was in the drawer.", "Вони приходять. Вам не вірять. Штраф — не штраф. Це те, що було в шухляді.");
  }
  if (key === "siren" || key === "missile" || key === "shell" || key === "") {
    if (choice === "basement" || choice === "stairs") {
      return say(stats(life, { happiness: prep ? -1 : -3, health: choice === "stairs" ? -1 : 1 }), choice === "stairs" ? "You sit on the stairs until it stops. Concrete, and other people's coats." : "You sit in the basement until it stops. The building is still there when you come up.", choice === "stairs" ? "Ви сидите на сходах, поки не стихне. Бетон і чужі пальта." : "Ви сидите в підвалі, поки не стихне. Коли ви піднімаєтесь, будинок ще стоїть.");
    }
    if (choice === "call") {
      const who = life.people.find((p) => p.alive && !p.taken && p.relation !== "ex");
      if (!who) return say(stats(life, { happiness: -3 }), "Nobody answers. You stay on a dead line for a minute anyway.", "Ніхто не бере. Ви все одно тримаєте мертву лінію ще хвилину.");
      return say(stats(patchPerson(life, who.id, (q) => ({ ...q, love: clamp(q.love + 3), closeness: clamp(q.closeness + 3) })), { happiness: -1 }), `You stay on the line with ${who.first} until the sound moves away.`, `Ви не кладете слухавку з ${who.first}, поки звук не відходить.`);
    }
    if (choice === "street") {
      const r = roll(life);
      if (r.n < (prep ? 0.08 : 0.16)) return die(r.life, "You went into the yard. You did not come back up.", "Ви вийшли у двір. Нагору ви не повернулися.");
      let s = stats(r.life, { health: -14, happiness: -8 });
      s = lovedOne(s);
      return s.dead ? s : say(s, "You go into the yard. Glass, and a neighbour you help as far as the stair. You are cut.", "Ви виходите у двір. Скло, і сусід, якого ви доводите до сходів. Вас січе.");
    }
    const r = roll(life);
    const bad = prep ? 0.06 : 0.14;
    if (r.n < bad) {
      const s = stats(r.life, { health: -16, happiness: -8 }, bi("The room did not hold.", "Кімната не втрималась."));
      if (s.dead) return s;
      return say(s, "The window comes in. You are on the floor. You are alive.", "Вікно залітає всередину. Ви на підлозі. Ви живі.");
    }
    return say(stats(r.life, { happiness: -4, health: choice === "tape" ? -3 : -1 }), "You stay. The building holds this time. The room is colder where the frame split.", "Ви лишаєтесь. Цього разу будинок тримається. У кімнаті холодніше там, де тріснула рама.");
  }
  if (key === "labour") {
    if (choice === "pay") {
      if (life.player.money < 2000) return say({ ...life, flagged: true }, "You cannot pay. Your name is on the other list, the one for people who did not come.", "Заплатити не можете. Ваше прізвище в іншому списку, тих, хто не прийшов.");
      return say(stats(life, { money: -2000, happiness: -3 }), "Someone writes you down as present. You spend Saturday afraid he will not.", "Хтось записує вас як присутнього. Суботу ви боїтесь, що він цього не зробить.");
    }
    if (choice === "refuse") return say(stats({ ...life, flagged: true }, { happiness: -3 }), "You stay home. On Monday a man you do not know uses your name like he owns it.", "Ви лишаєтесь вдома. У понеділок чоловік, якого ви не знаєте, вимовляє ваше прізвище так, ніби воно його.");
    return say(stats(life, { health: -4, happiness: -3 }), "You carry brick until your gloves split. Nobody thanks you. Your name is not on the bad list.", "Ви носите цеглу, поки не розлізуться рукавиці. Ніхто не дякує. У поганому списку вашого прізвища немає.");
  }
  if (key === "phone") {
    if (choice === "give") return say(stats(life, { happiness: -5 }), "You hand it over. They scroll your photos in front of you. They give it back, eventually.", "Ви віддаєте. Вони гортають ваші фото у вас перед очима. Потім, урешті, віддають.");
    if (choice === "wipe") {
      const r = roll(life);
      if (r.n < 0.28) return say(stats({ ...r.life, flagged: true }, { health: -10, happiness: -6 }), "They notice the phone was just emptied. They make sure you notice that they noticed.", "Вони помічають, що телефон щойно витерли. Роблять так, щоб ви це теж помітили.");
      return say(stats(r.life, { happiness: -2 }), "You delete what you can. They look, get bored, and give it back.", "Ви стираєте, що встигаєте. Вони дивляться, нудьгують і віддають.");
    }
    const r = roll(life);
    if (r.n < 0.45) return say(stats({ ...r.life, flagged: true }, { happiness: -4 }), "They do not believe you. They search the coat.", "Вони вам не вірять. Обшукують пальто.");
    return say(stats(r.life, { happiness: -1 }), "They shrug. The next person in the line is already holding a phone out.", "Вони знизують плечима. Наступний у черзі вже простягає телефон.");
  }
  if (key === "heat") {
    if (choice === "wood") {
      if (life.player.money < 800) return say(stats(life, { health: -5 }), "Fuel is 800. You sleep cold.", "Паливо коштує 800. Ви спите в холоді.");
      return say(stats(life, { money: -800, health: 2, happiness: -1 }), "You buy fuel. The room smells of smoke. You can feel your fingers.", "Ви купуєте паливо. У кімнаті пахне димом. Пальці відчуваються.");
    }
    if (choice === "neighbour") {
      const who = life.people.find((p) => p.alive && (p.relation === "friend" || p.relation === "spouse" || p.relation === "parent"));
      if (!who) return say(stats(life, { health: -4, happiness: -3 }), "Nobody has a warmer room, or nobody answers.", "Ні в кого немає теплішої кімнати, або ніхто не відчиняє.");
      return say(stats(patchPerson(life, who.id, (q) => ({ ...q, love: clamp(q.love + 4) })), { health: 1, happiness: 1 }), `You sleep at ${who.first}'s. It is warmer. It is not your bed.`, `Ви спите в ${who.first}. Тепліше. Це не ваше ліжко.`);
    }
    return say(stats(life, { health: -6, happiness: -4 }), "You sleep in every coat you own. In the morning the tap is frozen.", "Ви спите в усіх пальтах, які маєте. Вранці кран замерзлий.");
  }
  if (key === "school") {
    const kid = livingChildren(life).find((c) => c.age >= 6 && c.age <= 17);
    if (choice === "home") return say(stats({ ...life, flagged: life.year >= 2022 ? true : life.flagged }, { happiness: -3 }), kid ? `You keep ${kid.first} home. You teach at the table. Someone from the school will ask.` : "You keep the child home.", kid ? `Ви лишаєте ${kid.first} вдома. Вчите за столом. Зі школи ще спитають.` : "Ви лишаєте дитину вдома.");
    if (choice === "leave") return tryMove(life, "Dnipro", 8000, 0.22, kid ? `You leave because of the school. ${kid.first} is with you.` : "You leave because of the school.", kid ? `Ви їдете через школу. ${kid.first} з вами.` : "Ви їдете через школу.");
    return say(stats(life, { happiness: -4 }), kid ? `${kid.first} goes back. The song is still in the flat that night.` : "The child goes back to school.", kid ? `${kid.first} іде знову. Увечері пісня ще в квартирі.` : "Дитина знову йде до школи.");
  }
  if (key === "curfew") {
    if (choice === "wait") return say(stats(life, { health: -4, happiness: -2 }), "You wait. By morning the thing you needed is gone from the shelf.", "Ви чекаєте. До ранку того, що було потрібно, на полиці вже немає.");
    if (choice === "go") {
      const r = roll(life);
      if (r.n < 0.3) return say(stats({ ...r.life, flagged: true }, { health: -8, happiness: -5 }), "A patrol stops you. You spend the night explaining a pharmacy.", "Патруль вас зупиняє. Ніч ви пояснюєте аптеку.");
      if (life.player.money < 800) return say(stats(r.life, { happiness: -3 }), "You get there. The shelf is empty.", "Ви доходите. Полиця порожня.");
      return say(stats(r.life, { money: -800, health: 4, happiness: -2 }), "You get there and back. The medicine is in your pocket. Your hands are still shaking.", "Ви доходите і повертаєтесь. Ліки в кишені. Руки ще тремтять.");
    }
    const who = life.people.find((p) => p.alive && p.relation === "friend");
    if (!who) return say(stats(life, { health: -3 }), "You do not know anyone who can walk out after curfew.", "Ви не знаєте нікого, хто може вийти після комендантської години.");
    return say(stats(patchPerson(life, who.id, (q) => ({ ...q, love: clamp(q.love + 3) })), { happiness: 1, health: 2 }), `${who.first} brings what the pharmacy had. It is not everything. It is something.`, `${who.first} приносить те, що було в аптеці. Не все. Хоч щось.`);
  }
  if (key === "clinic") {
    if (choice === "pay") {
      if (life.player.money < 3500) return say(stats(life, { health: -6 }), "They want 3,500. You don't have it. You go home ill.", "Вони хочуть 3 500. У вас їх немає. Ви йдете додому хворі.");
      return say(stats(life, { money: -3500, health: 7 }), "They see you. You leave with medicine and less money.", "Вас приймають. Ви виходите з ліками і меншими грошима.");
    }
    if (choice === "wait") return say(stats(life, { health: -2, happiness: -4 }), "You sit until morning. A doctor looks at you for a minute. It helps a little.", "Ви сидите до ранку. Лікар дивиться хвилину. Трохи допомагає.");
    return say(stats(life, { health: -8, happiness: -3 }), "You go home. The fever keeps you for the rest of the month.", "Ви йдете додому. Гарячка тримає вас до кінця місяця.");
  }
  return life;
}

export function ageUp(life: Life): Life {
  if (life.dead || life.pending) return life;
  const pace = life.pace ?? "month";
  const steps = pace === "year" ? 12 : pace === "half" ? 6 : 1;
  if (steps === 1) return nextMonth(life);
  let s: Life = { ...life, mute: true };
  const fromEn = `${monthName(life.month, "en")} ${life.year}`;
  const fromUk = `${monthName(life.month, "uk")} ${life.year}`;
  let moved = 0;
  let held: Pending | null = null;
  for (let i = 0; i < steps; i++) {
    if (s.dead) break;
    s = nextMonth({ ...s, mute: true, pending: null });
    moved += 1;
    if (s.dead) break;
    if (s.pending) {
      held = s.pending;
      s = { ...s, pending: null };
      break;
    }
  }
  const died = s.dead;
  s = { ...s, mute: false };
  if (died) return s;
  const notes = [...(s.notes ?? [])];
  if (s.player.health <= life.player.health - 10 && !notes.some((n) => n.en.startsWith("Your health"))) {
    notes.push({ en: `Your health falls to ${s.player.health}%.`, uk: `Здоров'я падає до ${s.player.health}%.` });
  }
  if (s.ill && !notes.some((n) => n.en.startsWith("You are ill"))) {
    notes.push({ en: `You are ill. It is ${illName(s.ill, "en")}.`, uk: `Ви хворієте. Це ${illName(s.ill, "uk")}.` });
  }
  const full = moved >= steps;
  const label = full && steps >= 12 ? "A year passes" : full && steps === 6 ? "Half a year passes" : `${moved} ${moved === 1 ? "month passes" : "months pass"}`;
  const labelUk = full && steps >= 12 ? "Минає рік" : full && steps === 6 ? "Минає пів року" : `Минає місяців: ${moved}`;
  const zone = warZone(s);
  const warEn = zone ? " Shelling and curfew run through these months." : "";
  const warUk = zone ? " Ці місяці — обстріли і комендантська година." : "";
  const changeEn = notes.length ? ` ${notes.map((n) => n.en).join(" ")}` : "";
  const changeUk = notes.length ? ` ${notes.map((n) => n.uk).join(" ")}` : "";
  const dueBit = s.pregnant ? ` A child is due ${monthName(s.pregnant.dueMonth, "en")} ${s.pregnant.dueYear}.` : held?.kind === "name" ? " A child is here." : "";
  const dueBitUk = s.pregnant ? ` Дитина має народитися: ${monthName(s.pregnant.dueMonth, "uk")} ${s.pregnant.dueYear}.` : held?.kind === "name" ? " Дитина вже тут." : "";
  const en = `${label}, ${fromEn} to ${monthName(s.month, "en")} ${s.year}. You are ${s.player.age}. ${moneyText(s, s.player.money, "en")} in hand.${warEn}${changeEn}${dueBit}`;
  const uk = `${labelUk}, з ${fromUk} до ${monthName(s.month, "uk")} ${s.year}. Вам ${s.player.age}. На руках ${moneyText(s, s.player.money, "uk")}.${warUk}${changeUk}${dueBitUk}`;
  const seq = (s.logSeq ?? 0) + 1;
  s = { ...s, notes: [], logSeq: seq, log: [{ seq, year: s.year, month: s.month || 1, en, uk }, ...s.log].slice(0, 40) };
  const inbox = [...(s.inbox ?? [])];
  s = { ...s, inbox: [] };
  const cards: Card[] = [];
  if (held && held.kind === "choice") cards.push(held);
  for (const c of inbox) if (!cards.some((x) => x.id === c.id)) cards.push(c);
  if (s.ill) {
    const sick = sickCard(s);
    if (sick && !cards.some((c) => c.id === sick.id)) cards.push(sick);
  }
  if (held && held.kind === "name") {
    const seenIds = [...s.seen];
    for (const c of cards) if (!seenIds.includes(c.id)) seenIds.push(c.id);
    return { ...s, seen: seenIds, pending: held, queue: [...cards, ...s.queue] };
  }
  if (!cards.some((c) => c.id.startsWith("wm-") || c.id.startsWith("sc-"))) {
    const war = warZone(s) ? warMonthCard(s) : { life: s, card: null as Card | null };
    s = war.life;
    const card = war.card ?? scenarioCard(s);
    if (card && !s.seen.includes(card.id) && !cards.some((c) => c.id === card.id)) cards.push(card);
  }
  if (!cards.length) return s;
  const seenIds = [...s.seen];
  for (const c of cards) if (!seenIds.includes(c.id)) seenIds.push(c.id);
  const [first, ...rest] = cards;
  return { ...s, seen: seenIds, pending: first, queue: [...rest, ...s.queue] };
}

export function illName(id: Illness, lang: "en" | "uk") {
  const map: Record<Illness, [string, string]> = {
    flu: ["the flu", "грип"],
    pneumonia: ["pneumonia", "пневмонія"],
    hunger: ["malnutrition", "виснаження від голоду"],
    wound: ["an infected wound", "інфікована рана"],
    anemia: ["anemia", "анемія"],
  };
  return lang === "uk" ? map[id][1] : map[id][0];
}
function pickIll(life: Life): Illness {
  if (life.player.money < 800) return "hunger";
  if ((warZone(life) === "donetsk" || warZone(life) === "hot") && life.player.health < 22) return "wound";
  if (life.month <= 2 || life.month === 12) return "pneumonia";
  if (life.player.age > 60) return "anemia";
  return "flu";
}
function touchIllness(life: Life): Life {
  if (life.dead) return life;
  if (life.player.health >= 55) return { ...life, ill: null, illMonths: 0 };
  if (life.player.health >= 34) return life;
  const ill = life.ill ?? pickIll(life);
  return { ...life, ill, illMonths: (life.ill ? (life.illMonths ?? 0) + 1 : 1) };
}
function sickCard(life: Life): Card | null {
  if (!life.ill || life.dead) return null;
  const id = `sick-${life.year}-${life.month}`;
  if (life.seen.includes(id)) return null;
  const name = illName(life.ill, "en");
  const nameUk = illName(life.ill, "uk");
  const titleEn = name.replace(/^the /, "");
  const titleUk = nameUk[0].toUpperCase() + nameUk.slice(1);
  return card(id, bi(titleEn[0].toUpperCase() + titleEn.slice(1), titleUk), bi(
    `You are ill. It is ${name}. It will not kill you for choosing badly once. It will if you keep ignoring it. The clinic can see you. Pharmacy medicine is weaker. Resting means you miss work.`,
    `Ви хворієте. Це ${nameUk}. Один поганий вибір вас не вб'є. Вб'є, якщо й далі не зважатимете. У поліклініці вас можуть прийняти. Аптечні ліки слабші. Лікарняний означає, що ви пропускаєте роботу.`,
  ), [
    ch("clinic", "Go to the clinic. Half the time it works", "Піти в поліклініку. Спрацьовує в половині випадків"),
    ch("medicine", "Buy medicine (800)", "Купити ліки (800)"),
    ch("rest", "Stay in bed", "Лежати"),
    ch("ignore", "Ignore it and keep going", "Не зважати і йти далі"),
  ]);
}
function resolveSick(life: Life, choice: string): Life {
  const name = illName(life.ill ?? "flu", "en");
  const nameUk = illName(life.ill ?? "flu", "uk");
  if (choice === "clinic") {
    const cost = price(life, 0.45);
    if (life.player.money < cost) return say(stats(life, { health: -2 }), `The clinic wants ${moneyText(life, cost)}. You don't have it. The ${name.replace(/^the /, "")} stays.`, `Поліклініка хоче ${moneyText(life, cost)}. У вас їх немає. Лишається: ${nameUk}.`);
    const r = roll(stats(life, { money: -cost }));
    if (r.n < 0.5) {
      const s = { ...stats(r.life, { health: 18 }), ill: null, illMonths: 0 };
      return say(s, `They treat you for ${name}. This time it works.`, `Вас лікують: ${nameUk}. Цього разу спрацювало.`);
    }
    return say(stats(r.life, { health: 2 }), `They treat you for ${name}. It does not take. You are still ill.`, `Вас лікують: ${nameUk}. Не бере. Ви все ще хворі.`);
  }
  if (choice === "medicine") {
    if (life.player.money < 800) return say(life, "The medicine is 800. You don't have it.", "Ліки коштують 800. У вас їх немає.");
    let s = stats(life, { money: -800, health: 12 });
    if (s.player.health >= 50) s = { ...s, ill: null, illMonths: 0 };
    return say(s, `You buy what the pharmacy has for ${name}. It helps a bit.`, `Ви купуєте в аптеці те, що є, на ${nameUk}. Трохи допомагає.`);
  }
  if (choice === "rest") {
    const lost = life.job !== "none" && life.job !== "school" && life.job !== "child" && life.job !== "student" ? -Math.round(monthlyPay(life, life.job) / 2) : 0;
    let s = stats(life, { health: 9, happiness: -1, money: lost });
    s = { ...s, illMonths: Math.max(0, (s.illMonths ?? 1) - 1) };
    if (s.player.health >= 48) s = { ...s, ill: null, illMonths: 0 };
    return say(s, `You stay in bed with ${name}. You are a little better. The month is smaller.`, `Ви лежите: ${nameUk}. Трохи краще. Місяць менший.`);
  }
  const months = life.illMonths ?? 1;
  const s = stats(life, { health: -8, happiness: -3 });
  if (months >= 4 && s.player.health <= 16) {
    return die(s, `You ignored ${name} until it killed you.`, `Ви не зважали, поки це не вбило вас: ${nameUk}.`);
  }
  return say({ ...s, illMonths: months + 1 }, `You ignore ${name}. It gets worse. Keep this up and this is what kills you.`, `Ви не зважаєте: ${nameUk}. Стає гірше. Якщо так і далі — саме це вас уб'є.`);
}

function track(before: Life, after: Life): Life {
  if (!before.mute || after.dead) return after;
  const notes = [...(after.notes ?? [])];
  const add = (en: string, uk: string) => {
    if (!notes.some((n) => n.en === en)) notes.push({ en, uk });
  };
  if (after.player.age !== before.player.age) add(`You turn ${after.player.age}.`, `Вам виповнюється ${after.player.age}.`);
  if (after.job !== before.job) {
    if (after.job === "school") add("You start school.", "Ви йдете до школи.");
    else if (before.job === "school") add("School is over.", "Школа закінчилась.");
    else if (after.university && !before.university) add("You finish the degree.", "Ви закінчуєте навчання.");
    else if (after.job === "none") add("You have no work.", "Роботи немає.");
    else add(`You work as a ${jobName(after.job, "en", after.player.gender).toLowerCase()} now.`, `Тепер ви працюєте: ${jobName(after.job, "uk", after.player.gender)}.`);
  } else if (after.university && !before.university) add("You finish the degree.", "Ви закінчуєте навчання.");
  if (after.home !== before.home && after.home === "none") add("You lose the room. You cannot cover the rent.", "Кімнату забирають. Оренди не покрити.");
  if ((before.ill ?? null) !== (after.ill ?? null)) {
    if (after.ill) add(`You are ill. It is ${illName(after.ill, "en")}.`, `Ви захворіли. Це ${illName(after.ill, "uk")}.`);
    else add("The illness passes.", "Хвороба минає.");
  }
  if (after.player.health <= before.player.health - 8) add(`Your health falls to ${after.player.health}%.`, `Здоров'я падає до ${after.player.health}%.`);
  if (before.player.money >= 0 && after.player.money < 0 && after.player.age >= 16) add("You are in debt.", "Ви в боргу.");
  const hadSpouse = before.people.some((p) => p.alive && p.relation === "spouse");
  const hasSpouse = after.people.some((p) => p.alive && p.relation === "spouse");
  if (hadSpouse && !hasSpouse) add("The marriage is over.", "Шлюб закінчено.");
  if (after.pregnant && !before.pregnant) add(`A child is due ${monthName(after.pregnant.dueMonth, "en")} ${after.pregnant.dueYear}.`, `Дитина має народитися: ${monthName(after.pregnant.dueMonth, "uk")} ${after.pregnant.dueYear}.`);
  return notes.length === (after.notes ?? []).length ? after : { ...after, notes };
}

export function nextMonth(life: Life): Life {
  if (life.dead || life.pending) return life;
  const month = life.month === 12 ? 1 : life.month + 1;
  const year = life.month === 12 ? life.year + 1 : life.year;
  const birthday = month === (life.bornMonth || 4);
  let s: Life = {
    ...life,
    year,
    month,
    jobMonths: life.job === "none" ? 0 : life.jobMonths + 1,
    jobYears: life.job === "none" ? 0 : Math.floor((life.jobMonths + 1) / 12),
    actionsLeft: 99,
    used: [],
    player: { ...life.player, age: birthday ? life.player.age + 1 : life.player.age },
    people: driftRelations(agePeople(life, month), month),
  };
  if (birthday && s.player.age >= 6 && s.job === "child") s = { ...s, job: "school" };
  if (birthday && s.player.age >= 18 && s.job === "school") {
    const kept = s.sideJob && s.sideJob !== "none" ? s.sideJob : "none";
    s = { ...s, job: kept, sideJob: "none", jobMonths: 0, jobYears: 0 };
  }
  {
    const country = nationHere(s.place);
    s = s.residentCountry === country
      ? { ...s, residentMonths: (s.residentMonths ?? 0) + 1 }
      : { ...s, residentCountry: country, residentMonths: 1 };
  }
  const fullPay = life.transit ? 0 : monthlyPay(s, s.job);
  let pay = fullPay;
  const take = Math.min(s.garnish, Math.max(0, pay));
  if (take) {
    pay -= take;
    s = { ...s, garnish: s.garnish - take };
  }
  const sideMonth = s.job === "student" || s.job === "school" ? Math.round(sidePayOf(s) / 12) : 0;
  const kept = s.player.age < 6 || (s.player.age < 18 && s.people.some((p) => p.alive && (p.relation === "parent" || p.relation === "stepparent" || p.relation === "grandparent")));
  const rent = kept ? 0 : Math.round(rentOf(s) / 12);
  s = stats(s, { money: pay - rent + sideMonth });
  if (kept && s.player.money < 0) s = { ...s, player: { ...s.player, money: 0 } };
  const bitsEn = [`${monthName(month, "en")}.`];
  const bitsUk = [`${monthName(month, "uk")[0].toUpperCase()}${monthName(month, "uk").slice(1)}.`];
  if (birthday) {
    bitsEn.push(`You turn ${s.player.age}.`);
    bitsUk.push(`Вам виповнюється ${s.player.age}.`);
    const nudge = (n: number, bias = 0) => Math.max(-4, Math.min(4, Math.round((n - 0.5) * 8) + bias));
    const r1 = roll(s); s = r1.life;
    const r2 = roll(s); s = r2.life;
    const r3 = roll(s); s = r3.life;
    const r4 = roll(s); s = r4.life;
    const dh = nudge(r1.n, s.player.age > 60 ? -1 : s.player.age < 25 ? 1 : 0);
    const dha = nudge(r2.n);
    const ds = nudge(r3.n, s.player.age < 30 ? 1 : 0);
    const dl = nudge(r4.n, s.player.age > 50 ? -1 : 0);
    s = stats(s, { health: dh, happiness: dha, smarts: ds, looks: dl });
    const signed = (n: number) => `${n > 0 ? "+" : ""}${n}`;
    const driftEn = `The year moves you. Health ${signed(dh)}, happiness ${signed(dha)}, smarts ${signed(ds)}, looks ${signed(dl)}. It does this every birthday, up or down.`;
    const driftUk = `Рік вас зрушує. Здоров'я ${signed(dh)}, щастя ${signed(dha)}, розум ${signed(ds)}, вигляд ${signed(dl)}. Так щороку, вгору або вниз.`;
    if (life.mute) s = { ...s, notes: [...(s.notes ?? []), { en: driftEn, uk: driftUk }] };
    else {
      bitsEn.push(driftEn);
      bitsUk.push(driftUk);
    }
    const dear = s.people.find((p) => p.alive && (p.relation === "spouse" || p.relation === "engaged" || p.relation === "dating"));
    if (dear) {
      const coolEn = `${dear.first} cools off if you do not see them. Love ${dear.love}%, closeness ${dear.closeness}%. Spend time, or it keeps falling.`;
      const coolUk = `${dear.first} холоне, якщо ви не бачитесь. Любов ${dear.love}%, близькість ${dear.closeness}%. Приділіть час, інакше й далі падатиме.`;
      if (life.mute) s = { ...s, notes: [...(s.notes ?? []), { en: coolEn, uk: coolUk }] };
      else {
        bitsEn.push(coolEn);
        bitsUk.push(coolUk);
      }
    }
    if (s.player.age === 6) {
      bitsEn.push("You start school.");
      bitsUk.push("Ви йдете до школи.");
    }
    if (s.player.age === 18 && life.job === "school") {
      bitsEn.push("School is over. Work is your problem now.");
      bitsUk.push("Школа закінчилась. Далі робота — ваша справа.");
    }
  }
  if (life.transit) {
    bitsEn.push("You are between places. No wage this month.");
    bitsUk.push("Ви між містами. Цього місяця зарплати немає.");
  } else if (s.job === "none") {
    bitsEn.push("No wage.");
    bitsUk.push("Зарплати немає.");
  } else if (s.job === "school") {
    bitsEn.push(s.player.age < 13 ? "You are in school." : "You are still in school.");
    bitsUk.push(s.player.age < 13 ? "Ви в школі." : "Ви ще в школі.");
  } else if (s.job === "child") {
    bitsEn.push("You are too young to work. Someone feeds you.");
    bitsUk.push("Ви ще замалі для роботи. Хтось вас годує.");
  } else {
    bitsEn.push(`${jobName(s.job, "en", s.player.gender)} pays ${moneyText(s, fullPay, "en")}.`);
    bitsUk.push(`${jobName(s.job, "uk", s.player.gender)} платить ${moneyText(s, fullPay, "uk")}.`);
  }
  if (rent) {
    bitsEn.push(`Rent ${moneyText(s, rent, "en")}.`);
    bitsUk.push(`Оренда ${moneyText(s, rent, "uk")}.`);
  } else if (kept && life.player.money < 0) {
    bitsEn.push("The debt was never yours. Your parents cover the month.");
    bitsUk.push("Борг ніколи не був ваш. Місяць покривають батьки.");
  }
  if (sideMonth && s.sideJob && s.sideJob !== "none") {
    bitsEn.push(`Part-time, ${jobName(s.sideJob, "en", s.player.gender)}, pays ${moneyText(s, sideMonth, "en")}.`);
    bitsUk.push(`Підробіток, ${jobName(s.sideJob, "uk", s.player.gender)}, платить ${moneyText(s, sideMonth, "uk")}.`);
  }
  const homePay = spouseMonthly(s);
  const earner = spouse(s);
  if (homePay && earner) {
    s = stats(s, { money: homePay });
    bitsEn.push(`${earner.first} brings home ${moneyText(s, homePay, "en")}. Married, so the wages are one purse.`);
    bitsUk.push(`${earner.first} приносить ${moneyText(s, homePay, "uk")}. Ви в шлюбі, тож зарплати спільні.`);
  }
  if (s.player.money < -12000 && s.home === "room" && !kept) {
    bitsEn.push("You cannot cover the rent. You lose the room.");
    bitsUk.push("Оренди не покрити. Кімнату забирають.");
    s = { ...s, home: "none" };
    s = stats(s, { happiness: -10, health: -4 });
  } else if (s.home === "none") {
    s = stats(s, { happiness: -3, health: -2 });
  }
  if (s.job === "student" && month === 9) {
    const fee = Math.round(localAverage(s.place, s.year) * (s.major === "medicine" ? 3.5 : 2.2));
    s = stats(s, { money: -fee });
    bitsEn.push(`Tuition ${moneyText(s, fee, "en")}.`);
    bitsUk.push(`Навчання ${moneyText(s, fee, "uk")}.`);
  }
  if (!kept && s.player.money < Math.round(localAverage(s.place, s.year) * 0.15)) {
    s = stats(s, { health: -3, happiness: -2 });
    bitsEn.push("Food is short.");
    bitsUk.push("Їжі бракує.");
  }
  if (warZone(s) === "donetsk") {
    const winter = s.month <= 2 || s.month === 12;
    s = stats(s, { happiness: -2, health: winter ? -2 : 0 });
    bitsEn.push(winter ? "No heat for part of the month. Curfew at dusk. The corner shop is shut." : "Curfew. Shelling in the district. The shop is shut on the loud days.");
    bitsUk.push(winter ? "Частину місяця немає тепла. Комендантська година з сутінків. Крамниця на розі зачинена." : "Комендантська година. Обстріл району. У гучні дні крамниця зачинена.");
    if (s.collaborator) s = { ...s, people: s.people.map((p) => (p.alive && p.relation === "friend" ? { ...p, love: clamp(p.love - 2) } : p)) };
  } else if (warZone(s) === "ua" || warZone(s) === "hot") {
    s = stats(s, { happiness: -1 });
    bitsEn.push("Sirens. You sleep worse.");
    bitsUk.push("Сирени. Ви спите гірше.");
  }
  s = touchIllness(s);
  if (s.ill) {
    bitsEn.push(`You are ill: ${illName(s.ill, "en")}.`);
    bitsUk.push(`Ви хворієте: ${illName(s.ill, "uk")}.`);
  }
  const quiet = !!life.mute;
  if (!quiet) s = say(s, bitsEn.join(" "), bitsUk.join(" "));
  const brief = warBrief(s);
  s = { ...s, briefing: brief };
  if (brief && !quiet) s = say(s, `War. ${brief.en}`, `Війна. ${brief.uk}`);
  if (s.job === "student" && s.jobMonths >= 48) {
    const subject = majorName(s.major, "en");
    const subjectUk = majorName(s.major, "uk");
    const side = s.sideJob && s.sideJob !== "none" ? s.sideJob : "none";
    const counts = !(s.place === "Donetsk" && s.year >= 2015) && s.uniCounts !== false && s.uniClass?.recognized !== false;
    s = setPaper({ ...s, job: side, sideJob: "none", jobYears: 0, jobMonths: 0, university: true, uniCounts: counts, uniClass: null, crew: null }, "diploma", counts ? "held" : "refused");
    s = stats(s, { smarts: 8, happiness: 4 });
    s = ribbon(s, `Finished ${subject} in ${s.year}.`, `Закінчили: ${subjectUk}, ${s.year}.`);
    const kept = side !== "none" ? " The part-time place keeps you on, full time." : "";
    const keptUk = side !== "none" ? " Місце підробітку лишає вас, уже на повну ставку." : "";
    const gradEn = counts ? `You finish the degree in ${subject}.${kept}` : `You finish ${subject}. The paper is in the folder, and it may not count once you cross out.${kept}`;
    const gradUk = counts ? `Ви закінчуєте диплом: ${subjectUk}.${keptUk}` : `Ви закінчуєте: ${subjectUk}. Папір у теці, і за виїздом його можуть не зарахувати.${keptUk}`;
    const grad = card(`grad-${s.year}`, bi("You graduate", "Ви закінчуєте"), bi(gradEn, gradUk), [ch("ok", "Take the paper", "Взяти папір")]);
    if (life.mute) s = { ...s, inbox: [...(s.inbox ?? []), grad] };
    else s = enqueue(s, grad);
  }
  if (birthday && s.player.age > 58) s = stats(s, { health: -Math.max(1, Math.floor((s.player.age - 58) / 4)) });
  s = jobDanger(s);
  if (s.dead) return s;
  if (month === 1) {
    s = clubYear(s);
    if (s.dead) return s;
  }
  const sp = spouse(s);
  if (sp && sp.love < 22 && month % 3 === 0) {
    const r = roll(s);
    s = r.life;
    if (r.n < 0.35) {
      s = patchPerson(s, sp.id, (q) => ({ ...q, relation: "ex", love: 8 }));
      s = stats(s, { happiness: -12 });
      const gone = card(`break-${sp.id}-${s.year}-${month}`, bi(sp.first, sp.first), bi(`${sp.first} leaves. The marriage is over.`, `${sp.first} іде. Шлюб закінчено.`), [ch("ok", "Let them go", "Нехай іде")]);
      if (life.mute) s = { ...s, inbox: [...(s.inbox ?? []), gone] };
      else s = say(s, `${sp.first} leaves. The marriage is over.`, `${sp.first} іде. Шлюб закінчено.`);
    }
  }
  s = maybeSurprise(s);
  if (s.dead) return s;
  s = advancePregnancy(s);
  if (s.dead) return s;
  if (s.player.age > 95 && birthday) return die(s, `You die at ${s.player.age}, of old age.`, `Ви помираєте у ${s.player.age}, від старості.`);
  const tick = monthTick(s);
  s = tick.life;
  const staged: Card[] = [...tick.cards];
  const rel = lifeEvent(s);
  if (rel) staged.push(rel);
  const sickNow = sickCard(s);
  if (sickNow) staged.unshift(sickNow);
  if (s.road?.stage === "field" && !s.pending) {
    const field = fieldCard(s);
    if (quiet) {
      s = track(life, s);
      return { ...s, mute: true, pending: field, inbox: [...(s.inbox ?? []), ...staged] };
    }
    staged.unshift(field);
  }
  if (!quiet) {
    const hist = historical(s);
    const school = schoolCard(s);
    const zoneCard = warMonthCard(s);
    s = zoneCard.life;
    if (s.dead) return s;
    const flavor = [school, hist, zoneCard.card, scenarioCard(s)].find((c) => c && !s.seen.includes(c.id) && !staged.some((x) => x.id === c!.id)) ?? null;
    if (flavor) staged.push(flavor);
  }
  const fresh = staged.filter((c) => repeats(c.id) || !s.seen.includes(c.id));
  if (s.pending) {
    if (quiet) {
      s = track(life, s);
      return { ...s, mute: true, inbox: [...(s.inbox ?? []), ...fresh] };
    }
    let out = s;
    for (const c of fresh) out = enqueue(out, c);
    return out;
  }
  if (quiet) {
    const inbox = [...(s.inbox ?? [])];
    for (const c of fresh) if (!inbox.some((x) => x.id === c.id)) inbox.push(c);
    const marked = fresh.filter((c) => !repeats(c.id)).map((c) => c.id);
    return track(life, { ...s, mute: true, inbox, seen: [...s.seen, ...marked.filter((id) => !s.seen.includes(id))] });
  }
  let out = s;
  for (const c of fresh) out = enqueue(out, c);
  return showNext(out);
}

function streetRisk(life: Life): Life {
  const zone = warZone(life);
  if (!zone && !hotCity(life)) return life;
  const r = roll(life);
  let s = r.life;
  const cut = zone === "donetsk" ? 0.22 : 0.14;
  if (r.n > cut) return s;
  s = stats(s, { health: -10, happiness: -6 }, bi("You were killed in the street.", "Вас убили на вулиці."));
  if (s.dead) return s;
  return say(s, "You are outside at the wrong minute. Glass, or a shove, or a man who does not like your face. You get home.", "Ви надворі не в ту хвилину. Скло, поштовх, або чоловік, якому не сподобалось ваше обличчя. Ви доходите додому.");
}

function times(life: Life, id: string) {
  return (life.used ?? []).filter((x) => x === id).length;
}
function mark(life: Life, id: string): Life {
  return { ...life, used: [...(life.used ?? []), id].slice(-40) };
}
function fade(n: number, full: number) {
  if (n <= 0) return full;
  if (n === 1) return Math.max(1, Math.round(full * 0.6));
  if (n === 2) return Math.max(1, Math.round(full * 0.35));
  return 1;
}

function improve(life: Life, id: string, mode?: string): Life {
  const age = life.player.age;
  if (id === "pill") {
    if (life.player.gender !== "woman") return say(life, "That is not yours to take. If she will, ask her.", "Це не ваше. Якщо вона згодна, попросіть її.");
    if (age < 12) return say(life, "Not at this age.", "Не в цьому віці.");
    const cost = price(life, 0.18);
    if (life.player.money < cost) return say(life, `Birth control is ${moneyText(life, cost)}. You don't have it.`, `Контрацепція коштує ${moneyText(life, cost)}. У вас цього немає.`);
    if (life.pill) return sayPick(stats(life, { money: -cost }), [
      bi("You renew it. It is already what you use.", "Ви поновлюєте. Ви вже це приймаєте."),
      bi("Same packet, another month. It still is not a promise.", "Та сама упаковка, ще місяць. Це досі не обіцянка."),
    ]);
    return sayPick(stats({ ...life, pill: true }, { money: -cost }), [
      bi("You start birth control. It fails sometimes. It is still better than nothing.", "Ви починаєте контрацепцію. Інколи вона не спрацьовує. Усе одно краще, ніж нічого."),
      bi("The clinic gives you the prescription. You take it. A pregnancy is less likely now, not impossible.", "У поліклініці дають рецепт. Ви приймаєте. Вагітність тепер менш імовірна, не неможлива."),
    ]);
  }
  if (id === "surgery" && age < 18) return say(life, "No surgeon will do this before 18.", "Жоден хірург не зробить цього до 18.");
  if (id === "dentist" && age < 18) return say(life, "The dentist you can afford starts at 18.", "Стоматолог, якого ви можете оплатити, — з 18.");
  if (id === "classes" && age < 16) return say(life, "Evening classes will not take you yet.", "На вечірні курси вас ще не візьмуть.");
  if ((id === "gym" || id === "books" || id === "therapy") && age < 13) return say(life, "Not yet.", "Ще ні.");
  if (id === "surgery") {
    const op = SURGERY.find((p) => p.id === mode) ?? SURGERY.find((p) => p.id === "face")!;
    const opCost = price(life, op.share);
    if (life.player.money < opCost) return say(life, `${op.en} is ${moneyText(life, opCost)}. You don't have it.`, `${op.uk}: ${moneyText(life, opCost)}. У вас цього немає.`);
    const cut = roll(stats(life, { money: -opCost }));
    if (op.id === "face" && cut.n < 0.18) {
      return say(stats(cut.life, { looks: 4, health: -18, happiness: -8 }), `${op.en} goes wrong. You look a little different and you feel much worse. You paid ${moneyText(life, opCost)}.`, `${op.uk}: іде не так. Ви трохи інакші на вигляд і почуваєтесь значно гірше. Ви заплатили ${moneyText(life, opCost)}.`);
    }
    return say(stats(cut.life, { looks: op.looks, health: -4, happiness: 3 }), `You pay ${moneyText(life, opCost)} for the ${op.en.toLowerCase()}. It shows.`, `Ви платите ${moneyText(life, opCost)}: ${op.uk.toLowerCase()}. Це видно.`);
  }
  const cost = id === "dentist" ? price(life, 2.4) : id === "classes" ? price(life, 0.8) : id === "therapy" ? price(life, 0.7) : id === "books" ? price(life, 0.25) : price(life, 0.35);
  if (life.player.money < cost) return say(life, `That costs ${moneyText(life, cost)}. You don't have it.`, `Це коштує ${moneyText(life, cost)}. У вас цього немає.`);
  if (id === "dentist") return sayPick(stats(life, { looks: 7, happiness: 2, money: -cost }), [
    bi("The dentist fixes what showed when you smiled. It cost more than the month's food.", "Стоматолог лагодить те, що було видно, коли ви посміхались. Це коштувало більше за їжу на місяць."),
    bi("You sit through it. Afterwards your face looks more expensive than your coat.", "Ви висиджуєте. Потім обличчя виглядає дорожче за пальто."),
  ]);
  if (id === "classes") return sayPick(stats(life, { smarts: 5, happiness: -1, money: -cost }), [
    bi("Evening class. You stay late and you are sharper for it.", "Вечірній курс. Ви лишаєтесь допізна і від цього стаєте гостріші."),
    bi("A teacher who is paid to care. Some of it stays.", "Викладач, якому платять, щоб він старався. Частина лишається."),
  ]);
  if (id === "therapy") return sayPick(stats(life, { happiness: 10, money: -cost }), [
    bi("You talk for an hour. The war is still outside. You leave lighter.", "Ви говорите годину. Війна досі надворі. Ви виходите легші."),
    bi("The therapist does not fix the month. You sleep better anyway.", "Психолог не лагодить місяць. Ви все одно спите краще."),
  ]);
  if (id === "books") return sayPick(stats(life, { smarts: 3, money: -cost }), [
    bi("You buy the books and you actually read them.", "Ви купуєте книжки і справді їх читаєте."),
    bi("A stack on the table. By the end of the week you know more than you did.", "Стос на столі. До кінця тижня ви знаєте більше, ніж знали."),
  ]);
  return sayPick(stats(life, { health: 6, looks: 2, happiness: 1, money: -cost }), [
    bi("You go to the gym. You are tired in a way that is yours.", "Ви йдете в зал. Втома ваша, не чужа."),
    bi("An hour of work that is not a shift. Your body notices.", "Година роботи, яка не є зміною. Тіло помічає."),
  ]);
}

const SCHOOL_IDS = ["classmate", "teacher", "recess", "skip", "examday", "corridor", "assembly", "schoollib", "canteen", "detention", "concert", "walkhome"];

function forks(id: string): Choice[] | null {
  if (id === "study") return [ch("go", "An hour", "Година"), ch("hard", "All evening", "Весь вечір"), ch("back", "Not now", "Не зараз")];
  if (id === "train") return [ch("go", "An easy session", "Легке тренування"), ch("hard", "A hard session", "Важке тренування"), ch("back", "Not now", "Не зараз")];
  if (id === "walk") return [ch("go", "Around the block", "Навколо кварталу"), ch("far", "Further than that", "Далі"), ch("back", "Not now", "Не зараз")];
  if (id === "homework") return [ch("go", "Do it yourself", "Зробити самому"), ch("copy", "Copy a classmate", "Списати"), ch("skip", "Leave it", "Не робити")];
  if (id === "play") return [ch("go", "Outside", "Надворі"), ch("in", "Indoors", "Вдома"), ch("back", "Not now", "Не зараз")];
  if (id === "chores") return [ch("go", "The dishes", "Посуд"), ch("floors", "The floor", "Підлога"), ch("back", "Not now", "Не зараз")];
  if (id === "haircut") return [ch("go", "A trim", "Підрівняти"), ch("restyle", "Change the cut", "Змінити стрижку"), ch("back", "Not now", "Не зараз")];
  if (id === "gym") return [ch("go", "A normal session", "Звичайне тренування"), ch("hard", "Push it", "Вижати з себе"), ch("back", "Not now", "Не зараз")];
  if (id === "draw") return [ch("go", "Draw what you saw", "Намалювати, що бачили"), ch("scribble", "Just scribble", "Просто малювати"), ch("back", "Not now", "Не зараз")];
  if (id === "story") return [ch("go", "Ask someone to read", "Попросити почитати"), ch("tell", "Tell one yourself", "Розказати свою"), ch("back", "Not now", "Не зараз")];
  if (id === "yard") return [ch("go", "Play in the yard", "Гратися у дворі"), ch("watch", "Watch from the step", "Дивитися зі сходів"), ch("back", "Not now", "Не зараз")];
  return null;
}

function withPrice(life: Life, id: string, c: Card): Card {
  const base = activityCost(life, id);
  const restyle = id === "haircut" ? activityCost(life, id, "restyle") : 0;
  if (!base && !restyle) return c;
  const shown = base || restyle;
  const skip = new Set(["back", "off", "quiet", "skip", "blank", "refuse"]);
  return {
    ...c,
    body: bi(
      `${c.body.en}\n\nPrice: ${moneyText(life, shown, "en")}. You have ${moneyText(life, life.player.money, "en")}.`,
      `${c.body.uk}\n\nЦіна: ${moneyText(life, shown, "uk")}. У вас ${moneyText(life, life.player.money, "uk")}.`,
    ),
    choices: c.choices.map((choice) => {
      if (skip.has(choice.id)) return choice;
      const cost = choice.id === "restyle" ? restyle : base;
      if (!cost || choice.en.includes(moneyText(life, cost, "en"))) return choice;
      return { ...choice, en: `${choice.en} · ${moneyText(life, cost, "en")}`, uk: `${choice.uk} · ${moneyText(life, cost, "uk")}` };
    }),
  };
}

function offerActivity(life: Life, id: string): Card {
  const occ = life.place === "Donetsk" && life.year >= 2015;
  const lesson = occ
    ? bi("The lesson is the one the administration wrote. The children are still children.", "Урок написала адміністрація. Діти все одно діти.")
    : bi("An ordinary school day, as ordinary as this year allows.", "Звичайний шкільний день, наскільки цей рік дозволяє.");
  if (id === "pill") {
    const you = life.player.gender === "woman";
    const on = you ? !!life.pill : !!life.partnerPill;
    return card("do-pill", bi("Birth control", "Контрацепція"), on
      ? bi("You are on it. You can keep taking it, or stop.", "Ви це приймаєте. Можна продовжити або припинити.")
      : bi(you ? "You are not on it. You can start, or leave it." : "Ask her to start, or leave it. You can also ask her to stop later.", you ? "Ви це не приймаєте. Можна почати або лишити." : "Попросіть її почати або лишіть. Потім можна попросити припинити."), [
      ch("on", on ? "Stay on it" : "Go on it", on ? "Лишитись на ній" : "Почати"),
      ch("off", "Get off it", "Припинити"),
      ch("back", "Not now", "Не зараз"),
    ]);
  }
  if (id === "classmate") return card("do-classmate", bi("A classmate", "Однокласник"), lesson, [ch("talk", "Talk", "Говорити"), ch("lunch", "Share your lunch", "Поділитися обідом"), ch("quiet", "Stay quiet", "Мовчати")]);
  if (id === "teacher") return card("do-teacher", bi("After class", "Після уроку"), lesson, [ch("help", "Ask for help", "Попросити допомогти"), ch("argue", "Argue the lesson", "Сперечатися з уроком"), ch("bag", "Pack your bag", "Зібрати рюкзак")]);
  if (id === "recess") return card("do-recess", bi("Recess", "Перерва"), bi("Ten minutes in the yard.", "Десять хвилин у дворі."), [ch("play", "Play", "Гратися"), ch("alone", "Sit alone", "Сидіти самим"), ch("fight", "Someone starts a fight", "Хтось починає бійку")]);
  if (id === "skip") return card("do-skip", bi("The next lesson", "Наступний урок"), bi("The bell is about to go.", "Зараз буде дзвоник."), [ch("go", "Go in", "Зайти"), ch("skip", "Skip it", "Прогуляти"), ch("hide", "Hide", "Сховатися")]);
  if (id === "examday") return card("do-examday", bi("A test", "Контрольна"), occ ? bi("The questions are written in the language of the occupation.", "Питання написані мовою окупації.") : bi("The paper is on the desk.", "Аркуш лежить на парті."), [ch("honest", "Answer it", "Писати"), ch("cheat", "Copy", "Списати"), ch("blank", "Hand it in blank", "Здати порожню")]);
  if (id === "corridor") return card("do-corridor", bi("The corridor", "Коридор"), bi("Someone is waiting where the teacher cannot see.", "Хтось чекає там, де вчитель не бачить."), [ch("past", "Walk past", "Пройти повз"), ch("stand", "Stand up to them", "Не відступити"), ch("tell", "Tell a teacher", "Сказати вчителю")]);
  if (id === "assembly") return card("do-assembly", bi("Morning line", "Лінійка"), occ ? bi("The flag in the yard is not the one your parents grew up under.", "Прапор у дворі не той, під яким виросли ваші батьки.") : bi("You stand in rows before the first lesson.", "Ви стоїте в рядах перед першим уроком."), [ch("quiet", "Stand quietly", "Стояти тихо"), ch("whisper", "Whisper", "Шепотіти"), ch("refuse", "Refuse", "Відмовитися")]);
  if (id === "schoollib") return card("do-schoollib", bi("School library", "Шкільна бібліотека"), bi("The shelves are thinner than they were.", "Полиці тонші, ніж були."), [ch("read", "Read", "Читати"), ch("hide", "Miss a lesson in here", "Пропустити урок тут"), ch("help", "Put books back", "Розставити книжки")]);
  if (id === "canteen") return card("do-canteen", bi("School lunch", "Шкільний обід"), bi("A tray, if there is food.", "Таця, якщо їжа є."), [ch("eat", "Eat it", "З'їсти"), ch("give", "Give it away", "Віддати"), ch("skip", "Skip it", "Не брати")]);
  if (id === "detention") return card("do-detention", bi("Kept after school", "Залишили після уроків"), bi("The classroom is empty except for you and a teacher.", "Клас порожній, крім вас і вчителя."), [ch("sit", "Sit it out", "Відсидіти"), ch("sneak", "Try to leave", "Спробувати піти"), ch("work", "Do the extra work", "Зробити додаткове")]);
  if (id === "concert") return card("do-concert", bi("School concert", "Шкільний концерт"), bi("The hall smells of coats and floor polish.", "У залі пахне пальтами і підлогою."), [ch("sing", "Take part", "Брати участь"), ch("seats", "Sit in the hall", "Сидіти в залі"), ch("refuse", "Refuse", "Відмовитися")]);
  if (id === "walkhome") return card("do-walkhome", bi("Walk home", "Дорога додому"), bi("School is over. The street is still the street.", "Уроки закінчились. Вулиця все та сама."), [ch("with", "Walk with someone", "Іти з кимось"), ch("alone", "Walk alone", "Іти самим"), ch("long", "Take the long way", "Довша дорога")]);
  if (id === "surgery") {
    return card("do-surgery", bi("Plastic surgery", "Пластична операція"), bi(
      "There is more than one operation. The price is on the button. You pay it before anyone cuts.",
      "Операція не одна. Ціна на кнопці. Платите до того, як ріжуть.",
    ), [
      ...SURGERY.map((p) => ch(p.id, `${p.en} · ${moneyText(life, price(life, p.share))}`, `${p.uk} · ${moneyText(life, price(life, p.share))}`)),
      ch("back", "Not now", "Не зараз"),
    ]);
  }
  const a = ACTIVITIES.find((x) => x.id === id);
  return card(`do-${id}`, a ? bi(a.en, a.uk) : bi(id, id), a ? bi(a.den, a.duk) : bi("Do this?", "Зробити це?"), forks(id) ?? [ch("go", "Do it", "Зробити"), ch("back", "Not now", "Не зараз")]);
}

function classFriend(life: Life, chance: number, okEn: string, okUk: string, noEn: string, noUk: string): Life {
  const friends = life.people.filter((p) => p.alive && p.relation === "friend").length;
  const r = roll(life);
  if (friends >= 8 || r.n > chance) return say(stats(r.life, { happiness: 2 }), noEn, noUk);
  const made = makePerson(r.life, "friend", Math.max(6, life.player.age + (r.n > 0.5 ? 1 : 0)));
  made.person.job = made.person.age < 18 ? "school" : made.person.job;
  const s = { ...made.life, people: [...made.life.people, made.person] };
  return say(stats(s, { happiness: 3 }), `${okEn} ${made.person.first} ${made.person.last}, ${made.person.age}, will know you after school too.`, `${okUk} ${made.person.first} ${made.person.last}, ${made.person.age}, знатиме вас і після уроків.`);
}

function schoolAct(life: Life, id: string, mode: string): Life {
  const occ = life.place === "Donetsk" && life.year >= 2015;
  if (id === "classmate") {
    if (mode === "quiet") return say(stats(life, { happiness: -1 }), "You stay in your seat. The person next to you does not learn your name.", "Ви сидите на місці. Сусід по парті не дізнається вашого імені.");
    if (mode === "lunch") return say(stats(life, { happiness: 3 }), "You split what you brought. It is not much. They remember.", "Ви ділите те, що принесли. Цього небагато. Вони запам'ятають.");
    return classFriend(life, 0.62, "You talk through the lesson. You make a friend:", "Ви говорите весь урок. З'являється друг:", "You talk. They already have someone to sit with.", "Ви говорите. Їм уже є з ким сидіти.");
  }
  if (id === "teacher") {
    if (mode === "bag") return say(life, "You pack the bag and go. The question stays in your mouth.", "Ви збираєте рюкзак і йдете. Питання лишається в роті.");
    if (mode === "argue") {
      if (occ) return say(stats({ ...life, flagged: true }, { happiness: -4, smarts: 1 }), "You argue the lesson. The teacher writes your name down. The textbook does not change.", "Ви сперечаєтесь з уроком. Вчитель записує прізвище. Підручник не змінюється.");
      return say(stats(life, { smarts: 2, happiness: -1 }), "You argue the lesson. The teacher does not like it. You understand the page better.", "Ви сперечаєтесь з уроком. Вчителю це не подобається. Сторінку ви розумієте краще.");
    }
    return say(stats(life, { smarts: 2 }), occ ? "The teacher helps you with the official book. Reading is still reading." : "The teacher stays late and walks you through the page.", occ ? "Вчитель допомагає з офіційною книжкою. Читати — це все одно читати." : "Вчитель лишається і пояснює сторінку.");
  }
  if (id === "recess") {
    if (mode === "alone") return say(stats(life, { happiness: 1 }), "You sit on the step. The game goes on without you. It is quieter.", "Ви сидите на сходах. Гра йде без вас. Так тихіше.");
    if (mode === "fight") return say(stats(life, { health: -6, happiness: -2 }), "It is a stupid fight. Your lip splits. A teacher pulls you apart and both names go in the book.", "Бійка дурна. Губина тріскається. Вчитель розводить вас, і обидва прізвища йдуть у журнал.");
    return say(stats(life, { happiness: 4, health: 1 }), "You play until the bell. For ten minutes the war is not the game.", "Ви граєтесь до дзвоника. Десять хвилин війна не є грою.");
  }
  if (id === "skip") {
    if (mode === "go") return say(stats(life, { smarts: 1 }), "You go in. The lesson is dull and you are there for it.", "Ви заходите. Урок нудний, і ви на ньому є.");
    if (mode === "hide") {
      const r = roll(life);
      if (r.n < 0.28) return say(stats(r.life, { happiness: -3 }), "They find you in the toilet. You do the lesson anyway, and you are in trouble.", "Вас знаходять у туалеті. Урок ви все одно робите, і ще маєте неприємності.");
      return say(stats(r.life, { happiness: 2 }), "You wait it out. Nobody opens the door.", "Ви перечікуєте. Двері ніхто не відчиняє.");
    }
    const r = roll(life);
    if (r.n < 0.34) return say(stats(r.life, { happiness: -4, smarts: -1 }), "You skip it. The teacher notices the empty chair.", "Ви прогулюєте. Вчитель помічає порожній стілець.");
    return say(stats(r.life, { happiness: 2, smarts: -2 }), "You skip it. The afternoon is yours. The page is not.", "Ви прогулюєте. День ваш. Сторінка — ні.");
  }
  if (id === "examday") {
    if (mode === "blank") return say(stats(life, { happiness: -2, smarts: -1 }), "You hand it in blank. The mark will be what a blank mark is.", "Ви здаєте порожню. Оцінка буде такою, якою буває порожня.");
    if (mode === "cheat") {
      const r = roll(life);
      if (r.n < 0.4) return say(stats(r.life, { happiness: -5, smarts: -1 }), "The teacher sees two notebooks with the same mistake. Yours is taken.", "Вчитель бачить два зошити з тією самою помилкою. Ваш забирають.");
      return say(stats(r.life, { happiness: 1 }), "You copy it and the mark is fine. You still do not know the page.", "Ви списуєте, і оцінка нормальна. Сторінку ви все одно не знаєте.");
    }
    return say(stats(life, { smarts: 2, happiness: -1 }), occ ? "You answer what they asked. Some of it is not what you were told at home." : "You answer it yourself. Some of it sticks.", occ ? "Ви пишете те, що спитали. Частина — не те, що вам казали вдома." : "Ви пишете самі. Частина лишається.");
  }
  if (id === "corridor") {
    if (mode === "past") return say(life, "You walk past. They laugh at your back. You keep the bag.", "Ви проходите повз. Вони сміються в спину. Рюкзак ви не віддаєте.");
    if (mode === "tell") return say(stats(life, { happiness: -1, smarts: 1 }), "You tell a teacher. The corridor is watched for a week. The person knows it was you.", "Ви кажете вчителю. Коридор тиждень під наглядом. Та людина знає, що це були ви.");
    return say(stats(life, { health: -4, happiness: 2 }), "You do not move. You get shoved. You do not give them the bag.", "Ви не відступаєте. Вас штовхають. Рюкзак ви не віддаєте.");
  }
  if (id === "assembly") {
    if (mode === "whisper") {
      const r = roll(life);
      if (r.n < 0.25) return say(stats(r.life, { happiness: -2 }), "A teacher hears you. You stand out for the rest of the line.", "Вчитель чує. Решту лінійки ви стоїте окремо.");
      return say(stats(r.life, { happiness: 2 }), "You whisper. The person next to you almost laughs. The line ends.", "Ви шепочете. Сусід ледь не сміється. Лінійка закінчується.");
    }
    if (mode === "refuse") {
      if (occ) return say(stats({ ...life, flagged: true }, { happiness: -5 }), "You do not sing. They write the name. You are still standing in the same yard.", "Ви не співаєте. Прізвище записують. Ви все ще стоїте в тому самому дворі.");
      return say(stats(life, { happiness: 1 }), "You stay quiet through it. In this school, nobody makes a case of it.", "Ви мовчите. У цій школі з цього не роблять справи.");
    }
    return say(stats(life, { happiness: occ ? -2 : 0 }), occ ? "You stand through a flag that is not yours. The bell is a relief." : "You stand in the line. Then the day starts.", occ ? "Ви стоїте під прапором, який не ваш. Дзвоник — полегшення." : "Ви стоїте в лінійці. Потім починається день.");
  }
  if (id === "schoollib") {
    if (mode === "hide") return say(stats(life, { happiness: 2, smarts: 1 }), "You miss a lesson between the shelves. The librarian pretends not to count you.", "Ви пропускаєте урок між полицями. Бібліотекарка робить вигляд, що вас не рахує.");
    if (mode === "help") return classFriend(life, 0.35, "You put the books back. The librarian talks to you like a person.", "Ви розставляєте книжки. Бібліотекарка говорить з вами як з людиною.", "You put the books back. It is a quiet hour.", "Ви розставляєте книжки. Година тиха.");
    return say(stats(life, { smarts: 2, happiness: 1 }), occ ? "You read what is still on the shelf. Some of the old books are gone." : "You read until the bell. The page is better than the corridor.", occ ? "Ви читаєте те, що ще на полиці. Частини старих книжок уже немає." : "Ви читаєте до дзвоника. Сторінка краща за коридор.");
  }
  if (id === "canteen") {
    if (mode === "give") return say(stats(life, { happiness: 3, health: -1 }), "You give the tray away. You are hungry later. They are not.", "Ви віддаєте тацю. Потім голодні ви. Вони — ні.");
    if (mode === "skip") return say(stats(life, { happiness: -1, health: -1 }), "You skip it. By the last lesson your stomach is the loudest thing in the room.", "Ви не берете. До останнього уроку шлунок — найгучніше в класі.");
    return say(stats(life, { health: 1, happiness: 1 }), "You eat what they put on the tray. It is hot. That is the review.", "Ви їсте те, що поклали. Воно гаряче. Це і є відгук.");
  }
  if (id === "detention") {
    if (mode === "sneak") {
      const r = roll(life);
      if (r.n < 0.5) return say(stats(r.life, { happiness: -4 }), "You get as far as the door. The teacher is already there.", "Ви доходите до дверей. Вчитель уже там.");
      return say(stats(r.life, { happiness: 2 }), "You leave while they are in the corridor. Tomorrow will be worse if they notice.", "Ви виходите, поки вони в коридорі. Завтра буде гірше, якщо помітять.");
    }
    if (mode === "work") return say(stats(life, { smarts: 2, happiness: -1 }), "You do the extra page. It is boring and it counts.", "Ви робите додаткову сторінку. Нудно, і це зараховується.");
    return say(stats(life, { happiness: -2, smarts: 1 }), "You sit until the clock says you can go. The classroom ticks.", "Ви сидите, поки годинник не відпустить. Клас цокає.");
  }
  if (id === "concert") {
    if (mode === "seats") return say(stats(life, { happiness: 2 }), "You sit in the hall. Someone's parent cries at the wrong moment. It is still a good hour.", "Ви сидите в залі. Чиясь мама плаче невчасно. Година все одно добра.");
    if (mode === "refuse") return say(stats(life, { happiness: -1 }), "You will not go on. A teacher is annoyed. You watch from the side.", "Ви не виходите. Вчитель дратується. Ви дивитеся збоку.");
    return say(stats(life, { happiness: 4 }), "You stand up and do your part. For a few minutes the room is only a school.", "Ви виходите і робите свою частину. Кілька хвилин кімната — просто школа.");
  }
  if (mode === "alone") {
    let s = stats(life, { happiness: 1 });
    s = streetRisk(s);
    if (s.dead) return s;
    return say(s, "You walk home alone. The bag is heavy and nobody talks.", "Ви йдете додому самі. Рюкзак важкий, і ніхто не говорить.");
  }
  if (mode === "long") {
    let s = stats(life, { happiness: 2 });
    s = streetRisk(s);
    if (s.dead) return s;
    return say(s, "You take the long way. You see more of the district than the lesson taught.", "Ви йдете довшою дорогою. Району бачите більше, ніж навчив урок.");
  }
  return classFriend(life, 0.55, "You walk home with", "Ви йдете додому з", "You walk with someone as far as the corner. Then you split.", "Ви йдете з кимось до рогу. Потім розходитесь.");
}

function pillAct(life: Life, mode: string): Life {
  if (life.player.age < 12) return say(life, "Not at this age.", "Не в цьому віці.");
  const you = life.player.gender === "woman";
  const partner = romantic(life);
  const her = !you && partner?.gender === "woman" ? partner : undefined;
  if (!you && !her) return say(life, "There is nobody here who can take it. Ask a partner, if you have one.", "Немає кому це приймати. Попросіть партнера, якщо він є.");
  if (mode === "off") {
    if (you) {
      if (!life.pill) return say(life, "You are not on it. There is nothing to stop.", "Ви це не приймаєте. Припиняти нічого.");
      return say({ ...life, pill: false }, "You stop. A pregnancy is more likely now. That was the choice.", "Ви припиняєте. Вагітність тепер імовірніша. Це і був вибір.");
    }
    if (!life.partnerPill || life.partnerPill !== her!.id) return say(life, `${her!.first} is not on it.`, `${her!.first} це не приймає.`);
    return say({ ...life, partnerPill: null }, `${her!.first} stops, because you asked. A pregnancy is more likely now.`, `${her!.first} припиняє, бо ви попросили. Вагітність тепер імовірніша.`);
  }
  if (you) {
    const cost = price(life, 0.18);
    if (life.player.money < cost) return say(life, `Birth control is ${moneyText(life, cost)}. You don't have it.`, `Контрацепція коштує ${moneyText(life, cost)}. У вас цього немає.`);
    if (life.pill) return say(stats(life, { money: -cost }), "You stay on it. Another packet. It still fails sometimes.", "Ви лишаєтесь на ній. Ще одна упаковка. Інколи вона все одно не спрацьовує.");
    return say(stats({ ...life, pill: true }, { money: -cost }), "You start. A pregnancy is less likely now. It is not impossible.", "Ви починаєте. Вагітність тепер менш імовірна. Не неможлива.");
  }
  if (her!.love < 42) return say(patchPerson(life, her!.id, (q) => ({ ...q, love: clamp(q.love - 3) })), `${her!.first} says no. It is too soon to ask.`, `${her!.first} каже ні. Питати ще рано.`);
  if (life.partnerPill === her!.id) return say(life, `${her!.first} is already on it.`, `${her!.first} уже це приймає.`);
  const r = roll(life);
  if (r.n < 0.68) return say({ ...r.life, partnerPill: her!.id }, `${her!.first} agrees and starts. It can still fail.`, `${her!.first} погоджується і починає. Це все ще може не спрацювати.`);
  return say(patchPerson(r.life, her!.id, (q) => ({ ...q, love: clamp(q.love - 2) })), `${her!.first} says she will not.`, `${her!.first} каже, що не буде.`);
}

function vary(life: Life, id: string, mode: string): Life | null {
  if (SCHOOL_IDS.includes(id)) return schoolAct(life, id, mode);
  if (id === "pill") return pillAct(life, mode === "go" ? "on" : mode);
  if (id === "draw") {
    if (mode === "scribble") return say(stats(life, { happiness: 3 }), "You scribble until the page is full. Nobody asks what it is.", "Ви малюєте, поки сторінка не заповниться. Ніхто не питає, що це.");
    return say(stats(life, { happiness: 3, smarts: 1 }), "You draw the room, or the yard, or a person you know. It looks like what you meant.", "Ви малюєте кімнату, двір або знайому людину. Схоже на те, що ви хотіли.");
  }
  if (id === "story") {
    if (mode === "tell") return say(stats(life, { happiness: 3, smarts: 1 }), "You tell a story. The adult listening does not correct it.", "Ви розповідаєте історію. Дорослий, який слухає, не виправляє.");
    return say(stats(life, { happiness: 3, smarts: 1 }), "Someone reads to you. You ask for the same page again.", "Вам читають. Ви просите ту саму сторінку ще раз.");
  }
  if (id === "yard") {
    if (mode === "watch") return say(stats(life, { happiness: 1 }), "You sit on the step and watch. An adult stays in the doorway.", "Ви сидите на сходах і дивитеся. Дорослий лишається у дверях.");
    return say(stats(life, { happiness: 4, health: 1 }), "You play in the yard. Someone calls you in before it gets dark.", "Ви граєтесь у дворі. Вас кличуть, поки не стемніло.");
  }
  if (id === "study" && mode === "hard") return say(stats(life, { smarts: 5, happiness: -3, health: -1 }), "You stay with it until the room is dark. More of it stays. You are tired.", "Ви сидите над цим, поки в кімнаті не темно. Більше лишається. Ви втомлені.");
  if (id === "train" && mode === "hard") {
    let s = stats(life, { health: 6, happiness: -1, looks: 1 });
    s = streetRisk(s);
    if (s.dead) return s;
    const r = roll(s);
    if (r.n < 0.16) return say(stats(r.life, { health: -8 }), "You push it and something pulls. You limp for a week.", "Ви тинете на себе, і щось смикає. Тиждень кульгаєте.");
    return say(s, "You train until your arms shake. It was the hard session.", "Ви тренуєтесь, поки руки не тремтять. Це було важке тренування.");
  }
  if (id === "walk" && mode === "far") {
    let s = stats(life, { happiness: 2, health: 2 });
    s = streetRisk(s);
    if (s.dead) return s;
    s = streetRisk(s);
    if (s.dead) return s;
    return say(s, "You walk further than the block. You come back the same way.", "Ви йдете далі за квартал. Повертаєтесь тією самою дорогою.");
  }
  if (id === "homework" && mode === "copy") {
    const r = roll(life);
    if (r.n < 0.38) return say(stats(r.life, { happiness: -4, smarts: -1 }), "The teacher sees the same sentence in two notebooks.", "Вчитель бачить те саме речення у двох зошитах.");
    return say(stats(r.life, { happiness: 1 }), "You copy it. The mark is fine. You do not know the page.", "Ви списуєте. Оцінка нормальна. Сторінку ви не знаєте.");
  }
  if (id === "homework" && mode === "skip") return say(stats(life, { happiness: 1, smarts: -1 }), "You leave it. Tomorrow the teacher will ask.", "Ви не робите. Завтра вчитель спитає.");
  if (id === "play" && mode === "in") return say(stats(life, { happiness: 4 }), "You play on the floor. The street stays outside.", "Ви граєтесь на підлозі. Вулиця лишається надворі.");
  if (id === "chores" && mode === "floors") return say(stats(life, { happiness: 2 }), "You sweep. The room looks like someone lives in it.", "Ви метете. Кімната виглядає так, ніби в ній хтось живе.");
  if (id === "haircut" && mode === "restyle") {
    const cutCost = price(life, 0.12);
    if (life.player.money < cutCost) return say(life, `Changing the cut is ${moneyText(life, cutCost)}. You don't have it.`, `Змінити стрижку коштує ${moneyText(life, cutCost)}. У вас цього немає.`);
    const list = life.player.gender === "woman" ? HAIR_WOMEN : HAIR_MEN;
    const at = Math.max(0, list.indexOf(life.player.hairStyle as HairStyle));
    const next = list[(at + 1) % list.length];
    return say(stats({ ...life, player: { ...life.player, hairStyle: next } }, { looks: 2, happiness: 1, money: -cutCost }), "You change the cut. The mirror takes a second to agree.", "Ви змінюєте стрижку. Дзеркалу потрібна секунда, щоб погодитися.");
  }
  if (id === "gym" && mode === "hard") {
    const cost = price(life, 0.35);
    if (life.player.money < cost) return say(life, `The gym is ${moneyText(life, cost)}. You don't have it.`, `Зал коштує ${moneyText(life, cost)}. У вас цього немає.`);
    const r = roll(stats(life, { money: -cost, health: 8, looks: 2, happiness: -1 }));
    if (r.n < 0.12) return say(stats(r.life, { health: -6 }), "You push it and you strain something. The month's fee is still paid.", "Ви тинете на себе і щось тягне. Внесок за місяць усе одно сплачено.");
    return say(r.life, "You stay until the gym closes. You are sore in a way you chose.", "Ви лишаєтесь, поки зал не зачинять. Біль такий, який ви обрали.");
  }
  return null;
}

export function act(life: Life, id: string, mode?: string): Life {
  if (life.dead || (life.pending && !mode)) return life;
  const age = life.player.age;
  if (age < 6 && !["nap", "play", "rest", "clinic", "wash", "draw", "story", "yard"].includes(id)) {
    return say(life, "You are too young for that. Sleep, play, or stay with whoever is looking after you.", "Ви замалі для цього. Спіть, грайтесь або будьте з тим, хто вас доглядає.");
  }
  if ((age < 6 || age >= 18) && SCHOOL_IDS.includes(id)) return say(life, "That is a school day, and you are not in school.", "Це шкільний день, а ви не в школі.");
  if (age < 10 && id === "date") return say(life, "Not yet. Dating starts at 10. Nothing else that comes with it.", "Ще ні. Побачення — з 10. І нічого, що з ними йде.");
  if (age < 13 && ["leave", "papers", "market", "overtime", "oddjob", "tutor", "square", "go-out"].includes(id)) {
    return say(life, "Not at your age. School, homework, a friend, the courtyard.", "Не у вашому віці. Школа, завдання, друг, двір.");
  }
  if (age < 16 && (id === "leave" || id === "papers")) {
    return say(life, "You are still in school. That decision is not yours yet.", "Ви ще в школі. Це рішення ще не ваше.");
  }
  if (!mode && id !== "leave" && id !== "date") return { ...life, pending: withPrice(life, id, offerActivity(life, id)) };
  const varied = vary(life, id, mode || "go");
  if (varied) return varied;
  if (id === "play") {
    if (age > 12) return say(life, "You are past the age when play is the whole afternoon.", "Ви вже не в тому віці, коли гра — це весь день.");
    return say(stats(life, { happiness: 5, health: 1 }), "You play until someone calls you in.", "Ви граєтесь, поки вас не кличуть.");
  }
  if (id === "nap") {
    if (age > 6) return say(life, "A nap is not how this day goes.", "Денний сон — не про цей день.");
    return say(stats(life, { health: 3, happiness: 2 }), "You sleep. The room is still there when you wake.", "Ви спите. Коли прокидаєтесь, кімната на місці.");
  }
  if (id === "homework") {
    if (age < 6 || age > 18) return say(life, "There is no homework with your name on it.", "Домашнього завдання з вашим ім'ям немає.");
    return say(stats(life, { smarts: 2, happiness: -1 }), "You do the homework at the table. Some of it is a history you do not trust.", "Ви робите завдання за столом. Частина — історія, якій ви не довіряєте.");
  }
  if (id === "chores") {
    if (age < 6 || age > 17) return say(life, "That is not your chore.", "Це не ваша робота по дому.");
    return say(stats(life, { happiness: 1 }), "You wash up and sweep. Someone says thank you, or does not.", "Ви миєте і метете. Хтось дякує. Або ні.");
  }
  if (["gym", "books", "classes", "therapy", "dentist", "surgery", "pill"].includes(id)) return improve(life, id, mode);
  const n = times(life, id);
  if ((id === "market" || id === "overtime" || id === "queue" || id === "tutor" || id === "oddjob") && n >= 2) {
    return say(life, "You've done that enough this month. Nobody will pay you for it again until the month turns.", "Цього місяця з цього вже досить. До наступного місяця за це більше не заплатять.");
  }
  let spend = mark(life, id);
  const bit = (full: number) => fade(n, full);
  if (id === "study") {
    const subject = life.job === "student" ? majorName(life.major, "en") : "whatever book is in the room";
    const subjectUk = life.job === "student" ? majorName(life.major, "uk") : "яка є в кімнаті книжка";
    return say(stats(spend, { smarts: bit(3), happiness: -1 }), `You study ${subject}.`, `Ви вчите: ${subjectUk}.`);
  }
  if (id === "read") return say(stats(spend, { smarts: bit(2), happiness: bit(2) }), "You read until the light goes.", "Ви читаєте, поки є світло.");
  if (id === "language") return say(stats(spend, { smarts: bit(2) }), "You practise a language out loud, quietly, so the corridor does not join in.", "Ви практикуєте мову вголос, тихо, щоб коридор не долучився.");
  if (id === "exam") {
    const student = spend.job === "student";
    return say(stats(spend, { smarts: bit(student ? 4 : 2), happiness: -2 }), student ? `You cram ${majorName(spend.major, "en")}. The page stays when you close it.` : "You cram whatever book is in the room.", student ? `Ви зубрите: ${majorName(spend.major, "uk")}. Сторінка лишається, коли ви її закриваєте.` : "Ви зубрите ту книжку, що є в кімнаті.");
  }
  if (id === "write") return say(stats(spend, { happiness: bit(2), smarts: 1 }), "You write the month down.", "Ви записуєте місяць.");
  if (id === "walk") {
    let s = stats(spend, { happiness: bit(2), health: bit(1) });
    s = streetRisk(s);
    if (s.dead) return s;
    return say(s, "You walk the block and come back.", "Ви обходите квартал і повертаєтесь.");
  }
  if (id === "haircut") {
    const cutCost = price(spend, 0.08);
    if (spend.player.money < cutCost) return say(spend, `A haircut is ${moneyText(spend, cutCost)}. You don't have it.`, `Стрижка коштує ${moneyText(spend, cutCost)}. У вас їх немає.`);
    return say(stats(spend, { looks: bit(2), happiness: 1, money: -cutCost }), "You get a haircut. The mirror is kinder for a day.", "Ви стрижетеся. Дзеркало на день добріше.");
  }
  if (id === "wash") return say(stats(spend, { looks: bit(1), happiness: 2, health: 1 }), "You wash. The water is lukewarm. You feel more like a person.", "Ви миєтесь. Вода ледь тепла. Ви трохи більше людина.");
  if (id === "sew") return say(stats(spend, { looks: bit(2), happiness: 1 }), "You mend a seam. The same shirt will do another month.", "Ви зашиваєте шов. Та сама сорочка витримає ще місяць.");
  if (id === "medicine") {
    const med = price(spend, 0.18);
    if (spend.player.money < med) return say(spend, `The medicine is ${moneyText(spend, med)}. You don't have it.`, `Ліки коштують ${moneyText(spend, med)}. У вас їх немає.`);
    const r = roll(spend);
    if (r.n < 0.28) return say(stats(r.life, { money: -med, happiness: -2 }), "You pay. The shelf you needed is empty.", "Ви платите. Полиця, яка була потрібна, порожня.");
    return say(stats(r.life, { health: 8, money: -med }), "The pharmacy has what you came for. You take it home.", "В аптеці є те, за чим ви прийшли. Ви несете це додому.");
  }
  if (id === "fix") return say(stats(spend, { happiness: bit(2) }), "You tape a window, or the tap, or a chair. The room holds.", "Ви заклеюєте вікно, кран або стілець. Кімната тримається.");
  if (id === "prepare") {
    if (spend.prepared) return say(spend, "The basement corner is already clear. You know the way down.", "Кут у підвалі вже вільний. Дорогу вниз ви знаєте.");
    if (spend.player.money < 600) return say(spend, "Clearing a corner costs 600. Buckets, tape, water. You don't have it.", "Звільнити кут коштує 600. Відра, скотч, вода. У вас цього немає.");
    return say(stats({ ...spend, prepared: true }, { money: -600, happiness: -1 }), "You clear a corner of the basement and put water there. It is not safety. It is a place you can reach in the dark.", "Ви звільняєте кут у підвалі і ставите туди воду. Це не безпека. Це місце, куди ви доберетесь у темряві.");
  }
  if (id === "befriend") {
    const friends = spend.people.filter((p) => p.alive && p.relation === "friend").length;
    if (friends >= 8) return say(spend, "You already know enough people to keep.", "Ви вже знаєте достатньо людей, щоб їх тримати.");
    const r = roll(spend);
    if (r.n < 0.28) return say(r.life, "You talk to someone. They do not give you a name.", "Ви з кимось розмовляєте. Імені вам не кажуть.");
    const made = makePerson(r.life, "friend", Math.max(16, spend.player.age + Math.floor(r.n * 9) - 4));
    const s = { ...made.life, people: [...made.life.people, made.person] };
    return say(s, `You make a friend: ${made.person.first} ${made.person.last}, ${made.person.age}.`, `У вас з'являється друг: ${made.person.first} ${made.person.last}, ${made.person.age}.`);
  }
  if (id === "neighbour") {
    const friends = spend.people.filter((p) => p.alive && p.relation === "friend").length;
    const r = roll(spend);
    if (r.n < 0.42) return say(r.life, "You knock. Nobody answers, or they do not open.", "Ви стукаєте. Ніхто не відповідає, або не відчиняють.");
    if (friends >= 8) return say(stats(r.life, { happiness: 2 }), "The neighbour talks for a minute through the gap in the door. You already know enough people.", "Сусід говорить хвилину в щілину дверей. Ви вже знаєте достатньо людей.");
    const made = makePerson(r.life, "friend", Math.max(20, spend.player.age + Math.floor(r.n * 12) - 5));
    const s = { ...made.life, people: [...made.life.people, made.person] };
    return say(s, `The neighbour is ${made.person.first} ${made.person.last}. You will know them by name now.`, `Сусід — ${made.person.first} ${made.person.last}. Тепер ви знаєте їх на ім'я.`);
  }
  if (id === "letter") {
    const known = spend.people.filter((p) => p.alive && !p.taken && (p.relation === "friend" || p.relation === "dating" || p.relation === "engaged" || p.relation === "spouse" || p.relation === "parent" || p.relation === "sibling"));
    if (!known.length) return say(spend, "You have nobody to write to.", "Немає кому писати.");
    const r = roll(spend);
    const who = known[Math.floor(r.n * known.length) % known.length];
    let s = patchPerson(r.life, who.id, (q) => ({ ...q, love: clamp(q.love + 4), closeness: clamp(q.closeness + 3) }));
    s = stats(s, { happiness: bit(3) });
    return say(s, `You write to ${who.first}. You do not know if it arrives.`, `Ви пишете ${who.first}. Чи дійде — не знаєте.`);
  }
  if (id === "train") {
    const sport = spend.clubs.some((c) => CLUBS.find((x) => x.id === c)?.sport);
    let s = stats(spend, sport ? { health: 5, happiness: 3, looks: 1 } : { health: 3, happiness: 1 });
    s = streetRisk(s);
    if (s.dead) return s;
    const r = roll(s);
    if (sport && r.n < 0.18) {
      s = stats(r.life, { health: -10 }, bi("You were hurt badly enough that you did not recover.", "Травма виявилася такою, що ви не оклигали."));
      if (s.dead) return s;
      return say(s, "You train and you get hurt. Not a heroic injury. A stupid one.", "Ви тренуєтесь і травмуєтесь. Не героїчно. Дурнувато.");
    }
    return sayPick(sport ? trainLeague(s) : s, sport ? [
      bi("You train with the club. You sleep harder that night.", "Ви тренуєтесь із секцією. Тієї ночі спите міцніше."),
      bi("The session runs long. You are sore, and you are better for it.", "Тренування затягується. Болить, і від цього вам краще."),
    ] : [
      bi("You exercise on the floor of the room. It is something.", "Ви робите вправи на підлозі кімнати. Це хоч щось."),
      bi("Press-ups until your arms shake. Nobody is watching. That helps.", "Віджимання, поки не затремтять руки. Ніхто не дивиться. Це допомагає."),
    ]);
  }
  if (id === "clinic") {
    if (!holding(spend, "medical")) {
      const gate = roll(spend);
      if (gate.n < 0.5) return say(gate.life, "They ask for the medical card. It is not in the folder. They will not see you.", "Питають медичну картку. У теці її немає. Вас не приймають.");
      spend = gate.life;
    }
    const clinic = price(spend, 0.45);
    if (spend.player.money < clinic) return say(spend, `The clinic wants ${moneyText(spend, clinic)}. You don't have it.`, `Поліклініка хоче ${moneyText(spend, clinic)}. У вас їх немає.`);
    const r = roll(spend);
    if (r.life.ill) {
      if (r.n < 0.5) return say(stats({ ...r.life, ill: null, illMonths: 0 }, { health: 16, money: -clinic }), "The clinic treats you. This time it works. The illness is gone.", "У поліклініці вас лікують. Цього разу спрацювало. Хвороби немає.");
      return say(stats(r.life, { health: 2, money: -clinic }), "You pay. They see you. You are still ill.", "Ви платите. Вас оглядають. Ви все ще хворі.");
    }
    return say(stats(r.life, { health: 4, money: -clinic }), "You are not ill. They look, find nothing urgent, and send you home.", "Ви не хворі. Оглядають, нічого термінового немає, і відпускають додому.");
  }
  if (id === "rest") return sayPick(stats(spend, { happiness: 5, health: 2 }), [
    bi("You stay in. You eat. You sleep.", "Ви сидите вдома. Їсте. Спите."),
    bi("The day is the flat and the bed. You let it be that.", "День — це квартира і ліжко. Ви дозволяєте йому таким бути."),
    bi("You do not go out. The quiet is the whole plan.", "Ви не виходите. Тиша — це і є план."),
  ]);
  if (id === "cook") {
    const meal = price(spend, 0.12);
    if (spend.player.money < meal) return say(spend, `A proper meal needs ${moneyText(spend, meal)}. You have bread, if that.`, `Нормальна їжа коштує ${moneyText(spend, meal)}. Є хліб, якщо є.`);
    return say(stats(spend, { happiness: 4, health: 3, money: -meal }), "You cook. The room smells like food instead of damp.", "Ви варите. У кімнаті пахне їжею, а не вогкістю.");
  }
  if (id === "go-out") {
    let s = stats(spend, { happiness: 4, money: -500 });
    s = streetRisk(s);
    if (s.dead) return s;
    const r = roll(s);
    s = r.life;
    if (r.n < 0.45 && s.people.filter((p) => p.alive).length < 8) {
      const made = makePerson(s, "friend", 18 + Math.floor(r.n * 18));
      s = { ...made.life, people: [...made.life.people, made.person] };
      return say(s, `You meet ${made.person.first} ${made.person.last}, ${made.person.age}. You talk long enough to call it knowing each other.`, `Ви зустрічаєте ${made.person.first} ${made.person.last}, ${made.person.age}. Розмовляєте достатньо, щоб це назвати знайомством.`);
    }
    return say(s, "You go out. You spend a little. You come home.", "Ви виходите. Трохи витрачаєте. Повертаєтесь.");
  }
  if (id === "date") {
    if (spouse(life)) return say(life, "You are married. You go home instead.", "Ви в шлюбі. Ви йдете додому.");
    if (engagedTo(life)) return say(life, `You are engaged to ${engagedTo(life)!.first}.`, `Ви заручені з ${engagedTo(life)!.first}.`);
    if (dating(life)) return say(life, `You are already seeing ${dating(life)!.first}.`, `Ви вже зустрічаєтесь із ${dating(life)!.first}.`);
    const g: Gender = life.player.interest === "women" ? "woman" : life.player.interest === "men" ? "man" : roll(spend).n < 0.5 ? "woman" : "man";
    const aged = roll(spend);
    const partnerAge = spend.player.age < 16
      ? Math.max(10, Math.min(17, spend.player.age - 1 + Math.floor(aged.n * 4)))
      : Math.max(16, spend.player.age + Math.floor(aged.n * 9) - 4);
    const made = makePerson(aged.life, "friend", partnerAge, g);
    const person = { ...made.person, love: 18 };
    const s = { ...made.life, people: [...made.life.people, person] };
    const where = personWork(person.job, "en", person.gender, person.age);
    const whereUk = personWork(person.job, "uk", person.gender, person.age);
    const look = {
      gender: person.gender,
      eyes: person.eyes ?? "brown" as const,
      hairStyle: person.hairStyle ?? "short",
      hairColor: person.hairColor ?? 1,
      build: person.build ?? "average" as const,
      glasses: !!person.glasses,
      beard: !!person.beard,
      freckles: !!person.freckles,
    };
    const sheet = (lang: Lang) => {
      const h = person.happiness ?? 50;
      const health = person.health ?? 70;
      return [
        portraitLine(look, lang),
        `${statWord("looks", person.looks, lang, person.gender)} ${person.looks}%. ${statWord("smarts", person.smarts, lang, person.gender)} ${person.smarts}%. ${statWord("happiness", h, lang, person.gender)} ${h}%. ${statWord("health", health, lang, person.gender)} ${health}%.`,
        `${lang === "uk" ? "Перше враження" : "First impression"}: ${loveWord(person.love, lang, person.gender)} ${person.love}%.`,
      ].join("\n");
    };
    return enqueue(s, card("date", bi(person.first, person.first), bi(
      `You meet ${person.first} ${person.last}, ${person.age}, ${where}. Look before you decide.\n\n${sheet("en")}`,
      `Ви зустрічаєте ${person.first} ${person.last}, ${person.age}, ${whereUk}. Подивіться, перш ніж вирішите.\n\n${sheet("uk")}`,
    ), [
      ch("ask", `Ask to see ${obj(person.gender, "en")} again`, "Попросити побачитися ще"),
      ch("pass", "Let it go", "Нехай іде"),
    ], undefined, person.id));
  }
  if (id === "club") {
    if (!spend.clubs.length) return say(spend, "You are not in a club. Join one from Place.", "Ви не в секції. Записатися можна в розділі Дім.");
    let s = stats(spend, { happiness: 4, health: 1 });
    s = streetRisk(s);
    if (s.dead) return s;
    const r = roll(s);
    if (r.n < 0.35 && s.people.filter((p) => p.alive).length < 8) {
      const made = makePerson(r.life, "friend", 18 + Math.floor(r.n * 20));
      s = { ...made.life, people: [...made.life.people, made.person] };
      return say(s, `At the club you talk to ${made.person.first}.`, `У секції ви розмовляєте з ${made.person.first}.`);
    }
    return say(s, "You go to the club. You come home tired in a way that is not the war.", "Ви йдете в секцію. Додому повертаєтесь втомлені не від війни.");
  }
  if (id === "market") {
    let s = streetRisk(spend);
    if (s.dead) return s;
    const r = roll(s);
    s = r.life;
    if (r.n < 0.22) {
      s = stats(s, { health: -14, happiness: -10, money: -4000 }, bi("A beating on the way back went too far.", "Побої по дорозі назад зайшли задалеко."));
      if (s.dead) return s;
      s = { ...s, flagged: s.place === "Donetsk" ? true : s.flagged };
      return say(s, "The wrong person sees what you are selling. You lose the goods, you lose money, you come home hurt.", "Не та людина бачить, що ви продаєте. Товар зникає, гроші зникають, додому ви приходите побиті.");
    }
    if (r.n < 0.5) return say(s, "You stand there for hours. You sell nothing you can keep.", "Ви стоїте годинами. Не продаєте нічого, що можна лишити собі.");
    const gain = 4000 + Math.floor(r.n * 11000);
    return say(stats(s, { money: gain, happiness: -2 }), `You sell what the shop does not have. You come home with ${moneyText(s, gain, "en")}.`, `Ви продаєте те, чого немає в крамниці. Додому приносите ${moneyText(s, gain, "uk")}.`);
  }
  if (id === "queue") {
    let s = streetRisk(spend);
    if (s.dead) return s;
    const r = roll(s);
    if (r.n < 0.45) return say(stats(r.life, { health: 3, happiness: -2, money: -300 }), "You get bread. The queue took three hours.", "Ви отримуєте хліб. Черга тривала три години.");
    return say(stats(r.life, { happiness: -4 }), "The bread is gone when you reach the door.", "Коли ви доходите до дверей, хліба вже немає.");
  }
  if (id === "papers") {
    if (spend.player.money < 2500) return say(spend, "Sorting the papers costs 2,500. You don't have it.", "Розібратися з документами коштує 2 500. У вас їх немає.");
    let s = stats(spend, { money: -2500 });
    const r = roll(s);
    s = r.life;
    if (s.place === "Donetsk" && s.year >= 2015 && r.n < 0.28) {
      return say({ ...s, documents: false, papers: "none", flagged: true }, "The office keeps what you brought and writes your name in a book. You leave without the citizenship you walked in with.", "Установі лишають те, що ви принесли, і пишуть прізвище в книгу. Ви виходите без громадянства, з яким зайшли.");
    }
    if (r.n < 0.62) return say({ ...s, documents: true, papers: s.papers === "ru" || s.papers === "both" ? "both" : "ua" }, "Your Ukrainian citizenship is in a state you can show at a checkpoint. It is not a guarantee.", "Українське громадянство тепер у такому стані, що його можна показати на блокпості. Це не гарантія.");
    return say(s, "You spend the money. The paper you needed is 'not here today'.", "Ви витрачаєте гроші. Потрібного папірця «сьогодні немає».");
  }
  if (id === "pray") {
    if (spend.place === "Donetsk" && spend.year >= 2014) {
      const r = roll(spend);
      if (r.n < 0.2) return say(r.life, "The church door is shut. A window is boarded. You stand outside for a minute and go.", "Двері церкви зачинені. Вікно забите. Ви стоїте хвилину і йдете.");
    }
    return say(stats(spend, { happiness: 3 }), "You sit through the service. You do not feel fixed. You feel quieter.", "Ви відсиджуєте службу. Не полагоджені. Тихіші.");
  }
  if (id === "news") {
    const b = spend.briefing;
    if (!b) return say(stats(spend, { smarts: 1 }), "The news is thin this month. That is not the same as safe.", "Цього місяця новин мало. Це не те саме, що безпечно.");
    return say(stats(spend, { smarts: 1, happiness: -2 }), `You listen. ${b.en}`, `Ви слухаєте. ${b.uk}`);
  }
  if (id === "write") return say(stats(spend, { happiness: 2, smarts: 1 }), "You write the month down. The page is ordinary. That is the point.", "Ви записуєте місяць. Сторінка звичайна. У цьому і сенс.");
  if (id === "hide") return say(stats(spend, { happiness: -1, health: 1 }), "You stay off the main streets. The month gets smaller.", "Ви не виходите на головні вулиці. Місяць стає меншим.");
  if (id === "square") {
    let s = streetRisk(spend);
    if (s.dead) return s;
    if (s.place === "Donetsk" && s.year >= 2014) {
      const r = roll(s);
      if (r.n < 0.2) {
        s = stats({ ...r.life, flagged: true }, { happiness: -8, health: -6 });
        return say(s, "The square turns. Someone writes down who was standing there. You leave before the end.", "Площа змінюється. Хтось записує, хто там стояв. Ви йдете до кінця.");
      }
    }
    return say(stats(s, { smarts: 1, happiness: -1 }), "You stand in the square and listen. Then you go home.", "Ви стоїте на площі і слухаєте. Потім ідете додому.");
  }
  if (id === "oddjob") {
    let s = streetRisk(spend);
    if (s.dead) return s;
    const r = roll(s);
    const gain = Math.round((1800 + Math.floor(r.n * 2800)) * localAverage(s.place, s.year) / 3500);
    return say(stats(r.life, { money: gain, health: -3, happiness: -1 }), `You carry and sweep until dark. You come home with ${moneyText(s, gain, "en")}.`, `Ви носите і метете до темряви. Додому приносите ${moneyText(s, gain, "uk")}.`);
  }
  if (id === "tutor") {
    if (spend.player.smarts < 52 && spend.job !== "student" && !spend.university) return say(spend, "Nobody will pay you to teach. Not yet.", "Вам ще не заплатять за те, щоб ви вчили.");
    const r = roll(spend);
    const gain = Math.round((1400 + Math.floor(r.n * 2200)) * localAverage(spend.place, spend.year) / 3500);
    return say(stats(r.life, { money: gain, happiness: -1 }), `You tutor for an evening. ${moneyText(spend, gain, "en")}.`, `Ви даєте урок увечері. ${moneyText(spend, gain, "uk")}.`);
  }
  if (id === "overtime") {
    if (spend.job === "student" && spend.sideJob && spend.sideJob !== "none") {
      return say(stats(spend, { money: Math.round(500 * localAverage(spend.place, spend.year) / 3500), health: -2, happiness: -1 }), "You take extra hours at the part-time job.", "Ви берете додаткові години на підробітку.");
    }
    if (spend.job === "none" || spend.job === "student" || FRONT.has(spend.job)) return say(spend, "There is no extra shift to pick up.", "Додаткової зміни немає.");
    return say(stats(spend, { money: Math.round(1100 * localAverage(spend.place, spend.year) / 3500), health: -2, happiness: -1 }), "You work the extra hours.", "Ви працюєте додаткові години.");
  }
  if (id === "leave") return enqueue(spend, leaveCard(spend));
  return spend;
}

export function jobsOpen(life: Life) {
  if (life.player.age < 13) return [];
  const abroad = life.place === "Russia" || life.place === "Poland" || life.place === "Germany" || life.place === "Czechia" || life.place === "England";
  const ua = !abroad && life.place !== "Donetsk";
  const early = life.place === "Donetsk" && life.year === 2014 && life.month <= 7;
  const open = JOBS.filter((j) => {
    if (j.id === "student") return false;
    if (j.needs === "occupation") return life.place === "Donetsk" && life.year >= 2015;
    if (j.needs === "occ-force") return life.place === "Donetsk" && (life.year > 2014 || life.month >= 5);
    if (j.needs === "ua-force") {
      if (life.player.age < 18) return false;
      if (j.id === "volunteer") return (ua && life.year <= 2022) || early;
      if (j.id === "tdf") return ua && (life.year === 2014 || life.year >= 2022);
      return ua;
    }
    return true;
  });
  if (life.player.age < 18) return open.filter((j) => PART_TIME.includes(j.id));
  return open;
}

type InterviewQ = { en: string; uk: string; options: { en: string; uk: string; good?: boolean }[] };

function interviewQuestions(_id: JobId): InterviewQ[] {
  return [
    { en: "They look at your shoes and ask why you came.", uk: "Вони дивляться на ваші черевики і питають, навіщо ви прийшли.", options: [
      { en: "The shoes walked here. I followed them.", uk: "Черевики самі прийшли. Я за ними." },
      { en: "A pigeon said you were hiring.", uk: "Голуб сказав, що ви берете людей." },
      { en: "I thought this was a bakery. I stayed anyway.", uk: "Я думав, це пекарня. Але лишився." },
    ] },
    { en: "They ask where you see yourself in five years.", uk: "Питають, де ви бачите себе через п'ять років.", options: [
      { en: "In a chair that does not wobble.", uk: "На стільці, який не хитається." },
      { en: "Holding a very small dog and this job.", uk: "З дуже маленьким собакою і цією роботою." },
      { en: "Not answering this question.", uk: "Не відповідаючи на це питання." },
    ] },
    { en: "They ask what you would do if the till was short one coin.", uk: "Питають, що ви зробите, якщо в касі бракує однієї монети.", options: [
      { en: "Look under the desk. Coins enjoy it there.", uk: "Подивитись під столом. Монети люблять там жити." },
      { en: "Blame the cat. There is no cat.", uk: "Звинуватити кота. Кота немає." },
      { en: "Pay it back in compliments.", uk: "Віддати компліментами." },
    ] },
  ];
}

function interviewCard(id: JobId, step: number, score: number, part: boolean): Card {
  const q = interviewQuestions(id)[step];
  return card(
    `iv-${step}-${id}-${score}-${part ? "p" : "f"}`,
    bi(`Interview, ${step + 1} of 3`, `Співбесіда, ${step + 1} з 3`),
    bi(q.en, q.uk),
    q.options.map((o, i) => ch(o.good ? "good" : `bad${i}`, o.en, o.uk)),
  );
}

function resolveInterview(life: Life, id: string, choice: string): Life {
  const [, stepRaw, job, scoreRaw, kind] = id.split("-");
  const step = Number(stepRaw);
  const score = Number(scoreRaw);
  const part = kind === "p";
  void choice;
  if (step < 2) return showNext({ ...life, pending: interviewCard(job as JobId, step + 1, score, part) });
  const r = roll(life);
  if (r.n < 0.75) return grantJob(r.life, job as JobId, part);
  return say(r.life,
    "They thank you. They hire someone else. About one try in four ends this way, whatever you answered.",
    "Дякують. Беруть когось іншого. Приблизно одна спроба з чотирьох закінчується так, хоч би що ви відповіли.");
}

function grantJob(life: Life, id: JobId, part: boolean): Life {
  const job = JOBS.find((j) => j.id === id);
  if (!job) return life;
  if (part) {
    const monthly = monthlyPay(life, id, life.job === "student" ? 0.45 : 0.35);
    const keep = life.job === "student" ? "student" : life.player.age < 18 ? "school" : life.job;
    const s = makeCrew({ ...life, job: keep === "none" ? id : keep, sideJob: keep === "none" ? "none" : id });
    return say(s,
      `They hire you. ${job.en}, part-time, about ${moneyText(life, monthly, "en")} a month. ${s.crew?.boss} is the boss. Two other people work the same hours.`,
      `Вас беруть. ${jobName(id, "uk", life.player.gender)}, підробіток, близько ${moneyText(life, monthly, "uk")} на місяць. Начальник: ${s.crew?.boss}. Ще двоє на тих самих годинах.`);
  }
  let s: Life = makeCrew({ ...life, job: id, sideJob: "none", jobYears: 0, jobMonths: 0 });
  const yearly = salaryOf(s);
  s = say(s,
    `They hire you. ${job.en}. ${moneyText(s, Math.round(yearly / 12), "en")} a month, ${moneyText(s, yearly, "en")} a year.`,
    `Вас беруть. ${jobName(id, "uk", s.player.gender)}. ${moneyText(s, Math.round(yearly / 12), "uk")} на місяць, ${moneyText(s, yearly, "uk")} на рік.`);
  if (id === "admin" || id === "occforce") s = say({ ...s, collaborator: true }, "You know what the job is. So will other people.", "Ви знаєте, що це за робота. Інші теж знатимуть.");
  return s;
}

export function applyJob(life: Life, id: JobId): Life {
  if (life.dead || life.pending) return life;
  if (life.job === "student" ? life.sideJob === id : id === life.job) return life;
  const job = JOBS.find((j) => j.id === id);
  if (!job) return life;
  if (id === "student") return say(life, "University is under Study. Pick a subject there.", "Університет у розділі Навчання. Оберіть спеціальність там.");
  if (job.major && !(life.university && life.major === job.major)) return say(life, `That job wants a degree in ${majorName(job.major, "en")}.`, `Ця робота хоче диплом: ${majorName(job.major, "uk")}.`);
  if (life.player.age < 13) return say(life, "You are in school. Nobody will pay you yet. At 13 you can take a part-time job after class.", "Ви в школі. Вам ще не заплатять. З 13 можна взяти підробіток після уроків.");
  if (life.player.age < 18) {
    if (!PART_TIME.includes(id)) return say(life, "Full-time work starts at 18. Until then it is school, and one part-time job if someone will have you.", "Повна ставка — з 18. Доти школа, і один підробіток, якщо вас візьмуть.");
    return showNext({ ...life, pending: interviewCard(id, 0, 0, true) });
  }
  if ((job.edu || job.needs === "uni") && life.uniCounts === false) return say(life, "That diploma is in the folder, and it does not count here.", "Той диплом у теці, і тут його не зараховують.");
  if (life.player.age >= 18 && !holding(life, "passport")) return say(life, "They want the passport from the folder, not a promise of one.", "Їм потрібен паспорт із теки, не обіцянка.");
  if ((job.needs === "ua-force" || job.needs === "occ-force") && life.player.gender === "man" && !holding(life, "military")) return say(life, "They want the military booklet. It is not in the folder.", "Їм потрібен військовий квиток. У теці його немає.");
  if ((job.needs === "ua-force" || job.needs === "occ-force") && life.player.age < 18) return say(life, "The unit will not take a child.", "Підрозділ не візьме дитину.");
  if (job.needs === "occupation" && (life.place !== "Donetsk" || life.year < 2015)) return say(life, "That office does not exist for you here.", "Цієї контори для вас тут немає.");
  let need = job.smarts;
  if (life.university && life.major === "computer" && id === "programmer") need = 58;
  if (life.university && life.major === "teaching" && id === "teacher") need = 38;
  if (life.university && life.major === "economics" && (id === "accountant" || id === "economist" || id === "banker")) need = 48;
  if (life.university && (life.major === "history" || life.major === "languages") && id === "journalist") need = 34;
  if (life.university && life.major === "medicine" && (id === "nurse" || id === "pharmacist" || id === "dentist")) need = 30;
  if ((job.edu || job.needs === "uni") && !life.university) return say(life, `${jobName(id, life.lang, life.player.gender)} wants the degree. You don't have it.`, `${jobName(id, life.lang, life.player.gender)} хоче диплом. У вас його немає.`);
  if (life.player.smarts < need) return say(life, `${jobName(id, "en", life.player.gender)} turns you down before the interview. They want more schooling than you have.`, `${jobName(id, "uk", life.player.gender)} відмовляє ще до співбесіди. Їм треба більше навчання, ніж у вас є.`);
  if ((id === "driver" || id === "mildriver" || id === "taxi") && !life.license) return say(life, "They want a driving licence. Get one from Home, then come back.", "Їм потрібне посвідчення водія. Отримайте його в розділі Дім, тоді повертайтесь.");
  if (job.needs === "car" && !life.car) return say(life, "They want a driver who already has a car.", "Їм потрібен водій, у якого вже є машина.");
  if ((id === "mine" || id === "construction" || id === "electrician" || id === "welder") && life.player.health < 40) return say(life, "They look at you and say you would not last a shift.", "Вони дивляться і кажуть, що ви не витримаєте зміну.");
  if (life.job === "student") {
    if (!PART_TIME.includes(id)) return say(life, "That is full-time. Leave the course first, from Study. While you study you can take a part-time job.", "Це повна ставка. Спершу залиште навчання, у розділі Навчання. Поки вчитесь, можна взяти підробіток.");
    return showNext({ ...life, pending: interviewCard(id, 0, 0, true) });
  }
  return showNext({ ...life, pending: interviewCard(id, 0, 0, false) });
}

export function quitJob(life: Life): Life {
  if (life.job === "none" || life.dead || life.pending) return life;
  if (life.job === "student") return dropStudies(life);
  return say({ ...life, job: "none", sideJob: "none", jobYears: 0, jobMonths: 0, crew: null }, "You quit.", "Ви звільняєтесь.");
}

export function quitSide(life: Life): Life {
  if (!life.sideJob || life.sideJob === "none" || life.dead) return life;
  const name = jobName(life.sideJob, "en", life.player.gender);
  const nameUk = jobName(life.sideJob, "uk", life.player.gender);
  return say({ ...life, sideJob: "none" }, `You leave the part-time work (${name}).`, `Ви залишаєте підробіток (${nameUk}).`);
}

export function playMatch(life: Life): Life {
  if (life.dead || life.pending) return life;
  if (life.player.age < 6) return say(life, "You are too young for a match.", "Ви замалі для гри.");
  const sport = life.clubs.map((id) => CLUBS.find((c) => c.id === id)).find((c) => c?.sport);
  if (!sport) return say(life, "You are not in a sport. Join one, then play.", "Ви не в спортивній секції. Спершу запишіться, тоді грайте.");
  let s = life;
  if (s.place === "Donetsk" && (s.year > 2014 || s.month >= 5)) {
    const shut = roll(s);
    s = shut.life;
    if (shut.n < 0.14) return say(stats(s, { happiness: -2 }), `The ${sport.en.toLowerCase()} hall is shut. Shelling, or no power, or nobody has the key.`, `Зал для ${sport.uk === "Футбол" ? "футболу" : "гри"} зачинений. Обстріл, або немає світла, або ні в кого немає ключа.`);
  }
  const r = roll(s);
  s = r.life;
  if (r.n < 0.1) return say(stats(s, { health: -8, happiness: -2 }), `You are hurt at ${sport.en.toLowerCase()}. You sit out the rest.`, `Вас травмовано: ${sport.uk.toLowerCase()}. Решту ви сидите.`);
  const won = r.n < 0.48;
  const draw = !won && r.n < 0.62;
  s = playLeague(stats(s, won ? { happiness: 5, health: 2, looks: 1 } : { happiness: 2, health: 1 }), won, draw);
  const L = s.league;
  const table = L ? ` Form ${L.form}%. ${L.pts} points from ${L.played} played.` : "";
  const tableUk = L ? ` Форма ${L.form}%. Очок ${L.pts} з ${L.played} ігор.` : "";
  if (won) return say(s, `You play ${sport.en.toLowerCase()}. Your side wins.${table}`, `Ви граєте: ${sport.uk.toLowerCase()}. Ваші виграють.${tableUk}`);
  if (draw) return say(s, `You play ${sport.en.toLowerCase()}. It is a draw.${table}`, `Ви граєте: ${sport.uk.toLowerCase()}. Нічия.${tableUk}`);
  return say(s, `You play ${sport.en.toLowerCase()}. You lose. You still played.${table}`, `Ви граєте: ${sport.uk.toLowerCase()}. Ви програєте. Але ви грали.${tableUk}`);
}

export function joinClub(life: Life, id: ClubId): Life {
  if (life.dead || life.pending) return life;
  if (life.clubs.includes(id)) return life;
  if (life.clubs.length >= 2) return say(life, "Two clubs is the limit. Leave one first.", "Дві секції — межа. Спершу вийдіть з однієї.");
  const c = CLUBS.find((x) => x.id === id);
  if (!c) return life;
  if (life.player.age < 6) return say(life, "You are too young for a club.", "Ви замалі для секції.");
  const due = clubDue(life, c.dues);
  if (life.player.money < due) return say(life, `${c.en} wants ${moneyText(life, due, "en")} before they write your name.`, `${c.uk} хоче ${moneyText(life, due, "uk")}, перш ніж запише прізвище.`);
  const paid = due
    ? `Dues ${moneyText(life, due, "en")}, and again each year.`
    : "Your parents pay the dues.";
  const paidUk = due
    ? `Внесок ${moneyText(life, due, "uk")}, і знову щороку.`
    : "Внесок платять батьки.";
  let next: Life = stats({ ...life, clubs: [...life.clubs, id] }, { money: -due, happiness: 2 });
  if (c.sport) next = { ...next, league: next.league ?? { club: c.en, form: 55, pts: 0, played: 0, won: 0, draw: 0, season: next.year } };
  return say(next, `You join ${c.en}. ${paid} ${c.sport ? "You are in the league. Train, then play." : ""}`, `Ви записуєтесь: ${c.uk}. ${paidUk} ${c.sport ? "Ви в лізі. Тренуйтесь, тоді грайте." : ""}`);
}

export function quitClub(life: Life, id: ClubId): Life {
  const c = CLUBS.find((x) => x.id === id);
  if (!c || !life.clubs.includes(id)) return life;
  const left = life.clubs.filter((x) => x !== id);
  const still = left.some((cid) => CLUBS.find((club) => club.id === cid)?.sport);
  return say({ ...life, clubs: left, league: still ? life.league : null }, `You leave ${c.en}.`, `Ви виходите з ${c.uk === "Футбол" ? "футболу" : "секції"}.`);
}

function wed(life: Life, id: string, share = 2.2): Life {
  const p = life.people.find((x) => x.id === id && x.alive && x.relation === "engaged");
  if (!p) return say(life, "There is no engagement to turn into a wedding.", "Немає заручин, з яких робити весілля.");
  if (p.love < 36) {
    return say(patchPerson(life, id, (q) => ({ ...q, relation: "dating", love: clamp(q.love - 8) })), `${p.first} calls it off at the door. You are not engaged anymore.`, `${p.first} скасовує це біля дверей. Ви більше не заручені.`);
  }
  const cost = price(life, share);
  if (life.player.money < cost) return say(life, `The wedding needs ${moneyText(life, cost, "en")}. You don't have it. You stay engaged.`, `На весілля треба ${moneyText(life, cost, "uk")}. У вас цього немає. Ви лишаєтесь зарученими.`);
  let s = patchPerson(stats(life, { money: -cost, happiness: share > 3 ? 16 : 12 }), id, (q) => ({ ...q, relation: "spouse", love: clamp(q.love + 10), together: true, seenAt: life.year * 12 + life.month }));
  s = ribbon(s, `Married ${p.first} in ${s.month}/${s.year}.`, `Шлюб із ${p.first}, ${s.month}/${s.year}.`);
  const yours = lastNameFor(p.gender, s.player.last);
  const theirs = lastNameFor(s.player.gender, p.last);
  s = enqueue(s, card(`wed-name-${id}-${s.year}`, bi("The surname", "Прізвище"), bi(
    `You and ${p.first} are married. The names do not change until you say so. You can become ${theirs}. ${p.first} can become ${yours}. Or you each keep the name you had.`,
    `Ви і ${p.first} у шлюбі. Прізвища не змінюються, поки ви не скажете. Ви можете стати ${theirs}. ${p.first} може стати ${yours}. Або кожен лишає своє.`,
  ), [
    ch("theirs", `Take ${p.first}'s surname: ${theirs}`, `Взяти прізвище ${p.first}: ${theirs}`),
    ch("yours", `${p.first} takes yours: ${yours}`, `${p.first} бере ваше: ${yours}`),
    ch("keep", "Keep both names", "Лишити обидва прізвища"),
  ], undefined, id));
  return say(s, share > 3
    ? `You marry ${p.first} with guests. It costs ${moneyText(life, cost, "en")}. The surname is the next choice.`
    : `You marry ${p.first}. It is a small wedding, ${moneyText(life, cost, "en")}. The surname is the next choice.`,
  share > 3
    ? `Ви берете шлюб із ${p.first}, з гостями. Це коштує ${moneyText(life, cost, "uk")}. Прізвище — наступний вибір.`
    : `Ви берете шлюб із ${p.first}. Весілля маленьке, ${moneyText(life, cost, "uk")}. Прізвище — наступний вибір.`);
}

export function interact(life: Life, id: string, action: string): Life {
  if (life.dead || life.pending) return life;
  const p = life.people.find((x) => x.id === id);
  if (!p || !p.alive) return life;
  if (p.taken && action !== "search") return say(life, `${p.first} is not here.`, `${p.first} тут немає.`);
  const here = life.city || life.place;
  const there = p.city || p.place || here;
  const far = new Set(["time", "night", "close", "gift", "walk", "playkid", "studywith", "flirt", "comfort", "insult", "move", "teach"]);
  if (far.has(action) && there !== here) {
    return say(life,
      `${p.first} is still in ${cityLabel(there, "en")}. You are in ${cityLabel(here, "en")}. You cannot spend time together from here. You can call.`,
      `${p.first} досі в місті ${cityLabel(there, "uk")}. Ви в місті ${cityLabel(here, "uk")}. Провести час разом звідси не вийде. Можна зателефонувати.`);
  }
  const grudge = p.grudge ?? [];
  if ((grudge.includes("left") || grudge.includes("papers") || grudge.includes("protest")) && there !== here && ["call", "time", "night", "close"].includes(action)) {
    return say(life, `${p.first} does not answer. They remember the passport, the protest, or that you left without them.`, `${p.first} не відповідає. Вони пам'ятають паспорт, протест або те, що ви поїхали без них.`);
  }
  if (action === "time") {
    let s = patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love + (q.relation === "child" ? 4 : 6)), closeness: clamp(q.closeness + 6), seenAt: life.year * 12 + life.month }));
    s = stats(s, { happiness: 3 });
    return sayPick(s, [
      bi(`You spend the afternoon with ${p.first}. Nothing large happens. That is why it helps.`, `Ви проводите день із ${p.first}. Нічого великого не стається. Тому це і допомагає.`),
      bi(`You and ${p.first} sit until the light goes. You leave closer than you arrived.`, `Ви з ${p.first} сидите, поки не згасне світло. Ідете ближчими, ніж прийшли.`),
      bi(`${p.first} talks. You listen. The month is a little less sharp.`, `${p.first} говорить. Ви слухаєте. Місяць трохи менш гострий.`),
    ]);
  }
  if (action === "gift") {
    const cost = price(life, 0.55);
    if (life.player.money < cost) return say(life, `A gift worth giving is about ${moneyText(life, cost)}. You don't have it.`, `Подарунок, який варто давати, коштує близько ${moneyText(life, cost)}. У вас їх немає.`);
    return say(stats(patchPerson(stats(life, { money: -cost }), id, (q) => ({ ...q, love: clamp(q.love + 12) })), {}), `You give ${p.first} a gift. It lands.`, `Ви даєте ${p.first} подарунок. Він доходить.`);
  }
  if (action === "ask") {
    if (life.player.age < 16) return say(life, "You are too young to ask that.", "Ви замолоді, щоб це просити.");
    if (!interested(life, p.gender)) return say(life, "That is not who you are looking for.", "Це не той, кого ви шукаєте.");
    const promised = spouse(life) ?? engagedTo(life);
    if (promised) return say(life, promised.relation === "spouse" ? "You are married." : `You are engaged to ${promised.first}.`, promised.relation === "spouse" ? "Ви в шлюбі." : `Ви заручені з ${promised.first}.`);
    if (p.relation === "child" || p.relation === "spouse" || p.relation === "engaged") return life;
    const r = roll(life);
    const chance = p.love / 160 + life.player.looks / 320 - (life.collaborator ? 0.12 : 0);
    if (r.n < Math.max(0.12, chance)) {
      let s = patchPerson(r.life, id, (q) => ({ ...q, relation: "dating", love: Math.max(q.love, 44) }));
      const prev = dating(s);
      if (prev && prev.id !== id) s = patchPerson(s, prev.id, (q) => ({ ...q, relation: "ex" }));
      return say(s, `${p.first} says yes.`, `${p.first} каже так.`);
    }
    return say(patchPerson(r.life, id, (q) => ({ ...q, love: clamp(q.love - 8) })), `${p.first} says no.`, `${p.first} каже ні.`);
  }
  if (action === "propose") {
    if (p.relation !== "dating") return life;
    if (spouse(life) || engagedTo(life)) return say(life, "You already have a promise.", "У вас уже є обіцянка.");
    if (p.love < 68 || p.closeness < 40) return say(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 6) })), `${p.first} says it is too soon.`, `${p.first} каже, що рано.`);
    const r = roll(life);
    const chance = p.love / 150 + life.player.looks / 500 + (life.home === "owned" ? 0.04 : 0) - (life.collaborator ? 0.2 : 0);
    if (r.n < chance) {
      let s = patchPerson(r.life, id, (q) => ({ ...q, relation: "engaged", love: clamp(q.love + 10), together: q.together }));
      s = stats(s, { happiness: 8 });
      s = ribbon(s, `Engaged to ${p.first} in ${s.year}.`, `Заручини з ${p.first} у ${s.year}.`);
      return say(s, `${p.first} says yes. You are engaged. You are not married yet. A wedding is another choice, and it costs ${moneyText(s, price(s, 2.2), "en")}.`, `${p.first} каже так. Ви заручені. Ви ще не в шлюбі. Весілля — це інший вибір, і воно коштує ${moneyText(s, price(s, 2.2), "uk")}.`);
    }
    return say(patchPerson(r.life, id, (q) => ({ ...q, love: clamp(q.love - 10) })), `${p.first} says not yet.`, `${p.first} каже: ще ні.`);
  }
  if (action === "marry") {
    if (p.relation !== "engaged") return wed(life, id);
    const small = price(life, 2.2);
    const guests = price(life, 5.5);
    return enqueue(life, card("wedding", bi("The wedding", "Весілля"), bi(
      `You stay engaged until you pay. A small wedding is ${moneyText(life, small)}. With guests it is ${moneyText(life, guests)}. You have ${moneyText(life, life.player.money)}.`,
      `Ви заручені, поки не заплатите. Маленьке весілля — ${moneyText(life, small)}. З гостями — ${moneyText(life, guests)}. У вас ${moneyText(life, life.player.money)}.`,
    ), [
      ch("small", `Small · ${moneyText(life, small)}`, `Маленьке · ${moneyText(life, small)}`),
      ch("guests", `With guests · ${moneyText(life, guests)}`, `З гостями · ${moneyText(life, guests)}`),
      ch("back", "Not now", "Не зараз"),
    ], undefined, id));
  }
  if (action === "baby") {
    if (p.relation !== "spouse" && p.relation !== "engaged" && p.relation !== "dating") return life;
    if (life.player.age < 16 || p.age < 16) return say(life, "Not until 16. That is the line.", "Не раніше 16. Це межа.");
    const sp = spouse(life);
    if (sp && sp.id !== id) return say(life, "You are married.", "Ви в шлюбі.");
    if (p.relation === "dating" && p.love < 36) return say(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 4) })), `${p.first} says not while things are this thin.`, `${p.first} каже: не тоді, коли все таке тонке.`);
    if (livingChildren(life).length >= 4) return say(life, "Four children is as many as you can keep through this.", "Четверо дітей — це вже межа того, що ви можете провести крізь це.");
    if (coveredFor(life, p)) {
      const r = roll(life);
      if (r.n > 0.08) return say(r.life, "Birth control holds. There is no pregnancy.", "Контрацепція тримається. Вагітності немає.");
    }
    return tryChild(life, id);
  }
  if (action === "sex") {
    if (p.relation !== "dating" && p.relation !== "engaged" && p.relation !== "spouse") return life;
    if (life.player.age < 16 || p.age < 16) return say(life, "Not until 16.", "Не раніше 16.");
    let s = stats(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love + 5), closeness: clamp(q.closeness + 4) })), { happiness: 3 });
    const bothMen = s.player.gender === "man" && p.gender === "man";
    const young = s.player.age >= 48 || p.age >= 48;
    if (bothMen || young || s.pregnant) return sayPick(s, [
      bi(`You and ${p.first} stay. Nothing comes of it but the hour.`, `Ви з ${p.first} лишаєтесь. З цього нічого, крім години.`),
      bi("The door stays shut. That is the whole event.", "Двері лишаються зачиненими. У цьому і вся подія."),
    ]);
    const covered = coveredFor(s, p);
    const r = roll(s);
    const chance = covered ? 0.06 : 0.22;
    if (r.n < chance) return conceive(r.life, p, "born", true);
    return sayPick(r.life, [
      bi(covered ? `You and ${p.first} are careful. It holds this time.` : `You and ${p.first} are not careful. This time, nothing starts.`, covered ? `Ви з ${p.first} обережні. Цього разу тримається.` : `Ви з ${p.first} не обережні. Цього разу нічого не починається.`),
      bi("Afterwards the room is the same room. You are not.", "Потім кімната та сама. Ви — ні."),
    ]);
  }
  if (action === "askbc") {
    const you = life.player.gender === "woman";
    const them = p.gender === "woman";
    if (!you && !them) return say(life, "Neither of you can start that.", "Ніхто з вас цього не почне.");
    if (you && !them) {
      const cost = price(life, 0.18);
      if (life.player.money < cost) return say(life, `It costs ${moneyText(life, cost)}. You don't have it.`, `Це коштує ${moneyText(life, cost)}. У вас цього немає.`);
      return say(stats({ ...life, pill: true }, { money: -cost }), "You go on birth control yourself.", "Ви самі починаєте контрацепцію.");
    }
    if (p.love < 48) return say(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 4) })), `${p.first} says no. It is too soon to ask.`, `${p.first} каже ні. Питати ще рано.`);
    const r = roll(life);
    if (r.n < 0.62) return say({ ...r.life, partnerPill: p.id }, `${p.first} agrees. She starts. It is not perfect. A pregnancy can still happen.`, `${p.first} погоджується. Вона починає. Це не ідеально. Вагітність усе ще можлива.`);
    return say(patchPerson(r.life, id, (q) => ({ ...q, love: clamp(q.love - 3) })), `${p.first} says she will not.`, `${p.first} каже, що не буде.`);
  }
  if (action === "adoptme") {
    if (p.relation !== "stepparent") return life;
    if (p.love < 85 || p.closeness < 85) {
      return say(life, `${p.first} will not adopt you. The relationship has to be full. Love and closeness both have to be there. Even then, it only works half the time.`, `${p.first} вас не усиновить. Стосунки мають бути повними. І любов, і близькість. Навіть тоді це спрацьовує лише в половині випадків.`);
    }
    const r = roll(life);
    if (r.n < 0.5) {
      const last = lastNameFor(life.player.gender, p.last);
      const s = patchPerson({ ...r.life, player: { ...r.life.player, last } }, id, (q) => ({ ...q, relation: "parent", love: clamp(q.love + 6) }));
      return say(s, `${p.first} adopts you. You take the surname ${last}. They are your ${p.gender === "woman" ? "mother" : "father"} now, not a stepparent.`, `${p.first} усиновлює вас. Ви берете прізвище ${last}. Тепер це ${p.gender === "woman" ? "мати" : "батько"}, не вітчим і не мачуха.`);
    }
    return say(patchPerson(r.life, id, (q) => ({ ...q, love: clamp(q.love - 4) })), `${p.first} says no. You were close enough to ask. That was not enough.`, `${p.first} каже ні. Ви були досить близькі, щоб спитати. Цього не вистачило.`);
  }
  if (action === "argue") {
    let s = patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 14), closeness: clamp(q.closeness - 6) }));
    s = stats(s, { happiness: -7 });
    if ((p.relation === "spouse" || p.relation === "engaged" || p.relation === "dating") && p.love < 32) {
      s = patchPerson(s, id, (q) => ({ ...q, relation: "ex" }));
      return say(s, `${p.first} leaves.`, `${p.first} іде.`);
    }
    return say(s, `You argue with ${p.first}. Nothing is fixed.`, `Ви сваритесь із ${p.first}. Нічого не полагоджено.`);
  }
  if (action === "split") {
    if (p.relation === "friend") return say(stats(patchPerson(life, id, (q) => ({ ...q, relation: "ex", love: 8, closeness: 0 })), { happiness: -4 }), `You stop seeing ${p.first}.`, `Ви перестаєте бачитися з ${p.first}.`);
    return say(stats(patchPerson(life, id, (q) => ({ ...q, relation: "ex", love: 10 })), { happiness: -10 }), p.relation === "spouse" ? `You and ${p.first} separate.` : p.relation === "engaged" ? `You call off the engagement with ${p.first}.` : `You and ${p.first} stop.`, p.relation === "spouse" ? `Ви і ${p.first} розходитесь.` : p.relation === "engaged" ? `Ви розриваєте заручини з ${p.first}.` : `Ви і ${p.first} припиняєте це.`);
  }
  if (action === "search") {
    if (!p.taken) return life;
    if (!canSearchFrom(life.place)) return say(life, "From here you cannot open a case. You would need to be on the Ukrainian side, or in a country that will take the papers.", "Звідси справу не відкрити. Треба бути на підконтрольній Україні території або в країні, яка візьме папери.");
    if (life.player.money < 15000) return say(life, "A lawyer wants 15,000 before she opens the file.", "Адвокатка хоче 15 000, перш ніж відкриє справу.");
    let s = stats(life, { money: -15000 });
    const r = roll(s);
    s = r.life;
    if (r.n < 0.2) {
      s = patchPerson(s, id, (q) => ({ ...q, taken: false }));
      s = stats(s, { happiness: 22 });
      s = ribbon(s, `${p.first} came back in ${s.year}.`, `${p.first} повертається в ${s.year}.`);
      return say(s, `${p.first} comes back. ${cap(subj(p.gender, "en"))} is ${p.age}. You do not ask every question the first night.`, `${p.first} повертається. ${cap(subj(p.gender, "uk"))} має ${p.age} років. Першої ночі ви не ставите всіх питань.`);
    }
    return say(s, `The money is spent. ${p.first} is not found.`, `Гроші витрачено. ${p.first} не знаходять.`);
  }
  if (action === "night") {
    if (p.relation !== "dating" && p.relation !== "engaged" && p.relation !== "spouse") return life;
    const cafe = price(life, 0.35);
    const walk = price(life, 0.05);
    return enqueue(life, card(`dateout-${id}`, bi(p.first, p.first), bi(
      `Dating is a place and a cost. A cafe is ${moneyText(life, cafe)}. A walk is ${moneyText(life, walk)}. Home is free. You have ${moneyText(life, life.player.money)}.`,
      `Побачення — це місце і ціна. Кафе ${moneyText(life, cafe)}. Прогулянка ${moneyText(life, walk)}. Дім безкоштовно. У вас ${moneyText(life, life.player.money)}.`,
    ), [
      ch("cafe", `Cafe · ${moneyText(life, cafe)}`, `Кафе · ${moneyText(life, cafe)}`),
      ch("walk", `A walk · ${moneyText(life, walk)}`, `Прогулянка · ${moneyText(life, walk)}`),
      ch("home", "Stay in · free", "Вдома · безкоштовно"),
      ch("back", "Not now", "Не зараз"),
    ], undefined, id));
  }
  if (action === "close") {
    if (p.relation !== "dating" && p.relation !== "engaged" && p.relation !== "spouse") return life;
    return say(stats(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love + 6), closeness: clamp(q.closeness + 6) })), { happiness: 4 }), `You stay in with ${p.first}. Nobody knocks. That is the whole gift.`, `Ви лишаєтесь вдома з ${p.first}. Ніхто не стукає. У цьому і весь подарунок.`);
  }
  if (action === "compliment") {
    if (p.relation === "child") return life;
    const bump = life.player.looks > 40 ? 5 : 2;
    return say(stats(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love + bump) })), { happiness: 1 }),
      bump > 3 ? `${p.first} takes the compliment. It lands.` : `${p.first} nods. It was polite, and thin.`,
      bump > 3 ? `${p.first} приймає комплімент. Він доходить.` : `${p.first} киває. Ввічливо, і тонко.`);
  }
  if (action === "apologise") {
    return say(stats(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love + 10), closeness: clamp(q.closeness + 4) })), { happiness: 2 }), `You apologise to ${p.first}. It does not erase the month. It stops it getting worse.`, `Ви просите пробачення в ${p.first}. Це не стирає місяць. Це не дає йому стати гіршим.`);
  }
  if (action === "move") {
    if (p.relation !== "dating" && p.relation !== "engaged") return life;
    if (p.love < 58) return say(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 4) })), `${p.first} says the flat is too small, and the year is too sharp.`, `${p.first} каже, що квартира замала, а рік занадто гострий.`);
    return say(stats(patchPerson(life, id, (q) => ({ ...q, together: true, love: clamp(q.love + 8), closeness: clamp(q.closeness + 8) })), { happiness: 5 }), `${p.first} moves in. One more cup. The same key.`, `${p.first} переїжджає. Ще одна чашка. Той самий ключ.`);
  }
  if (action === "teach") {
    if (p.relation !== "child" || p.age < 4) return say(life, `${p.first} is too small for a lesson.`, `${p.first} ще замалий для уроку.`);
    return say(stats(patchPerson(life, id, (q) => ({ ...q, smarts: clamp(q.smarts + 3), closeness: clamp(q.closeness + 4), love: clamp(q.love + 3) })), { happiness: -1 }), `You teach ${p.first} at the table. Letters, or sums, or the names of the streets that are still there.`, `Ви вчите ${p.first} за столом. Літери, або рахунок, або назви вулиць, які ще є.`);
  }
  if (action === "comfort") {
    return say(stats(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love + 6), closeness: clamp(q.closeness + 5), happiness: clamp((q.happiness ?? 50) + 6) })), { happiness: 2 }), `You sit with ${p.first} until the noise, or the mood, moves off.`, `Ви сидите з ${p.first}, поки шум, або настрій, не відходить.`);
  }
  if (action === "call") {
    const r = roll(life);
    if (warZone(r.life) && r.n < 0.22) return say(r.life, `You call ${p.first}. The line is dead, or nobody picks up.`, `Ви дзвоните ${p.first}. Лінія мертва, або ніхто не бере.`);
    return say(stats(patchPerson(r.life, id, (q) => ({ ...q, closeness: clamp(q.closeness + 3), love: clamp(q.love + 2) })), { happiness: 1 }), `You call ${p.first}. A short call. You know they are there.`, `Ви дзвоните ${p.first}. Коротка розмова. Ви знаєте, що вони є.`);
  }
  if (action === "walk") {
    let s = streetRisk(life);
    if (s.dead) return s;
    return sayPick(stats(patchPerson(s, id, (q) => ({ ...q, closeness: clamp(q.closeness + 5), love: clamp(q.love + 3) })), { happiness: 2, health: 1 }), [
      bi(`You walk with ${p.first}. You do not go far.`, `Ви гуляєте з ${p.first}. Далеко не йдете.`),
      bi(`A loop around the block with ${p.first}. You talk about nothing that matters, which matters.`, `Коло навколо кварталу з ${p.first}. Говорите ні про що важливе, і це важливо.`),
      bi(`${p.first} sets the pace. You match it. You both come back.`, `${p.first} задає темп. Ви підлаштовуєтесь. Обидва повертаєтесь.`),
    ]);
  }
  if (action === "flirt") {
    if (["child", "parent", "stepparent", "grandparent", "sibling", "relative"].includes(p.relation)) return say(life, "Not with family.", "Не з родиною.");
    if (!interested(life, p.gender)) return say(life, "That is not who you are looking for.", "Це не той, кого ви шукаєте.");
    if (p.relation === "spouse" || p.relation === "engaged" || p.relation === "dating") return say(stats(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love + 4) })), { happiness: 2 }), `${p.first} already knows. It still lands.`, `${p.first} і так знає. Усе одно доходить.`);
    const r = roll(life);
    if (r.n < 0.45 + p.love / 200) return say(stats(patchPerson(r.life, id, (q) => ({ ...q, love: clamp(q.love + 8) })), { happiness: 2 }), `${p.first} smiles at it. You are not dating. Not yet.`, `${p.first} посміхається. Ви ще не зустрічаєтесь. Поки ні.`);
    return say(patchPerson(r.life, id, (q) => ({ ...q, love: clamp(q.love - 6) })), `${p.first} lets it pass. The room gets smaller.`, `${p.first} пропускає це повз. Кімната стає меншою.`);
  }
  if (action === "lend") {
    const cost = Math.round(1800 * localAverage(life.place, life.year) / 3500);
    if (life.player.money < cost) return say(life, `You would need ${moneyText(life, cost, "en")} to lend. You don't have it.`, `Щоб позичити, треба ${moneyText(life, cost, "uk")}. У вас цього немає.`);
    return say(stats(patchPerson(stats(life, { money: -cost }), id, (q) => ({ ...q, love: clamp(q.love + 8), closeness: clamp(q.closeness + 3) })), {}), `You lend ${p.first} ${moneyText(life, cost, "en")}. They say they will return it. The month may not.`, `Ви позичаєте ${p.first} ${moneyText(life, cost, "uk")}. Кажуть, що повернуть. Місяць може не повернути.`);
  }
  if (action === "askmoney") {
    if (p.love < 40) return say(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 6) })), `${p.first} says no. Asking cost you something.`, `${p.first} каже ні. Прохання вам чогось коштувало.`);
    const gift = Math.round((900 + Math.floor(p.love * 20)) * localAverage(life.place, life.year) / 3500);
    return say(stats(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 4) })), { money: gift }), `${p.first} gives you ${moneyText(life, gift, "en")}. It is not a wage. It is a favour.`, `${p.first} дає вам ${moneyText(life, gift, "uk")}. Це не зарплата. Це послуга.`);
  }
  if (action === "talk") {
    return say(stats(patchPerson(life, id, (q) => ({ ...q, closeness: clamp(q.closeness + 7), love: clamp(q.love + 2) })), { happiness: warZone(life) ? -1 : 2 }), `You talk with ${p.first} about the month, and about what you would do if the road opened.`, `Ви говорите з ${p.first} про місяць і про те, що зробили б, якби дорога відкрилась.`);
  }
  if (action === "playkid") {
    if (p.age > 14 && life.player.age > 14) return say(life, "That game is over for both of you.", "Ця гра для вас обох уже закінчилась.");
    return say(stats(patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love + 5), closeness: clamp(q.closeness + 5), happiness: clamp((q.happiness ?? 50) + 4) })), { happiness: 4 }), `You play with ${p.first} until someone calls you in.`, `Ви граєтесь із ${p.first}, поки вас не кличуть.`);
  }
  if (action === "studywith") {
    if (p.age < 6 || p.age > 22) return say(life, `${p.first} has no homework you can share.`, `У ${p.first} немає завдання, яке можна розділити.`);
    return say(stats(patchPerson(life, id, (q) => ({ ...q, smarts: clamp(q.smarts + 2), closeness: clamp(q.closeness + 3) })), { smarts: 2 }), `You study with ${p.first} at the table.`, `Ви вчитесь із ${p.first} за столом.`);
  }
  if (action === "insult") {
    let s = patchPerson(life, id, (q) => ({ ...q, love: clamp(q.love - 18), closeness: clamp(q.closeness - 8) }));
    s = stats(s, { happiness: -4 });
    const next = s.people.find((q) => q.id === id);
    if (next && next.relation === "friend" && next.love < 20) {
      s = patchPerson(s, id, (q) => ({ ...q, relation: "ex" }));
      return say(s, `${p.first} does not take it. You are not friends after that.`, `${p.first} цього не приймає. Після цього ви не друзі.`);
    }
    return say(s, `You insult ${p.first}. It sits in the room after you stop.`, `Ви ображаєте ${p.first}. Це лишається в кімнаті, коли ви замовкаєте.`);
  }
  return life;
}

export function buy(life: Life, what: string): Life {
  if (life.dead || life.pending) return life;
  if (what === "car") {
    const cost = price(life, 9);
    if (life.car) return say(life, "You already have a car.", "Машина вже є.");
    if (life.player.money < cost) return say(life, `A used car is ${moneyText(life, cost)}. You don't have it.`, `Стара машина коштує ${moneyText(life, cost)}. У вас цього немає.`);
    return say(stats({ ...life, car: true }, { money: -cost, happiness: 3 }), "You buy a used car. It starts on the second try. It is not armour.", "Ви купуєте стару машину. Заводиться з другої спроби. Це не броня.");
  }
  if (what.startsWith("home:")) {
    const id = what.slice(5);
    const home = PROPERTIES.find((p) => p.id === id);
    if (!home) return life;
    if (life.home === "owned") return say(life, "You already own a place. Sell it first.", "Житло вже ваше. Спершу продайте.");
    const cost = propertyPrice(life, id);
    if (life.player.money < cost) return say(life, `${home.en} is ${moneyText(life, cost)}. You don't have it.`, `${home.uk} коштує ${moneyText(life, cost)}. У вас цього немає.`);
    return say(stats({ ...life, home: "owned", property: id }, { money: -cost, happiness: 8 }), `You buy the ${home.en.toLowerCase()} in ${hereName(life, "en")}. ${home.beds} ${home.beds === 1 ? "bedroom" : "bedrooms"}. The key is ordinary. You hold it too long.`, `Ви купуєте: ${home.uk}, ${hereName(life, "uk")}. Кімнат: ${home.beds}. Ключ звичайний. Ви тримаєте його задовго.`);
  }
  if (what === "flat") return buy(life, "home:khrush1");
  if (what === "room") {
    const cost = price(life, 1.1);
    if (life.home !== "none") return say(life, "You already have a place.", "Житло вже є.");
    if (life.player.money < cost) return say(life, `A room wants ${moneyText(life, cost)} before you get the key.`, `Кімната хоче ${moneyText(life, cost)}, перш ніж дадуть ключ.`);
    return say(stats({ ...life, home: "room", property: null }, { money: -cost, happiness: 6 }), "You rent a room. A bed, a window, a lock.", "Ви винаймаєте кімнату. Ліжко, вікно, замок.");
  }
  if (what === "sell-car") {
    if (!life.car) return life;
    const cost = price(life, 4);
    return say(stats({ ...life, car: false }, { money: cost }), `You sell the car for ${moneyText(life, cost)}.`, `Ви продаєте машину за ${moneyText(life, cost)}.`);
  }
  if (what === "sell-flat") {
    if (life.home !== "owned") return life;
    const base = life.property ? propertyPrice(life, life.property) : price(life, 70);
    const cost = Math.round(base * (life.place === "Donetsk" && life.year >= 2015 ? 0.52 : 0.78));
    const name = PROPERTIES.find((p) => p.id === life.property);
    return say(stats({ ...life, home: "room", property: null }, { money: cost, happiness: -5 }), `You sell the ${name ? name.en.toLowerCase() : "flat"} for ${moneyText(life, cost)} and go back to renting a room.`, `Ви продаєте ${name ? name.uk.toLowerCase() : "квартиру"} за ${moneyText(life, cost)} і знову винаймаєте кімнату.`);
  }
  return life;
}

export function tidyFamily(people: Person[]): Person[] {
  const next = people.map((p) => ({ ...p }));
  for (const gender of ["woman", "man"] as const) {
    const group = next.filter((p) => p.relation === "parent" && p.gender === gender).sort((a, b) => a.age - b.age);
    if (group.length <= 1) continue;
    const youngest = group[0].age;
    for (const extra of group.slice(1)) extra.relation = extra.age - youngest >= 16 ? "grandparent" : "stepparent";
  }
  for (const p of next) {
    if (p.age >= 18 && (p.job === "school" || p.job === "child")) {
      const pool = ["shop", "factory", "cleaner", "clerk", "construction", "cook", "market", "warehouse", "home"];
      p.job = pool[stableMod(`${p.id}work`, pool.length)];
    }
  }
  return next;
}

export function wakeLife(life: Life): Life {
  let s = ensureFolder(life);
  if (s.player.age >= 6 && s.player.age < 18) s = makeSchool(s);
  const working = s.job !== "none" && s.job !== "school" && s.job !== "child" && s.job !== "student";
  const side = !!s.sideJob && s.sideJob !== "none";
  if ((working || side) && !s.crew) s = makeCrew(s);
  if (!(s.years ?? []).some((y) => y.year === s.year)) s = noteYear(s);
  return s;
}

export function folderAct(life: Life, id: PaperId, mode: "hide" | "show" | "replace"): Life {
  if (life.dead || life.pending) return life;
  const r = paperToggle(ensureFolder(life), id, mode);
  return say(r.life, r.en, r.uk);
}

export function budgetAct(life: Life, id: string): Life {
  if (life.dead || life.pending) return life;
  if (id === "bills") { const r = payBills(life); return say(r.life, r.en, r.uk); }
  if (id === "sell") { const r = sellFurniture(life); return say(r.life, r.en, r.uk); }
  if (id === "loan") { const r = takeLoan(life); return say(r.life, r.en, r.uk); }
  if (id === "debt") { const r = payDebt(life, Math.max(1, life.debt ?? 0)); return say(r.life, r.en, r.uk); }
  if (id === "parcel") { const r = parcel(life); return say(r.life, r.en, r.uk); }
  return life;
}

export function jobShift(life: Life, kind: "late" | "meet" | "raise"): Life {
  if (life.dead || life.pending) return life;
  const working = life.job !== "none" && life.job !== "school" && life.job !== "student" && life.job !== "child";
  const side = !!life.sideJob && life.sideJob !== "none";
  if (!life.crew || (!working && !side)) {
    return say(life, "You do not have a workplace. A wage line is not a boss.", "У вас немає робочого місця. Рядок зарплати — це не начальник.");
  }
  const boss = life.crew.boss;
  const fired = (): Life => working
    ? { ...life, job: "none", sideJob: "none", crew: null, jobMonths: 0, jobYears: 0 }
    : { ...life, sideJob: "none", crew: null };
  if (kind === "late") {
    const r = roll(life);
    if (r.n < 0.28) return say({ ...fired(), seed: r.life.seed }, `${boss} fires you for being late.`, `${boss} звільняє вас за запізнення.`);
    return say(stats(r.life, { happiness: -2 }), "You are late. They notice. You are not fired.", "Ви запізнюєтесь. Це помічають. Вас не звільняють.");
  }
  if (kind === "meet") {
    if (!(life.place === "Donetsk" && life.year >= 2015)) return say(life, "There is no political meeting on this shift.", "На цій зміні немає політичних зборів.");
    const r = roll(life);
    if (r.n < 0.4) return say({ ...fired(), seed: r.life.seed, flagged: true }, `You refuse the meeting. ${boss} fires you.`, `Ви відмовляєтесь від зборів. ${boss} вас звільняє.`);
    return say(rememberProtest(r.life), "You refuse the meeting. You still have the job. People remember.", "Ви відмовляєтесь від зборів. Робота лишається. Люди пам'ятають.");
  }
  if ((life.crew.rank ?? 0) >= 4) return say(life, "There is no rank above this.", "Вище розряду немає.");
  if ((life.crew.asked ?? 0) === life.year) return say(life, "You already asked this year. A raise is once a year, and it is usually a no.", "Ви вже просили цього року. Підвищення — раз на рік, і зазвичай це ні.");
  const r = roll(life);
  const asked = { ...life.crew, asked: life.year };
  const chance = Math.max(0.06, 0.18 - (life.crew.rank ?? 0) * 0.035);
  if (r.n < chance) {
    const crew = { ...asked, rank: life.crew.rank + 1 };
    return say({ ...r.life, crew }, `${boss} raises you to rank ${crew.rank + 1}. The wage moves. You cannot ask again until next year.`, `${boss} підвищує вас до розряду ${crew.rank + 1}. Зарплата рухається. До наступного року просити не можна.`);
  }
  return say({ ...r.life, crew: asked }, `${boss} says no. Most people who ask hear this. Next year, not sooner.`, `${boss} каже ні. Більшість, хто просить, чує це. Наступного року, не раніше.`);
}

export function heirs(life: Life) {
  return life.people.filter((p) => (p.relation === "child" || p.relation === "sibling") && p.alive && !p.taken);
}

export function playAs(life: Life, id: string): Life {
  const child = heirs(life).find((p) => p.id === id);
  if (!child) return life;
  if (!life.dead && child.age < 1) {
    return say(life, `${child.first} is a baby. You can live as them after a first birthday, or if you die.`, `${child.first} — немовля. Жити як ${child.gender === "woman" ? "вона" : "він"} можна після першого дня народження або якщо ви помрете.`);
  }
  const old = life.player;
  const born = life.year - Math.max(0, child.age);
  const parent: Person = {
    id: `was-${(life.seed ^ child.age).toString(16)}`,
    first: old.first, last: old.last, gender: old.gender, age: old.age,
    looks: old.looks, smarts: old.smarts, relation: "parent", love: 72, closeness: 70,
    alive: !life.dead, taken: false, job: life.job === "none" ? "home" : life.job,
    met: Math.max(2014, life.year - child.age), birthMonth: life.bornMonth,
    skin: old.skin, hairStyle: old.hairStyle, hairColor: old.hairColor, eyes: old.eyes,
    build: old.build, glasses: old.glasses, beard: old.beard, freckles: old.freckles, shirt: old.shirt,
    happiness: old.happiness, health: old.health,
    nose: old.nose, jaw: old.jaw, brows: old.brows, lips: old.lips,
    nation: life.papers === "ru" ? "ru" : "ua",
    city: life.city, place: life.place,
  };
  const people = life.people
    .filter((p) => p.id !== id && p.relation !== "ex")
    .map((p) => {
      if (p.relation === "parent" || p.relation === "stepparent") return { ...p, relation: "grandparent" as Relation };
      if (p.relation === "sibling" || p.relation === "relative") return { ...p, relation: "relative" as Relation };
      if (p.relation === "child") return { ...p, relation: "sibling" as Relation };
      if (p.relation === "spouse" || p.relation === "engaged" || p.relation === "dating") {
        const early = (p.met || life.year) <= born + 1;
        if (early) return { ...p, relation: "parent" as Relation };
        if (p.relation === "spouse") return { ...p, relation: "stepparent" as Relation };
        return { ...p, relation: "relative" as Relation };
      }
      return p;
    });
  people.unshift(parent);
  const young = child.age < 16;
  const player: Player = {
    first: child.first, last: child.last || old.last, gender: child.gender,
    interest: child.gender === "woman" ? "men" : "women",
    skin: child.skin ?? old.skin,
    hairStyle: child.hairStyle ?? (child.gender === "woman" ? "long" : "short"),
    hairColor: child.hairColor ?? old.hairColor,
    eyes: child.eyes ?? old.eyes,
    build: child.build ?? (young ? "slight" : "average"),
    glasses: !!child.glasses, beard: child.gender === "man" && child.age >= 18 && !!child.beard, freckles: !!child.freckles,
    shirt: child.shirt ?? 1, age: child.age,
    nose: child.nose ?? old.nose, jaw: child.jaw ?? old.jaw, brows: child.brows ?? old.brows, lips: child.lips ?? old.lips,
    happiness: 52, health: young ? 86 : 74, smarts: child.smarts || 42, looks: child.looks || 50,
    money: life.dead ? old.money : Math.max(0, Math.round(old.money * 0.25)),
  };
  let s: Life = {
    ...life, dead: false, deathReason: null, pending: null, queue: [],
    player, people, bornMonth: child.birthMonth ?? (life.month || 1),
    job: child.age < 6 ? "child" : child.age < 18 ? "school" : "none",
    sideJob: "none", jobYears: 0, jobMonths: 0, clubs: [], collaborator: false, flagged: false,
    university: false, major: null, used: [], actionsLeft: 99, garnish: 0, car: life.dead ? life.car : false,
    license: false, ill: null, illMonths: 0, pregnant: null, pill: false, partnerPill: null,
    languages: life.languages ?? ["ru"], papers: life.papers ?? (life.documents ? "ua" : "none"),
    debt: life.dead ? (life.debt ?? 0) : 0,
    home: life.dead ? life.home : "room",
    property: life.dead ? life.property ?? null : null,
    furniture: life.dead ? life.furniture !== false : true,
    road: null, transit: false, crew: null, schoolClass: null, uniClass: null, league: null, inbox: [], folder: undefined,
  };
  s = ensureFolder(s);
  if (s.player.age >= 6 && s.player.age < 18) s = makeSchool(s);
  s = ribbon(s, `From ${s.year}, the life is ${child.first}'s.`, `З ${s.year} року це життя ${child.first}.`);
  return say(s,
    life.dead
      ? `${old.first} is dead. You go on as ${child.first}, age ${child.age}. What is left of the money, the flat, and the war are yours.`
      : `You step into ${child.first}'s life, age ${child.age}. ${old.first} is your parent. Anyone older than that is a grandparent, not another parent.`,
    life.dead
      ? `${old.first} помирає. Ви живете далі як ${child.first}, вік ${child.age}. Решта грошей, квартира і війна тепер ваші.`
      : `Ви входите в життя ${child.first}, вік ${child.age}. ${old.first} — ваші батьки. Старші за це — дідусь і бабуся, не ще одні батьки.`,
  );
}

export function obituary(life: Life): string {
  const L = life.lang;
  const p = life.player;
  const she = p.gender === "woman";
  const who = L === "uk" ? (she ? "Вона" : "Він") : she ? "She" : "He";
  const place = hereName(life, L);
  const cause = life.deathReason ? textOf(L, life.deathReason).replace(/\.$/, "") : (L === "uk" ? "причину не записано" : "no cause was written down");
  const work = jobName(life.job, L, p.gender);
  const partner = life.people.find((x) => x.relation === "spouse" || x.relation === "engaged" || x.relation === "dating");
  const kids = life.people.filter((x) => x.relation === "child");
  const parents = life.people.filter((x) => x.relation === "parent" || x.relation === "stepparent" || x.relation === "grandparent");
  const lines = [
    L === "uk"
      ? `${fullName(p)} помирає у ${life.year} році в місті ${place}, у віці ${p.age}.`
      : `${fullName(p)} died in ${life.year}, in ${place}, aged ${p.age}.`,
    L === "uk" ? `Причина: ${cause}.` : `Cause: ${cause}.`,
    L === "uk" ? `${who} ${she ? "працювала" : "працював"}: ${work}.` : `${who} worked as a ${work.toLowerCase()}.`,
  ];
  if (partner) {
    lines.push(partner.alive
      ? (L === "uk" ? `${partner.first} ${partner.last} лишається.` : `${partner.first} ${partner.last} is still alive.`)
      : (L === "uk" ? `${partner.first} ${partner.last} уже ${partner.gender === "woman" ? "померла" : "помер"}.` : `${partner.first} ${partner.last} was already dead.`));
  } else lines.push(L === "uk" ? "Шлюбу не було." : "There was no spouse.");
  lines.push(kids.length
    ? (L === "uk" ? "Діти: " : "Children: ") + kids.map((k) => `${k.first}${k.taken ? (L === "uk" ? ", забрали" : ", taken") : ""}${!k.alive ? (L === "uk" ? ", померли" : ", dead") : ""}`).join("; ") + "."
    : (L === "uk" ? "Дітей не було." : "There were no children."));
  if (parents.length) {
    lines.push((L === "uk" ? "Родина: " : "Family: ") + parents.map((x) => `${x.first} ${x.last}${x.alive ? "" : (L === "uk" ? " (померли)" : " (dead)")}`).join(", ") + ".");
  }
  const marks = life.ribbon.slice(-2).map((r) => textOf(L, r)).filter(Boolean);
  if (marks.length) lines.push(marks.join(" "));
  return lines.join(" ");
}
