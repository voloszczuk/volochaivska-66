export type Flags = {
  power: boolean;
  tap: boolean;
  gas: boolean;
  heat: boolean;
  passport: boolean;
  birthCert: boolean;
  russianPassport: boolean;
  toldTruth: boolean;
  drawing: "none" | "hidden" | "fridge" | "burned";
  candle: boolean;
  cracked: boolean;
  searchTomorrow: boolean;
  inRussianList: boolean;
  warmKitchen: boolean;
  soldTv: boolean;
  job: "none" | "school" | "market";
  enrolled: boolean;
  curriculum: number;
};

export type Supplies = {
  water: number;
  food: number;
  milk: number;
  medicine: number;
  soap: number;
  uah: number;
  rub: number;
  phone: number;
  gasCan: number;
};

export type Bag = {
  docs: boolean;
  photos: boolean;
  water: number;
  food: number;
  medicine: boolean;
  soap: boolean;
};

export type Person = {
  hunger: number;
  thirst: number;
  fatigue: number;
  hygiene: number;
  health: number;
};

export type Child = Person & { fear: number; ill: boolean };

export type Effect = {
  hours?: number;
  dHunger?: number;
  dThirst?: number;
  dFatigue?: number;
  dHygiene?: number;
  dHealth?: number;
  dChildHunger?: number;
  dChildThirst?: number;
  dChildFear?: number;
  dChildHygiene?: number;
  dChildHealth?: number;
  dWater?: number;
  dFood?: number;
  dMilk?: number;
  dMedicine?: number;
  dSoap?: number;
  dUah?: number;
  dRub?: number;
  dPhone?: number;
  dMarked?: number;
  dFilth?: number;
  dGasCan?: number;
  ill?: boolean;
  set?: Partial<Flags>;
  bag?: Partial<Bag>;
  log?: string;
  banner?: string;
  ending?: string;
  next?: string;
  clearCard?: boolean;
  route?: string | null;
  pFail?: { p: number; salt: string; fail: Effect; ok?: Effect };
};

export type Special = "shop" | "exchange" | "sleep" | "quiet" | "route" | "cook" | "boil" | "pack";

export type Choice = {
  id: string;
  label: string;
  hint?: string;
  disabled?: boolean;
  effect?: Effect;
  special?: Special;
  routeId?: string;
};

export type Card = {
  id: string;
  kicker: string;
  title: string;
  body: string;
  source?: string;
  choices: Choice[];
};

export type LogLine = { date: string; text: string };

export type GameState = {
  v: 1;
  mode: "title" | "play" | "ending";
  date: string;
  hour: number;
  player: Person;
  child: Child;
  supplies: Supplies;
  bag: Bag;
  flags: Flags;
  filth: number;
  marked: number;
  card: Card | null;
  banner: string | null;
  quietNote: string | null;
  log: LogLine[];
  days: number;
  endingId: string | null;
  route: string | null;
  sound: boolean;
  heardRadio: boolean;
};

export const HOUSE = {
  player: "Olena Bondarenko",
  child: "Sofia",
  husband: "Andriy",
  neighbor: "Tetiana Havrylenko",
  born: "2010-01-12",
  flat: "Flat 14",
};
