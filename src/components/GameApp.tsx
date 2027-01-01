import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ACTIVITIES,
  CLUBS,
  PART_TIME,
  act,
  activityCost,
  ageUp,
  applyJob,
  applyCitizenship,
  buy,
  capName,
  duesOf,
  hereName,
  livesIn,
  localTongue,
  langLevel,
  price,
  PROPERTIES,
  propertyPrice,
  childTotal,
  citizenList,
  choose,
  currency,
  deathMonthDelta,
  deathTotal,
  estimatedDeaths,
  estimatedHurt,
  injuredSinceInvasion,
  killedSinceInvasion,
  dropStudies,
  engagedTo,
  enroll,
  folderAct,
  budgetAct,
  jobShift,
  fullName,
  hairList,
  coerceHair,
  heirs,
  illName,
  interact,
  interested,
  jobsOpen,
  jobName,
  joinClub,
  playMatch,
  MAJORS,
  majorName,
  moneyText,
  monthName,
  monthlyPay,
  tidyFamily,
  wakeLife,
  nameChild,
  newLife,
  obituary,
  personWork,
  playAs,
  quitClub,
  quitJob,
  quitSide,
  randomName,
  rentOf,
  salaryOf,
  spouseMonthly,
  setLang,
  setPace,
  setPapers,
  sidePayOf,
  sitLicense,
  spouse,
  studyLanguage,
  textOf,
  tongueName,
  TONGUES,
  warDetail,
  nationLabel,
  nationHere,
  nationOf,
  occupationNow,
  occupy,
  occupied,
  type Build,
  type ClubId,
  type Eyes,
  type Gender,
  type HairStyle,
  type Interest,
  type JobId,
  type JobDef,
  type Life,
  type LogLine,
  type Pace,
  type Papers,
  type Person,
  type Tongue,
} from "@/game/life";
import { PAPERS, SURGERY, foodBill, medicineBill, paperState, paperWord, replaceFee, schoolBill } from "@/game/big";
import { loveWord, hairWord, numbersNote, placeName, portraitLine, statWord, ui, type Lang } from "@/game/i18n";
import { EYE, Face, HAIR_COLORS, SHIRTS, SKINS } from "@/components/Face";
import { ChevronLeft, Plus } from "lucide-react";

const SAVE = "volochaivska-life-v3";
const LANG_KEY = "volochaivska-lang";
const ARCHIVE = "volochaivska-archive";
type PastLife = { id: string; name: string; years: number; end: string; place: string; out: boolean };
type Screen = "title" | "create" | "play" | "job" | "study" | "place" | "people" | "person" | "settings" | "numbers" | "do" | "dead" | "occupy" | "budget" | "years";

function readArchive(): PastLife[] {
  try {
    const raw = JSON.parse(localStorage.getItem(ARCHIVE) || "[]") as PastLife[];
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}
function writeArchive(life: Life) {
  if (!life.dead) return;
  const id = `${life.lifeId ?? life.player.first}:${life.player.first}:${life.year}:${life.player.age}`;
  const end = life.deathReason ? (life.lang === "uk" ? life.deathReason.uk : life.deathReason.en) : "";
  const list = readArchive().filter((x) => x.id !== id);
  list.unshift({
    id,
    name: `${life.player.first} ${life.player.last}`.trim(),
    years: life.player.age,
    end: end.replace(/\.$/, "").slice(0, 160),
    place: life.city || life.place,
    out: life.place !== "Donetsk",
  });
  localStorage.setItem(ARCHIVE, JSON.stringify(list.slice(0, 12)));
}

const FACES: { nose: number; jaw: number; brows: number; lips: number }[] = [
  { nose: 1, jaw: 1, brows: 1, lips: 3 },
  { nose: 2, jaw: 2, brows: 2, lips: 2 },
  { nose: 3, jaw: 2, brows: 3, lips: 2 },
  { nose: 2, jaw: 3, brows: 2, lips: 1 },
  { nose: 4, jaw: 4, brows: 4, lips: 1 },
];

function loadSave(): Life | null {
  try {
    const raw = localStorage.getItem(SAVE);
    if (!raw) return null;
    const life = JSON.parse(raw) as Life;
    if (life.version !== 3 || !life.player?.first || !life.month) return null;
    if (life.major === undefined) life.major = null;
    life.used = life.used ?? [];
    if (!life.sideJob) life.sideJob = "none";
    life.player.skin = Math.abs(life.player.skin) % 5;
    life.pace = life.pace ?? "month";
    life.papers = life.papers ?? (life.documents ? "ua" : "none");
    life.languages = life.languages?.length ? life.languages : ["ru"];
    life.citizenship = life.citizenship?.length ? life.citizenship : (life.papers === "ru" ? ["ru"] : life.papers === "both" ? ["ua", "ru"] : life.papers === "none" ? [] : ["ua"]);
    life.residentMonths = life.residentMonths ?? 0;
    life.residentCountry = life.residentCountry ?? "ua";
    life.langProgress = life.langProgress ?? {};
    life.langYear = life.langYear ?? {};
    life.license = !!life.license;
    life.illMonths = life.illMonths ?? 0;
    life.pregnant = life.pregnant ?? null;
    life.lifeId = life.lifeId || `l${life.player.first}-${life.bornMonth}`;
    life.logSeq = life.logSeq ?? life.log.reduce((m, line) => Math.max(m, line.seq ?? 0), 0);
    life.city = life.city || life.place;
    life.property = life.property ?? null;
    life.people = tidyFamily(life.people.map((p) => {
      const romantic = p.relation === "spouse" || p.relation === "engaged" || p.relation === "dating";
      const known = Math.max(0, life.year - (p.met || life.year));
      const age = romantic && p.age < 18 && life.player.age >= 20 ? Math.max(p.age, Math.min(life.player.age + 2, 18 + known)) : p.age;
      if (p.city) return { ...p, age };
      const withYou = p.together || p.relation === "spouse" || p.relation === "engaged" || (p.relation === "child" && age < 18);
      return { ...p, age, city: withYou ? life.city : "Donetsk", place: withYou ? life.place : "Donetsk" };
    }));
    return wakeLife(life);
  } catch {
    return null;
  }
}

export function GameApp() {
  const [life, setLife] = useState<Life | null>(null);
  const [screen, setScreen] = useState<Screen>("title");
  const [personId, setPersonId] = useState<string | null>(null);
  const [hasSave, setHasSave] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [childName, setChildName] = useState("");
  const [childSide, setChildSide] = useState<"yours" | "other">("yours");
  const [resultQ, setResultQ] = useState<LogLine[]>([]);
  const [logSync, setLogSync] = useState(0);
  const [showToll, setShowToll] = useState(true);
  const [story, setStory] = useState(false);
  const [past, setPast] = useState<PastLife[]>([]);
  const [draft, setDraft] = useState({
    first: "", last: "", gender: "woman" as Gender, interest: "men" as Interest,
    skin: 1, hairStyle: "long" as HairStyle, hairColor: 1, eyes: "brown" as Eyes,
    build: "average" as Build, glasses: false, beard: false, freckles: false, shirt: 0,
    nose: 1, jaw: 1, brows: 1, lips: 3, age: 18,
  });

  useEffect(() => {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === "uk" || stored === "en") setLangState(stored);
    const saved = loadSave();
    setHasSave(!!saved);
    if (saved) setLangState(saved.lang);
    if (localStorage.getItem("volochaivska-toll") === "hide") setShowToll(false);
    setPast(readArchive());
  }, []);

  useEffect(() => {
    if (!life?.dead) return;
    writeArchive(life);
    setPast(readArchive());
  }, [life]);

  useEffect(() => {
    if (!life) return;
    const t = window.setTimeout(() => {
      localStorage.setItem(SAVE, JSON.stringify(life));
      setHasSave(true);
    }, 700);
    return () => window.clearTimeout(t);
  }, [life]);

  const logCount = useRef(0);
  const seenLife = useRef<string | null>(null);
  useEffect(() => {
    if (!life) {
      seenLife.current = null;
      logCount.current = 0;
      setLogSync(0);
      setResultQ([]);
      return;
    }
    const id = life.lifeId || life.player.first;
    const top = life.log.reduce((m, line) => Math.max(m, line.seq ?? 0), 0);
    if (seenLife.current !== id) {
      seenLife.current = id;
      logCount.current = top;
      setLogSync(top);
      setResultQ([]);
      return;
    }
    if (top > logCount.current && !life.dead) {
      const added = life.log.filter((line) => (line.seq ?? 0) > logCount.current && !line.silent).sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
      if (added.length) setResultQ((q) => [...q, ...added]);
    }
    logCount.current = top;
    setLogSync(top);
  }, [life]);

  const L = life?.lang ?? lang;
  function update(fn: (s: Life) => Life) {
    setLife((s) => (s ? fn(s) : s));
  }
  function changeLang(next: Lang) {
    setLangState(next);
    localStorage.setItem(LANG_KEY, next);
    setLife((s) => (s ? setLang(s, next) : s));
  }
  function wipe() {
    localStorage.removeItem(SAVE);
    setLife(null);
    setHasSave(false);
    setConfirmWipe(false);
    setScreen("title");
  }

  if (screen === "title") {
    return (
      <Shell>
        <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-8">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0057B8]">{ui(L, "kicker")}</p>
              <button className="text-sm font-semibold text-[#0057B8]" onClick={() => setScreen("settings")}>{ui(L, "settings")}</button>
            </div>
            <h1 className="mt-3 font-serif text-4xl text-[#14241c]">{ui(L, "title")}</h1>
            <p className="mt-4 text-[17px] leading-relaxed">{ui(L, "blurb")}</p>
          </div>
          <div className="space-y-3">
            <Big onClick={() => setScreen("create")}>{ui(L, "newLife")}</Big>
            {hasSave ? <Big tone="ghost" onClick={() => { const saved = loadSave(); if (saved) { setLife(saved); setLangState(saved.lang); setScreen(saved.dead ? "dead" : "play"); } }}>{ui(L, "continue")}</Big> : null}
            {past.length ? (
              <div className="rounded-2xl bg-white/80 px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0057B8]">{L === "uk" ? "Минулі життя" : "Past lives"}</p>
                <ul className="mt-2 space-y-2">
                  {past.map((p) => (
                    <li key={p.id} className="text-[14px] leading-snug">
                      <span className="font-semibold">{p.name}</span>
                      <span className="text-black/55"> · {p.years} · {p.place} · {p.out ? (L === "uk" ? "виїхали" : "got out") : (L === "uk" ? "не виїхали" : "did not get out")}</span>
                      {p.end ? <span className="block text-black/60">{p.end}</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <button className="w-full py-2 text-sm text-[#0057B8]" onClick={() => setScreen("numbers")}>{ui(L, "numbers")}</button>
          </div>
        </div>
      </Shell>
    );
  }

  if (screen === "settings" || (screen === "numbers" && !life)) {
    return (
      <Shell>
        {screen === "numbers" ? <Numbers lang={L} onBack={() => setScreen(life ? "play" : "title")} /> : (
          <div className="flex-1 overflow-y-auto px-5 py-6">
            <button className="mb-4 flex items-center gap-1 text-sm text-[#0057B8]" onClick={() => setScreen(life ? "play" : "title")}><ChevronLeft size={16} /> {ui(L, "back")}</button>
            <h1 className="font-serif text-3xl">{ui(L, "settings")}</h1>
            <Label>{ui(L, "language")}</Label>
            <div className="grid grid-cols-2 gap-2">
              <Pick on={L === "en"} onClick={() => changeLang("en")}>English</Pick>
              <Pick on={L === "uk"} onClick={() => changeLang("uk")}>Українська</Pick>
            </div>
            <p className="mt-2 text-sm text-black/50">{ui(L, "langNote")}</p>
            {life ? (
              <>
                <Label>{ui(L, "pace")}</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(["month", "half", "year"] as Pace[]).map((p) => (
                    <Pick key={p} on={(life.pace ?? "month") === p} onClick={() => update((s) => setPace(s, p))}>{p === "month" ? ui(L, "paceMonth") : p === "half" ? ui(L, "paceHalf") : ui(L, "paceYear")}</Pick>
                  ))}
                </div>
                <p className="mt-2 text-sm text-black/50">{ui(L, "paceNote")}</p>
              </>
            ) : null}
            <div className="mt-8 space-y-3">
              <Big tone="ghost" onClick={() => setConfirmWipe(true)}>{ui(L, "newLife")}</Big>
              <button className="w-full py-2 text-sm text-[#0057B8]" onClick={() => setScreen("numbers")}>{ui(L, "numbers")}</button>
            </div>
            {confirmWipe ? (
              <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
                <p className="font-serif text-xl">{ui(L, "wipeTitle")}</p>
                <p className="mt-2 text-sm leading-relaxed">{ui(L, "wipe")}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Big tone="ghost" onClick={() => setConfirmWipe(false)}>{ui(L, "cancel")}</Big>
                  <Big onClick={wipe}>{ui(L, "erase")}</Big>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </Shell>
    );
  }

  if (screen === "create") {
    const ready = draft.first.trim().length > 0 && draft.last.trim().length > 0;
    return (
      <Shell>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <button className="mb-3 flex items-center gap-1 text-sm text-[#0057B8]" onClick={() => setScreen("title")}><ChevronLeft size={16} /> {ui(L, "back")}</button>
          <h1 className="font-serif text-3xl">{ui(L, "who")}</h1>
          <p className="mt-1 text-sm text-black/55">{ui(L, "alone")}</p>
          <div className="mt-4 flex flex-col items-center">
            <Face {...draft} age={draft.age} happiness={60} size={132} />
            <p className="mt-2 text-center text-sm leading-relaxed text-black/70">{portraitLine(draft, L)}</p>
          </div>
          <Label>{ui(L, "startAge")}</Label>
          <div className="grid grid-cols-4 gap-2">
            {[0, 5, 8, 13, 16, 18, 25, 30, 40, 50, 65, 75].map((age) => (
              <Pick key={age} on={draft.age === age} onClick={() => setDraft({ ...draft, age, beard: age >= 18 ? draft.beard : false, hairStyle: hairList(draft.gender).includes(draft.hairStyle) ? draft.hairStyle : hairList(draft.gender)[0] })}>{age}</Pick>
            ))}
          </div>
          <Label>{ui(L, "gender")}</Label>
          <div className="grid grid-cols-2 gap-2">
            {(["woman", "man"] as Gender[]).map((g) => (
              <Pick key={g} on={draft.gender === g} onClick={() => {
                const styles = hairList(g);
                setDraft({
                  ...draft,
                  gender: g,
                  interest: g === "woman" ? "men" : "women",
                  beard: g === "man" ? draft.beard : false,
                  hairStyle: styles.includes(draft.hairStyle) ? draft.hairStyle : styles[0],
                });
              }}>{ui(L, g)}</Pick>
            ))}
          </div>
          <Label>{ui(L, "interested")}</Label>
          <div className="grid grid-cols-3 gap-2">
            {([["women", "women"], ["men", "men"], ["both", "either"]] as [Interest, "women" | "men" | "either"][]).map(([id, key]) => (
              <Pick key={id} on={draft.interest === id} onClick={() => setDraft({ ...draft, interest: id })}>{ui(L, key)}</Pick>
            ))}
          </div>
          <Label>{ui(L, "skin")}</Label>
          <div className="flex gap-2">{SKINS.map((c, i) => <Dot key={c} color={c} on={draft.skin === i} onClick={() => setDraft({ ...draft, skin: i })} />)}</div>
          <Label>{ui(L, "face")}</Label>
          <div className="grid grid-cols-5 gap-2">
            {FACES.map((f, i) => (
              <button type="button" key={i} className={`flex items-center justify-center rounded-2xl bg-white py-1 ${draft.nose === f.nose && draft.jaw === f.jaw && draft.brows === f.brows && draft.lips === f.lips ? "ring-2 ring-[#0057B8]" : ""}`} onClick={() => setDraft({ ...draft, ...f })}>
                <Face {...draft} {...f} age={draft.age} happiness={60} size={52} />
              </button>
            ))}
          </div>
          <Label>{ui(L, "hair")}</Label>
          <div className="grid grid-cols-4 gap-2">
            {hairList(draft.gender).map((h) => (
              <button type="button" key={h} className={`flex flex-col items-center rounded-2xl bg-white py-1 ${draft.hairStyle === h ? "ring-2 ring-[#0057B8]" : ""}`} onClick={() => setDraft({ ...draft, hairStyle: h })}>
                <Face {...draft} hairStyle={h} age={draft.age} happiness={60} size={64} />
                <span className="pb-1 text-[10px]">{hairWord(h, L)}</span>
              </button>
            ))}
          </div>
          <Label>{ui(L, "hairColor")}</Label>
          <div className="flex flex-wrap gap-2">{HAIR_COLORS.map((c, i) => <Dot key={c} color={c} on={draft.hairColor === i} onClick={() => setDraft({ ...draft, hairColor: i })} />)}</div>
          <Label>{ui(L, "eyes")}</Label>
          <div className="flex gap-2">{(Object.keys(EYE) as Eyes[]).map((e) => <Dot key={e} color={EYE[e]} on={draft.eyes === e} onClick={() => setDraft({ ...draft, eyes: e })} />)}</div>
          <Label>{ui(L, "build")}</Label>
          <div className="grid grid-cols-3 gap-2">
            {(["slight", "average", "solid"] as Build[]).map((b) => (
              <Pick key={b} on={draft.build === b} onClick={() => setDraft({ ...draft, build: b })}>{b === "slight" ? (L === "uk" ? (draft.gender === "woman" ? "Тендітна" : "Тендітний") : "Slight") : b === "solid" ? (L === "uk" ? (draft.gender === "woman" ? "Міцна" : "Міцний") : "Solid") : (L === "uk" ? "Середня" : "Average")}</Pick>
            ))}
          </div>
          <Label>{ui(L, "shirt")}</Label>
          <div className="flex gap-2">{SHIRTS.map((c, i) => <Dot key={c} color={c} on={draft.shirt === i} onClick={() => setDraft({ ...draft, shirt: i })} />)}</div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Pick on={draft.glasses} onClick={() => setDraft({ ...draft, glasses: !draft.glasses })}>{ui(L, "glasses")}</Pick>
            <Pick on={draft.freckles} onClick={() => setDraft({ ...draft, freckles: !draft.freckles })}>{ui(L, "freckles")}</Pick>
            {draft.gender === "man" && draft.age >= 18 ? <Pick on={draft.beard} onClick={() => setDraft({ ...draft, beard: !draft.beard })}>{ui(L, "beard")}</Pick> : <span />}
          </div>
          <Label>{ui(L, "name")}</Label>
          <div className="grid grid-cols-2 gap-2">
            <input className={field} placeholder={ui(L, "first")} value={draft.first} onChange={(e) => setDraft({ ...draft, first: capName(e.target.value) })} />
            <input className={field} placeholder={ui(L, "last")} value={draft.last} onChange={(e) => setDraft({ ...draft, last: capName(e.target.value) })} />
          </div>
          <button className="mt-2 text-sm text-[#0057B8]" onClick={() => setDraft({ ...draft, ...randomName(draft.gender, L) })}>{ui(L, "random")}</button>
          <div className="mt-5 pb-6">
            <Big onClick={() => { if (!ready) return; setLife(newLife({ ...draft, first: draft.first.trim(), last: draft.last.trim(), lang: L, age: draft.age })); setScreen("play"); }}>{ui(L, "begin")}</Big>
          </div>
        </div>
      </Shell>
    );
  }

  if (!life) return null;
  if (life.dead || screen === "dead") {
    return (
      <Shell>
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8c3b32]">{ui(L, "obituary")}</p>
          <h1 className="mt-2 font-serif text-3xl">{fullName(life.player)}</h1>
          <p className="mt-1 text-sm text-black/50">{life.player.age} · {life.place} · {life.year}</p>
          <p className="mt-5 text-[16px] leading-relaxed">{obituary(life)}</p>
          <p className="mt-4 text-sm leading-relaxed text-black/55">
            {(() => {
              const killed = killedSinceInvasion(life.year);
              const hurt = injuredSinceInvasion(life.year);
              return killed === null
                ? `${deathTotal(life.year).toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} — ${ui(L, "deaths")} ${life.year}. ${ui(L, "donbas")}.`
                : `${killed.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} ${L === "uk" ? "вбито" : "killed"}, ${hurt!.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} ${L === "uk" ? "поранено" : "injured"} — ${L === "uk" ? "ООН, з 24 лютого 2022, на" : "UN, since 24 Feb 2022, through"} ${life.year}.`;
            })()} {childTotal(life.year) === null ? ui(L, "kidsHidden") : `${ui(L, "kids")}: ${childTotal(life.year)!.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")}.`}
          </p>
          <div className="mt-6 space-y-2">
            {heirs(life).map((k) => (
              <Big key={k.id} onClick={() => { setLife(playAs(life, k.id)); setScreen("play"); }}>{ui(L, "continueAs")} {k.first}{k.age ? `, ${k.age}` : ""}</Big>
            ))}
            <Big tone="ghost" onClick={wipe}>{ui(L, "newLife")}</Big>
          </div>
        </div>
      </Shell>
    );
  }

  const person = life.people.find((p) => p.id === personId) ?? null;
  const showPeople = screen === "people" || (screen === "person" && !person);
  const showNav = screen === "play" || screen === "job" || screen === "study" || screen === "place" || showPeople || screen === "do" || screen === "occupy" || screen === "budget" || screen === "years";
  const result = resultQ[0] ?? null;
  const waitingOnLog = logSync !== (life.log.reduce((m, line) => Math.max(m, line.seq ?? 0), 0));
  const popup = !!result || waitingOnLog;

  return (
    <Shell>
      {screen === "play" ? (
        <LifeHome
          life={life}
          onSettings={() => setScreen("settings")}
          onPlace={() => setScreen("place")}
          onStory={() => setStory(true)}
          onNumbers={() => setScreen("numbers")}
          onWork={() => setScreen("job")}
          onStudy={() => setScreen("study")}
          onPeople={() => setScreen("people")}
          onDo={() => setScreen("do")}
          onOccupy={() => setScreen("occupy")}
          onBudget={() => setScreen("budget")}
          onYears={() => setScreen("years")}
          showToll={showToll}
          onToggleToll={() => setShowToll((v) => {
            const next = !v;
            localStorage.setItem("volochaivska-toll", next ? "show" : "hide");
            return next;
          })}
        />
      ) : null}
      {screen === "job" ? <JobScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "study" ? <StudyScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "place" ? <PlaceScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {showPeople ? <PeopleScreen life={life} onBack={() => setScreen("play")} onOpen={(id) => { setPersonId(id); setScreen("person"); }} onLife={update} /> : null}
      {screen === "person" && person ? <PersonScreen life={life} person={person} onBack={() => setScreen("people")} onLife={update} onPlayed={() => setScreen("play")} /> : null}
      {screen === "do" ? <DoScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "occupy" ? <OccScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "budget" ? <BudgetScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "years" ? <YearsScreen life={life} onBack={() => setScreen("play")} /> : null}
      {screen === "numbers" ? <Numbers lang={L} onBack={() => setScreen("play")} /> : null}

      {showNav ? (
        <div className="shrink-0 border-t border-black/10 bg-[#f6f3ec] px-2 pt-1.5">
          <div className="grid grid-cols-3 gap-1.5">
            {([
              ["place", L === "uk" ? "Тека" : "Folder"],
              ["budget", L === "uk" ? "Бюджет" : "Budget"],
              ["years", L === "uk" ? "Роки" : "Years"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`rounded-full px-2 py-1.5 text-[13px] font-semibold ${screen === id ? "bg-[#0057B8] text-white" : "bg-white text-[#0b2d5c]"}`}
                onClick={() => setScreen(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {showNav ? (
        <nav className="grid shrink-0 grid-cols-5 items-end border-t border-black/10 bg-white px-1 pt-1 pb-[max(8px,env(safe-area-inset-bottom))]">
          <Tab label={ui(L, "work")} on={screen === "job"} onClick={() => setScreen("job")} />
          <Tab label={ui(L, "studyTab")} on={screen === "study"} onClick={() => setScreen("study")} />
          <div className="flex justify-center">
            <button type="button" className="mb-1 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[#FFD500] text-[#0b2d5c] shadow active:scale-95" onClick={() => update(ageUp)}>
              <Plus size={18} /><span className="text-[9px] font-bold leading-none">{life.pace === "year" ? ui(L, "paceYear") : life.pace === "half" ? "½" : ui(L, "age")}</span>
            </button>
          </div>
          <Tab label={ui(L, "people")} on={screen === "people"} onClick={() => setScreen("people")} />
          <Tab label={ui(L, "do")} on={screen === "do"} onClick={() => setScreen("do")} />
        </nav>
      ) : null}

      {life.pending && !popup && !story ? (
        <div className="absolute inset-0 z-20 flex items-end justify-center bg-[#0b2d5c]/55 px-0 backdrop-blur-[2px] sm:items-center sm:px-4">
          <div className="max-h-[92%] w-full overflow-y-auto rounded-t-[28px] bg-[#f6f3ec] shadow-2xl sm:max-w-[420px] sm:rounded-[28px]">
            <div className="h-1.5 bg-[#0057B8]" />
            <div className="h-1 bg-[#FFD500]" />
            <div className="px-5 pt-4 pb-[max(18px,env(safe-area-inset-bottom))]">
            {life.pending.kind === "name" ? (
              <>
                <div className="flex flex-col items-center">
                  <Face
                    gender={life.pending.gender}
                    age={0}
                    skin={life.pending.skin ?? life.player.skin}
                    hairStyle={life.pending.hairStyle ?? (life.pending.gender === "woman" ? "pixie" : "short")}
                    hairColor={life.pending.hairColor ?? life.player.hairColor}
                    eyes={life.pending.eyes ?? life.player.eyes}
                    freckles={!!life.pending.freckles}
                    nose={life.pending.nose ?? life.player.nose}
                    jaw={life.pending.jaw ?? life.player.jaw}
                    brows={life.pending.brows ?? life.player.brows}
                    lips={life.pending.lips ?? life.player.lips}
                    shirt={life.pending.gender === "woman" ? 0 : 1}
                    happiness={70}
                    size={120}
                  />
                  <p className="mt-2 font-serif text-2xl">{life.pending.gender === "woman" ? ui(L, "itsGirl") : ui(L, "itsBoy")}</p>
                </div>
                <h2 className="mt-3 font-serif text-xl">{textOf(L, life.pending.title)}</h2>
                <p className="mt-2 whitespace-pre-wrap text-[16px] leading-relaxed">{textOf(L, life.pending.body)}</p>
                <input className={`${field} mt-4`} placeholder={ui(L, "first")} value={childName} onChange={(e) => setChildName(capName(e.target.value))} />
                <button className="mt-2 text-sm text-[#0057B8]" onClick={() => setChildName(randomName(life.pending && life.pending.kind === "name" ? life.pending.gender : "woman", L).first)}>{ui(L, "suggest")}</button>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {(["yours", "other"] as const).map((side) => {
                    const prompt = life.pending && life.pending.kind === "name" ? life.pending : null;
                    const other = prompt ? life.people.find((p) => p.id === prompt.otherId) : undefined;
                    const last = side === "yours" ? prompt?.yoursLast || prompt?.motherLast : prompt?.otherLast || prompt?.fatherLast;
                    const on = childSide === side;
                    const who = side === "yours"
                      ? (L === "uk" ? "Ваше прізвище" : "Your surname")
                      : (L === "uk"
                        ? (other?.gender === "woman" ? `Прізвище ${other?.first ?? "матері"}` : `Прізвище ${other?.first ?? "батька"}`)
                        : `${other?.first ?? "Their"}'s surname`);
                    const hint = side === "yours"
                      ? (L === "uk" ? "як у вас зараз" : "the name you have now")
                      : (L === "uk"
                        ? (other?.gender === "woman" ? "мати дитини" : "батько дитини")
                        : (other?.gender === "woman" ? "the baby's mother" : "the baby's father"));
                    return (
                      <button key={side} type="button" className={`rounded-2xl px-3 py-3 text-left ${on ? "bg-[#0057B8] text-white" : "bg-[#eef3fa]"}`} onClick={() => setChildSide(side)}>
                        <span className={`block text-[11px] font-semibold uppercase tracking-wider ${on ? "text-white/70" : "text-black/45"}`}>{who}</span>
                        <span className="block text-[16px] font-semibold">{last}</span>
                        <span className={`block text-[11px] ${on ? "text-white/70" : "text-black/45"}`}>{hint}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4"><Big onClick={() => { const name = childName; const side = childSide; update((s) => nameChild(s, name, side)); setChildName(""); setChildSide("yours"); }}>{ui(L, "thisName")}</Big></div>
              </>
            ) : (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0057B8]">{monthName(life.month, L)} {life.year}</p>
                <h2 className="mt-1 font-serif text-[28px] leading-tight">{textOf(L, life.pending.title)}</h2>
                {life.pending.id === "date" ? <DateLook life={life} /> : null}
                <p className="mt-3 whitespace-pre-wrap rounded-2xl bg-white px-4 py-3 text-[16px] leading-relaxed shadow-sm">{textOf(L, life.pending.body)}</p>
                {life.pending.source ? <p className="mt-3 text-xs leading-relaxed text-black/45">{textOf(L, life.pending.source)}</p> : null}
                <div className="mt-4 grid grid-cols-1 gap-2">
                  {life.pending.choices.map((c) => (
                    <button key={c.id} className="w-full rounded-2xl border border-[#0057B8]/15 bg-white px-4 py-3.5 text-left text-[16px] font-semibold leading-snug shadow-sm active:scale-[0.99]" onClick={() => update((s) => choose(s, c.id))}>{textOf(L, c)}</button>
                  ))}
                </div>
              </>
            )}
            </div>
          </div>
        </div>
      ) : null}
      {story && life.briefing && !popup ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 px-5">
          <div className="max-h-[80%] w-full overflow-y-auto rounded-3xl bg-white p-5 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{ui(L, "war")} · {monthName(life.month, L)} {life.year}</p>
            <p className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed">{textOf(L, warDetail(life) ?? life.briefing)}</p>
            <button type="button" className="mt-5 w-full rounded-2xl bg-[#0057B8] px-4 py-3.5 text-[17px] font-semibold text-white" onClick={() => setStory(false)}>{ui(L, "ok")}</button>
          </div>
        </div>
      ) : null}
      {result ? (
        <div className="absolute inset-0 z-40 flex items-end justify-center bg-[#0b2d5c]/60 backdrop-blur-[2px]">
          <div className="max-h-[88%] w-full overflow-y-auto rounded-t-[28px] bg-[#f6f3ec] shadow-2xl">
            <div className="h-1.5 bg-[#0057B8]" />
            <div className="h-1 bg-[#FFD500]" />
            <div className="px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]">
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-black/15" />
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0057B8]">{monthName(result.month || life.month, L)} {result.year}</p>
              <p className="mt-3 rounded-2xl bg-white px-4 py-4 text-[18px] leading-relaxed shadow-sm">{textOf(L, result)}</p>
              <button type="button" className="mt-4 w-full rounded-2xl bg-[#0057B8] px-4 py-3.5 text-[17px] font-semibold text-white" onClick={() => setResultQ((q) => q.slice(1))}>{ui(L, "ok")}</button>
            </div>
          </div>
        </div>
      ) : waitingOnLog ? <div className="absolute inset-0 z-40 bg-[#0b2d5c]/35" /> : null}
    </Shell>
  );
}

function LifeHome({ life, onSettings, onPlace, onStory, onNumbers, onWork, onStudy, onPeople, onDo, onOccupy, onBudget, onYears, showToll, onToggleToll }: {
  life: Life; onSettings: () => void; onPlace: () => void; onStory: () => void; onNumbers: () => void;
  onWork: () => void; onStudy: () => void; onPeople: () => void; onDo: () => void; onOccupy: () => void;
  onBudget: () => void; onYears: () => void;
  showToll: boolean; onToggleToll: () => void;
}) {
  const L = life.lang;
  const deaths = deathTotal(life.year, life.month);
  const delta = deathMonthDelta(life.year, life.month);
  const kids = childTotal(life.year, life.month);
  const g = life.player.gender;
  const pay = life.job === "none" || life.job === "school" || life.job === "child" ? null : salaryOf(life);
  const papers = life.papers ?? (life.documents ? "ua" : "none");
  const citizen = papers === "both" ? ui(L, "bothCitizen") : papers === "ru" ? ui(L, "ruCitizen") : papers === "none" ? ui(L, "noneCitizen") : ui(L, "passport");
  const tongues = (life.languages ?? ["ru"]).map((id) => tongueName(id, L)).join(", ");
  const jobLine = life.job === "school"
    ? `${ui(L, "schoolJob")}${life.sideJob && life.sideJob !== "none" ? ` ${ui(L, "partTime")}: ${jobName(life.sideJob, L, g)}` : ""}`
    : life.job === "child"
      ? ui(L, "childJob")
      : life.job === "student"
        ? `${ui(L, "studyingNow")}: ${majorName(life.major, L)}${life.sideJob && life.sideJob !== "none" ? ` · ${jobName(life.sideJob, L, g)}` : ""}`
        : life.job === "none"
          ? ui(L, "noJob")
          : `${jobName(life.job, L, g)} · ${moneyText(life, Math.round((pay ?? 0) / 12))} ${ui(L, "month")}${life.crew ? ` · ${L === "uk" ? "розряд" : "rank"} ${life.crew.rank + 1}` : ""}`;
  return (
    <>
      <header className="shrink-0 bg-[#0057B8] px-4 pt-[max(10px,env(safe-area-inset-top))] pb-3 text-white">
        <div className="mb-2 h-1 w-full rounded-full bg-[#FFD500]" />
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-full bg-white/15 p-0.5"><Face {...life.player} age={life.player.age} happiness={life.player.happiness} size={72} /></div>
            <div className="min-w-0">
              <h1 className="truncate font-serif text-[22px] leading-tight">{fullName(life.player)}</h1>
              <button type="button" className="text-left text-sm text-[#FFD500]" onClick={onPlace}>{life.player.age} {ui(L, "yearsOld")} · {hereName(life, L)}</button>
              <p className="text-sm font-semibold">{monthName(life.month, L)} {life.year}</p>
              <p className="text-sm font-semibold tabular-nums">{moneyText(life, life.player.money)}</p>
              <p className="truncate text-[12px] text-white/80">{citizen}{life.transit ? (L === "uk" ? " · між містами" : " · between places") : ""}{(life.debt ?? 0) > 0 ? ` · ${L === "uk" ? "борг" : "debt"} ${moneyText(life, life.debt ?? 0)}` : ""}</p>
            </div>
          </div>
          <button className="shrink-0 text-sm font-semibold text-[#FFD500]" onClick={onSettings}>{ui(L, "settings")}</button>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          <Stat label={ui(L, "happiness")} word={statWord("happiness", life.player.happiness, L, g)} value={life.player.happiness} light compact />
          <Stat label={ui(L, "health")} word={statWord("health", life.player.health, L, g)} value={life.player.health} light compact />
          <Stat label={ui(L, "smarts")} word={statWord("smarts", life.player.smarts, L, g)} value={life.player.smarts} light compact />
          <Stat label={ui(L, "looks")} word={statWord("looks", life.player.looks, L, g)} value={life.player.looks} light compact />
        </div>
        <p className="mt-2 truncate text-[13px] leading-snug text-white/90">{jobLine}</p>
        {spouseMonthly(life) > 0 && spouse(life) ? <p className="truncate text-[12px] text-[#FFD500]">{spouse(life)?.first}: {moneyText(life, spouseMonthly(life))} {L === "uk" ? "· спільні" : "· shared"}</p> : null}
        {life.ill ? <p className="text-[13px] font-semibold text-[#FFD500]">{L === "uk" ? "Хвороба" : "Ill"}: {illName(life.ill, L)}</p> : null}
        {life.pregnant ? (
          <p className="text-[13px] font-semibold text-[#FFD500]">
            {life.pregnant.how === "adopted"
              ? `${L === "uk" ? "Усиновлення" : "Adoption"} · ${monthName(life.pregnant.dueMonth, L)} ${life.pregnant.dueYear}`
              : `${ui(L, "pregnantYou")} · ${monthName(life.pregnant.dueMonth, L)} ${life.pregnant.dueYear}`}
          </p>
        ) : null}
        {life.briefing ? (
          <button type="button" className="mt-2 w-full rounded-xl bg-white/10 px-3 py-2 text-left active:bg-white/20" onClick={onStory}>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFD500]">{ui(L, "war")} · {ui(L, "warMore")}</p>
            <p className="line-clamp-2 text-[12px] leading-snug">{textOf(L, life.briefing)}</p>
          </button>
        ) : null}
        {showToll ? (
          <div className="mt-2">
            <button type="button" className="mb-1 text-[12px] font-semibold text-[#FFD500]" onClick={onToggleToll}>{L === "uk" ? "Сховати втрати" : "Hide the toll"}</button>
            <button type="button" className="w-full rounded-xl bg-white/10 px-3 py-2 text-left text-[11px] leading-snug text-white/90 active:bg-white/20" onClick={onNumbers}>
              {killedSinceInvasion(life.year, life.month) === null ? (
                <span className="block">{deaths.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} {ui(L, "deaths")} {monthName(life.month, L)} {life.year}{delta > 0 ? ` · +${delta.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")}` : ""}</span>
              ) : (
                <>
                  <span className="block">{killedSinceInvasion(life.year, life.month)!.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} {L === "uk" ? "цивільних вбито" : "civilians killed"} · {injuredSinceInvasion(life.year, life.month)!.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} {L === "uk" ? "поранено" : "injured"} · {L === "uk" ? "перевірено ООН" : "UN verified"}</span>
                  <span className="block">{L === "uk" ? "Оцінка, не перевірено" : "Estimate, not verified"}: ~{estimatedDeaths(life.year, life.month)!.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} {L === "uk" ? "вбито" : "killed"} · ~{estimatedHurt(life.year, life.month)!.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} {L === "uk" ? "поранено" : "injured"}</span>
                  <span className="block">{L === "uk" ? "ООН, з 24 лютого 2022, на" : "UN, since 24 Feb 2022, through"} {monthName(life.month, L)} {Math.min(life.year, 2026)}{life.year > 2026 ? (L === "uk" ? " · далі за останньою цифрою" : " · held at the latest figure") : ""}</span>
                  <span className="block">{deathTotal(2021, 12).toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} {L === "uk" ? "цивільних вбито на Донбасі, 2014–2021, окремо" : "civilians killed in the Donbas, 2014–2021, counted apart"}</span>
                </>
              )}
              <span className="block">{kids === null ? ui(L, "kidsHidden") : `${ui(L, "kids")}: ${kids.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")}${life.year > 2026 || (life.year === 2026 && life.month >= 11) ? (L === "uk" ? " · оцінка Єля до 38 601" : " · Yale estimate up to 38,601") : ""}`}</span>
              <span className="block">{L === "uk" ? "Під окупацією" : "Under occupation"}: ~{(occupationNow(life.year, life.month).people / 1e6).toFixed(1)} {L === "uk" ? "млн" : "million"} · ~{occupationNow(life.year, life.month).percent}% {L === "uk" ? "території" : "of the country"}</span>
              <span className="block">{occupationNow(life.year, life.month).forces === null
                ? (L === "uk" ? "Військові втрати: немає одного перевіреного підсумку ООН" : "Military deaths: no single verified UN total")
                : `${L === "uk" ? "Сили, обидві сторони, ООН" : "Forces, both sides, UN"}: ~${occupationNow(life.year, life.month).forces!.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")}`}</span>
            </button>
          </div>
        ) : (
          <button type="button" className="mt-2 text-[12px] font-semibold text-[#FFD500]" onClick={onToggleToll}>{L === "uk" ? "Показати втрати" : "Show the toll"}</button>
        )}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {life.schoolClass && life.player.age < 18 ? (
          <button type="button" className="mb-2 w-full rounded-2xl bg-white px-3 py-2 text-left shadow-sm" onClick={onStudy}>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#0057B8]">{L === "uk" ? "Клас" : "The class"}</span>
            <span className="block text-[15px] font-semibold">{life.schoolClass.teacher} · {life.schoolClass.mark}/12</span>
            <span className="block text-[12px] text-black/55">{life.schoolClass.mates.map((m) => m.first).join(", ")}</span>
          </button>
        ) : null}
        {life.crew ? (
          <button type="button" className="mb-2 w-full rounded-2xl bg-white px-3 py-2 text-left shadow-sm" onClick={onWork}>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#0057B8]">{L === "uk" ? "Зміна" : "The shift"}</span>
            <span className="block text-[15px] font-semibold">{life.crew.boss} · {L === "uk" ? "розряд" : "rank"} {life.crew.rank + 1}</span>
            <span className="block text-[12px] text-black/55">{life.crew.a} · {life.crew.b}</span>
          </button>
        ) : null}
        <div className="grid grid-cols-3 gap-2">
          <MenuRow title={ui(L, "work")} detail={jobLine} onClick={onWork} />
          <MenuRow title={ui(L, "studyTab")} detail={life.job === "student" ? majorName(life.major, L) : tongues} onClick={onStudy} />
          <MenuRow title={ui(L, "people")} detail={L === "uk" ? `${life.people.filter((p) => p.alive).length} поруч` : `${life.people.filter((p) => p.alive).length} with you`} onClick={onPeople} />
          <MenuRow title={ui(L, "do")} detail={life.league ? `${life.league.pts} ${L === "uk" ? "оч." : "pts"} · ${life.league.form}%` : (L === "uk" ? "Спорт, вулиця" : "Sports, the street")} onClick={onDo} />
          <MenuRow title={L === "uk" ? "Дім" : "Home"} detail={life.transit ? (L === "uk" ? "Ви в дорозі" : "You are on the road") : `${moneyText(life, life.player.money)}`} onClick={onPlace} />
          <MenuRow title={L === "uk" ? "Бюджет" : "Budget"} detail={(life.debt ?? 0) > 0 ? `${L === "uk" ? "Борг" : "Debt"} ${moneyText(life, life.debt ?? 0)}` : `${L === "uk" ? "Їжа" : "Food"} ${moneyText(life, foodBill(life))}`} onClick={onBudget} />
          <MenuRow title={L === "uk" ? "Роки" : "Years"} detail={(life.years ?? []).length ? String((life.years ?? [])[life.years!.length - 1].year) : (L === "uk" ? "Стрічка життя" : "The life ribbon")} onClick={onYears} />
          {occupied(life) || life.place === "Russia" ? (
            <MenuRow title={ui(L, "occupation")} detail={L === "uk" ? "Паспорт, протест" : "Passport, protest"} onClick={onOccupy} hot />
          ) : null}
        </div>
        <h2 className="mt-3 text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "recent")}</h2>
        <ul className="mt-2 space-y-2">
          {life.log.slice(0, 6).map((line, i) => (
            <li key={`${line.year}-${line.month}-${i}`} className="rounded-2xl bg-white px-4 py-3 text-[15px] leading-relaxed shadow-sm">
              <span className="mr-2 text-xs font-semibold text-[#0057B8]">{monthName(line.month || 1, L)} {line.year}</span>
              {textOf(L, line)}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function MenuRow({ title, detail, onClick, hot = false }: { title: string; detail: string; onClick: () => void; hot?: boolean }) {
  return (
    <button type="button" className={`min-w-0 rounded-2xl px-2.5 py-2 text-left shadow-sm active:scale-[0.98] ${hot ? "bg-[#FFD500] text-[#0b2d5c]" : "bg-white"}`} onClick={onClick}>
      <span className="block truncate text-[14px] font-semibold leading-tight">{title}</span>
      <span className={`mt-0.5 line-clamp-2 text-[11px] leading-snug ${hot ? "text-[#0b2d5c]/70" : "text-black/50"}`}>{detail}</span>
    </button>
  );
}

function OccScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const age = life.player.age;
  const pass = (life.place === "Donetsk" && life.year >= 2015) || life.place === "Russia";
  const occ = occupied(life);
  const rows: { id: string; title: string; detail: string; show: boolean }[] = [
    { id: "passport", show: pass, title: L === "uk" ? "Взяти російський паспорт" : "Take a Russian passport", detail: L === "uk" ? "Українське ви більше не показуєте. На схід легше. На захід важче." : "You stop showing the Ukrainian one. East gets easier. West gets harder." },
    { id: "both", show: pass, title: L === "uk" ? "Взяти російський і сховати український" : "Take the Russian one and hide the Ukrainian", detail: L === "uk" ? "Якщо знайдуть обидва, прізвище запишуть." : "If both are found, your name is written down." },
    { id: "keepua", show: true, title: L === "uk" ? "Лишити лише українське" : "Keep only the Ukrainian passport", detail: L === "uk" ? "На захід це те, що в них питають." : "Going west, this is what they ask for." },
    { id: "protest", show: occ && age >= 14, title: L === "uk" ? "Вийти на протест" : "Go to a protest", detail: L === "uk" ? "Площа. Камери. Можуть вдарити." : "The square. Cameras. They can hit you." },
    { id: "refusevote", show: occ && age >= 18, title: L === "uk" ? "Не йти на голосування" : "Stay away from the poll", detail: L === "uk" ? "Папір уже позначений до вас. Не приходити — теж відповідь." : "The paper is marked before you arrive. Not going is also an answer." },
    { id: "vote", show: occ && age >= 18, title: L === "uk" ? "Проголосувати, як кажуть" : "Vote the way they tell you", detail: L === "uk" ? "Дають трохи грошей. Знайомі бачать чергу." : "They pay a little. People you know see the queue." },
    { id: "summons", show: occ && life.player.gender === "man" && age >= 18 && age <= 60, title: L === "uk" ? "Порвати повістку" : "Tear up the summons", detail: L === "uk" ? "Вони можуть надрукувати ще одну." : "They can print another one." },
    { id: "hide", show: occ && age >= 16, title: L === "uk" ? "Сховати сусіда на ніч" : "Hide a neighbour for the night", detail: L === "uk" ? "Кімната, з якої не видно вулиці." : "The room that does not face the street." },
    { id: "curfew", show: occ, title: L === "uk" ? "Сидіти вдома після години" : "Keep the curfew", detail: L === "uk" ? "Вулиця після години не ваша." : "After the hour the street is not yours." },
    { id: "aid", show: occ, title: L === "uk" ? "Стати в чергу за допомогою" : "Queue for aid", detail: L === "uk" ? "Їжа, якщо вона ще є." : "Food, if any is left." },
    { id: "bribe", show: pass, title: L === "uk" ? "Дати на блокпосту" : "Pay the checkpoint", detail: L === "uk" ? "Сумку пропускають. Це не послуга." : "The bag goes through. It is not a favour." },
    { id: "quiet", show: occ && age >= 10, title: L === "uk" ? "Говорити так, як блокпост" : "Speak the way the checkpoint does", detail: L === "uk" ? "Розмова лишається короткою." : "The conversation stays short." },
    { id: "ukrainian", show: occ && age >= 10, title: L === "uk" ? "Говорити українською на людях" : "Speak Ukrainian in public", detail: L === "uk" ? "Хтось відповість. Хтось запише." : "Someone answers. Someone writes it down." },
  ];
  return (
    <Sub title={ui(L, "occupation")} onBack={onBack}>
      <p className="text-sm leading-relaxed text-black/60">
        {occ
          ? (L === "uk" ? "Донецьк під окупацією. Ці вибори мають ціну." : "Donetsk is under occupation. These choices have a price.")
          : life.place === "Russia"
            ? (L === "uk" ? "Ви в Росії. Паспорт тут видають. Протесту на донецькій площі звідси немає." : "You are in Russia. They will issue the passport. There is no Donetsk square from here.")
            : (L === "uk" ? "Тут цього офісу немає." : "That office is not on this street.")}
      </p>
      <div className="mt-3 space-y-2">
        {rows.filter((r) => r.show).map((r) => (
          <button key={r.id} type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm active:scale-[0.99]" onClick={() => onLife((s) => occupy(s, r.id))}>
            <span className="block text-[16px] font-semibold">{r.title}</span>
            <span className="block text-sm text-black/50">{r.detail}</span>
          </button>
        ))}
      </div>
    </Sub>
  );
}
function StudyScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const studyActs = ACTIVITIES.filter((a) => a.group === "study" && fitsAge(a.id, life.player.age));
  return (
    <Sub title={ui(L, "studyTab")} onBack={onBack}>
      <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{ui(L, "course")}</h2>
      {life.university && life.major ? <p className="mt-1 text-[16px]">{ui(L, "finishedDegree")}: {majorName(life.major, L)}</p> : null}
      {life.job === "student" ? (
        <p className="mt-1 text-[16px]">{ui(L, "studyingNow")}: {majorName(life.major, L)}. {Math.min(48, life.jobMonths)}/48</p>
      ) : <p className="mt-1 text-sm text-black/55">{life.player.age < 17 ? (L === "uk" ? "Університет — з 17. Доти це школа." : "University is from 17. Until then, school.") : ui(L, "pickCourse")}</p>}
      {life.job === "student" ? <button className="mt-2 text-sm text-[#8c3b32]" onClick={() => onLife(dropStudies)}>{ui(L, "dropCourse")}</button> : null}
      {life.player.age >= 17 && !life.university ? (
        <div className="mt-3 space-y-2">
          {MAJORS.map((m) => (
            <button key={m.id} type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={() => onLife((s) => enroll(s, m.id))}>
              <span className="block text-[16px]">{L === "uk" ? m.uk : m.en}{life.major === m.id && life.job === "student" ? ` · ${ui(L, "current")}` : ""}</span>
              <span className="block text-sm text-black/55">{L === "uk" ? m.buk : m.ben}</span>
              <span className="block text-sm font-semibold text-[#0057B8]">{L === "uk" ? "Навчання щовересня" : "Tuition each September"}: {moneyText(life, price(life, m.id === "medicine" ? 3.5 : 2.2))}</span>
              <span className="block text-xs text-black/45">{ui(L, "needsSmarts")} {m.smarts}</span>
            </button>
          ))}
        </div>
      ) : null}
      {life.schoolClass && life.player.age < 18 ? (
        <div className="mt-4 rounded-2xl bg-white px-4 py-3 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0057B8]">{L === "uk" ? "Клас" : "The class"}</p>
          <p className="mt-1 text-[16px]">{life.schoolClass.teacher}</p>
          <p className="text-sm text-black/60">{L === "uk" ? "Мова уроку" : "The lesson"}: {life.schoolClass.lang === "ru" ? (L === "uk" ? "російська" : "Russian") : (L === "uk" ? "українська" : "Ukrainian")} · {L === "uk" ? "оцінка" : "mark"} {life.schoolClass.mark}/12{life.schoolClass.failed ? ` · ${L === "uk" ? "другорічництво" : "repeated"} ${life.schoolClass.failed}` : ""}</p>
          <ul className="mt-2 space-y-1">
            {life.schoolClass.mates.map((m) => (
              <li key={m.id} className="text-sm leading-snug">
                {m.first} {m.last} · {m.mark}/12{m.friend ? (L === "uk" ? " · друг" : " · a friend") : ""}{m.left ? (L === "uk" ? " · виїхав" : " · left") : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {life.uniClass ? (
        <div className="mt-4 rounded-2xl bg-white px-4 py-3 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0057B8]">{L === "uk" ? "Курс" : "The course"}</p>
          <p className="mt-1 text-[16px]">{life.uniClass.dorm ? (L === "uk" ? "Гуртожиток" : "The dorm") : (L === "uk" ? "З дому" : "From home")} · {life.uniClass.mark}%</p>
          <p className="text-sm text-black/60">{life.uniClass.recognized && life.uniCounts !== false ? (L === "uk" ? "Диплом іще може рахуватися." : "This diploma can still count.") : (L === "uk" ? "За виїздом цей диплом можуть не зарахувати." : "Once you leave, this diploma may not count.")}</p>
          <ul className="mt-2 space-y-1">
            {life.uniClass.mates.map((m) => (
              <li key={m.id} className="text-sm">{m.first} {m.last}{m.left ? (L === "uk" ? " · виїхав" : " · left") : ""}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{ui(L, "tongues")}</h2>
      <p className="mt-1 text-sm text-black/55">{L === "uk" ? "Один урок на мову на рік. Плюс випадкові 10–20%. Рівні: кілька слів, початковий, базовий, середній, розмовний, просунутий, майже вільно, вільно." : "One lesson per language each year. A random 10–20%. Levels run from a few words up to fluent. It does not skip."}</p>
      {(() => {
        const local = localTongue(life.place, life.year);
        const pct = (life.languages ?? ["ru"]).includes(local) ? 100 : (life.langProgress?.[local] ?? 0);
        const studied = (life.langYear?.[local] ?? 0) === life.year && pct < 100;
        return (
          <button type="button" disabled={studied || pct >= 100} className="mt-2 w-full rounded-2xl bg-[#0057B8] px-4 py-3 text-left text-white shadow-sm disabled:opacity-60" onClick={() => onLife((s) => studyLanguage(s, local))}>
            <span className="block text-[16px] font-semibold">{L === "uk" ? `Вчити місцеву мову: ${tongueName(local, L)}` : `Learn the local language: ${tongueName(local, L)}`}</span>
            <span className="block text-sm text-white/80">{langLevel(pct, L)} · {pct}%{studied ? (L === "uk" ? ` · вже у ${life.year}, знову у ${life.year + 1}` : ` · studied in ${life.year}, again in ${life.year + 1}`) : pct >= 100 ? (L === "uk" ? " · вільно" : " · fluent") : (L === "uk" ? " · один раз цього року" : " · once this year")}</span>
          </button>
        );
      })()}
      <div className="mt-2 space-y-2">
        {TONGUES.map((t) => {
          const known = (life.languages ?? ["ru"]).includes(t.id) || (life.langProgress?.[t.id] ?? 0) >= 100;
          const pct = known ? 100 : (life.langProgress?.[t.id] ?? 0);
          const studied = (life.langYear?.[t.id] ?? 0) === life.year;
          return (
            <div key={t.id} className="rounded-2xl bg-white px-4 py-3 shadow-sm">
              <p className="text-[16px]">{tongueName(t.id, L)} · {langLevel(pct, L)} · {pct}%</p>
              {known ? <p className="text-sm text-[#0057B8]">{L === "uk" ? "Вільно." : "Fluent."}</p> : studied ? (
                <p className="text-sm text-black/50">{L === "uk" ? `Вже вчили у ${life.year}. Знову у ${life.year + 1}.` : `Studied in ${life.year}. Again in ${life.year + 1}.`}</p>
              ) : (
                <button className="mt-1 text-sm font-semibold text-[#0057B8]" onClick={() => onLife((s) => studyLanguage(s, t.id))}>{ui(L, "learn")}</button>
              )}
            </div>
          );
        })}
      </div>
      <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "mind")}</h2>
      <div className="mt-2 space-y-2">
        {studyActs.map((a) => (
          <button key={a.id} type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={() => onLife((s) => act(s, a.id))}>
            <span className="block text-[16px]">{L === "uk" ? a.uk : a.en}</span>
            <span className="block text-sm text-black/50">{L === "uk" ? a.duk : a.den}</span>
          </button>
        ))}
      </div>
    </Sub>
  );
}

function JobScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const open = jobsOpen(life);
  const student = life.job === "student";
  const part = open.filter((j) => PART_TIME.includes(j.id));
  const civil = open.filter((j) => !PART_TIME.includes(j.id) && j.needs !== "ua-force" && j.needs !== "occ-force");
  const military = open.filter((j) => j.needs === "ua-force" || j.needs === "occ-force");
  const side = life.sideJob && life.sideJob !== "none" ? life.sideJob : "none";
  const available = civil.filter((j) => !j.edu && j.needs !== "uni");
  const educated = civil.filter((j) => j.edu || j.needs === "uni");
  const list = (jobs: typeof civil, partTime = false) => (
    <div className="mt-2 space-y-2">{jobs.map((job) => <JobRow key={job.id} life={life} job={job} onLife={onLife} part={partTime} />)}</div>
  );
  return (
    <Sub title={ui(L, "work")} onBack={onBack}>
      <p className="text-sm leading-relaxed text-black/65">
        {life.player.age < 6 ? ui(L, "childJob") : life.player.age < 13 ? ui(L, "schoolJob") : life.player.age < 18 ? ui(L, "partTimeTeen") : null}
        {life.player.age >= 13 ? (life.job === "none" ? ui(L, "noJob") : life.job === "student"
          ? `${ui(L, "studyingNow")}: ${majorName(life.major, L)}. ${side === "none" ? ui(L, "noSide") : `${ui(L, "partTime")}: ${jobName(side, L, life.player.gender)} · ${moneyText(life, Math.round(sidePayOf(life) / 12))} ${ui(L, "month")}`}`
          : life.job === "school"
            ? `${ui(L, "schoolJob")} ${side === "none" ? ui(L, "noSide") : `${ui(L, "partTime")}: ${jobName(side, L, life.player.gender)} · ${moneyText(life, Math.round(sidePayOf(life) / 12))} ${ui(L, "month")}`}`
            : `${jobName(life.job, L, life.player.gender)} · ${life.jobYears} · ${moneyText(life, salaryOf(life))} ${ui(L, "year")}`) : ""}
        {life.player.age >= 18 ? `. ${ui(L, "paidIn")} ${currency(life)}. ${life.place === "Donetsk" && life.year >= 2015 ? ui(L, "rubleNote") : ""}` : ""}
      </p>
      {life.crew && ((life.job !== "none" && life.job !== "school" && life.job !== "student" && life.job !== "child") || (life.sideJob && life.sideJob !== "none")) ? (
        <div className="mt-3 rounded-2xl bg-white px-4 py-3 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0057B8]">{L === "uk" ? "Зміна" : "The shift"}</p>
          <p className="mt-1 text-[16px]">{L === "uk" ? "Начальник" : "Boss"}: {life.crew.boss}</p>
          <p className="text-sm text-black/60">{life.crew.a} · {life.crew.b}</p>
          <p className="text-sm text-black/60">{L === "uk" ? "Розряд" : "Rank"} {life.crew.rank + 1}. {L === "uk" ? "Зарплата вже з розрядом." : "The wage already includes the rank."}</p>
          <div className="mt-2 grid grid-cols-1 gap-2">
            <button type="button" className="rounded-2xl bg-[#eef3fa] px-3 py-2 text-left text-[15px] font-semibold" onClick={() => onLife((s) => jobShift(s, "late"))}>{L === "uk" ? "Запізнитись" : "Be late"}</button>
            <button type="button" className="rounded-2xl bg-[#eef3fa] px-3 py-2 text-left text-[15px] font-semibold" onClick={() => onLife((s) => jobShift(s, "meet"))}>{L === "uk" ? "Відмовитись від політичних зборів" : "Refuse the political meeting"}</button>
            <button type="button" className="rounded-2xl bg-[#eef3fa] px-3 py-2 text-left text-[15px] font-semibold" onClick={() => onLife((s) => jobShift(s, "raise"))}>{L === "uk" ? "Просити підвищення" : "Ask for a raise"}</button>
          </div>
        </div>
      ) : null}
      <p className="mt-2 text-sm text-black/55">{L === "uk" ? "Співбесіда — три питання. Усі три правильні відповіді, інакше не беруть." : "The interview is three questions. All three have to be the right answer, or they do not hire you."}</p>
      {life.job !== "none" && life.job !== "student" && life.job !== "school" && life.job !== "child" ? <button className="mt-3 text-sm text-[#8c3b32]" onClick={() => onLife(quitJob)}>{ui(L, "quit")}</button> : null}
      {student && side !== "none" ? <button className="mt-3 block text-sm text-[#8c3b32]" onClick={() => onLife(quitSide)}>{ui(L, "quitSide")}</button> : null}
      {student || life.player.age < 18 ? (
        <>
          <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{ui(L, "partTime")}</h2>
          <p className="mt-1 text-sm text-black/55">{ui(L, "partTimeNote")}</p>
          {list(part, true)}
        </>
      ) : (
        <>
          <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{L === "uk" ? "Доступні" : "Available"}</h2>
          <p className="mt-1 text-sm text-black/55">{L === "uk" ? "Без диплома. Спершу співбесіда." : "No degree. The interview comes first."}</p>
          {list(available)}
          <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{L === "uk" ? "Потрібна освіта" : "Requires education"}</h2>
          <p className="mt-1 text-sm text-black/55">{L === "uk" ? "Диплом має збігатися. Без нього співбесіди не буде." : "The degree has to match. Without it there is no interview."}</p>
          {list(educated)}
        </>
      )}
      {military.length ? (
        <>
          <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{ui(L, "mil")}</h2>
          <p className="mt-1 text-sm text-black/55">{ui(L, "milNote")}</p>
          <div className="mt-2 space-y-2">{military.map((job) => <JobRow key={job.id} life={life} job={job} onLife={onLife} />)}</div>
        </>
      ) : null}
    </Sub>
  );
}

function PlaceScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const owned = PROPERTIES.find((p) => p.id === life.property);
  const home = life.home === "owned" && owned
    ? `${L === "uk" ? owned.uk : owned.en} · ${hereName(life, L)}`
    : life.home === "room" ? `${ui(L, "rentRoom")} ${moneyText(life, rentOf(life))} ${ui(L, "perYearTaken")}` : ui(L, "nowhere");
  const sizeWord = (s: string) => L === "uk" ? (s === "small" ? "мале" : s === "large" ? "велике" : "середнє") : s;
  const eraWord = (s: string) => L === "uk" ? (s === "modern" ? "нове" : "старе") : s;
  const kindWord = (s: string) => L === "uk" ? (s === "house" ? "будинок" : s === "penthouse" ? "пентхаус" : "квартира") : s;
  return (
    <Sub title={L === "uk" ? "Тека" : "The folder"} onBack={onBack}>
      <h2 className="text-xs font-semibold uppercase tracking-wider text-black/40">{L === "uk" ? "Тека" : "The folder"}</h2>
      <p className="mt-1 text-sm leading-relaxed text-black/55">{L === "uk" ? "Папери — це речі, не перемикач. Виїзд, робота, лікарня і університет перевіряють теку. Сховати можна. Відновити — за гроші, і в окупації відмовляють частіше. Збір лишається." : "Papers are objects, not a switch. Leaving, a job, the hospital, and a university place check the folder. You can hide one. Replacing one costs money, and under occupation they refuse more often. The fee stays."}</p>
      {life.transit ? <p className="mt-2 text-sm font-semibold text-[#8c3b32]">{L === "uk" ? "Ви між містами. Зарплати немає, поки дорога не скінчиться." : "You are between places. There is no wage until the road ends."}</p> : null}
      <div className="mt-2 space-y-2">
        {PAPERS.map((paper) => {
          const state = paperState(life, paper.id);
          const fee = replaceFee(life, paper.id);
          const name = L === "uk" ? paper.uk : paper.en;
          return (
            <div key={paper.id} className="rounded-2xl bg-white px-4 py-3 shadow-sm">
              <p className="text-[16px] font-semibold">{name}</p>
              <p className="text-sm text-black/55">{paperWord(state, L)}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {state === "held" ? <button type="button" className="rounded-full bg-[#eef3fa] px-3 py-1.5 text-sm font-semibold text-[#0057B8]" onClick={() => onLife((s) => folderAct(s, paper.id, "hide"))}>{L === "uk" ? "Сховати" : "Hide"}</button> : null}
                {state === "hidden" ? <button type="button" className="rounded-full bg-[#eef3fa] px-3 py-1.5 text-sm font-semibold text-[#0057B8]" onClick={() => onLife((s) => folderAct(s, paper.id, "show"))}>{L === "uk" ? "Покласти назад" : "Put it back"}</button> : null}
                {state !== "held" && state !== "hidden" ? <button type="button" className="rounded-full bg-[#eef3fa] px-3 py-1.5 text-sm font-semibold text-[#0057B8]" onClick={() => onLife((s) => folderAct(s, paper.id, "replace"))}>{L === "uk" ? "Відновити" : "Replace"} · {moneyText(life, fee)}</button> : null}
              </div>
            </div>
          );
        })}
      </div>
      <h2 className="mt-5 text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "home")}</h2>
      <p className="mt-1 text-[16px] leading-relaxed">{home}</p>
      <p className="text-sm text-black/50">{hereName(life, L)}</p>
      {life.home === "owned" && owned ? (
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
          <HouseArt kind={owned.kind} era={owned.era} />
          <div>
            <p className="font-semibold">{L === "uk" ? owned.uk : owned.en}</p>
            <p className="text-sm text-black/55">{owned.beds} {L === "uk" ? "кімн." : owned.beds === 1 ? "bedroom" : "bedrooms"} · {sizeWord(owned.size)} · {eraWord(owned.era)}</p>
          </div>
        </div>
      ) : null}
      <p className="mt-2 text-[16px]">{life.car ? ui(L, "haveCar") : ui(L, "noCar")}</p>
      <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "citizen")}</h2>
      <p className="mt-1 text-[15px]">{citizenList(life).map((n) => nationLabel(n, L)).join(", ") || (L === "uk" ? "Немає" : "None")}</p>
      <p className="text-[15px]">{life.flagged ? ui(L, "flagged") : ui(L, "clear")}</p>
      {nationHere(life.place) !== "ua" ? (
        <div className="mt-2">
          <Row
            title={L === "uk" ? `Подати на громадянство: ${nationLabel(nationHere(life.place), L)}` : `Apply for ${nationLabel(nationHere(life.place), L)} citizenship`}
            detail={L === "uk"
              ? `Ви тут ${life.residentCountry === nationHere(life.place) ? life.residentMonths ?? 0 : 0} міс. Збір ${moneyText(life, price(life, 1.4))}. Треба мова країни. Можуть відмовити.`
              : `You have been here ${life.residentCountry === nationHere(life.place) ? life.residentMonths ?? 0 : 0} months. Fee ${moneyText(life, price(life, 1.4))}. You need the local language. They can refuse.`}
            onClick={() => onLife((s) => applyCitizenship(s))}
          />
        </div>
      ) : <p className="mt-1 text-sm text-black/50">{L === "uk" ? "Громадянство іншої країни — після того, як ви там поживете." : "Citizenship of another country comes after you have lived there."}</p>}
      <div className="mt-2 space-y-2">
        <Row title={ui(L, "onlyUa")} detail={L === "uk" ? "Лише українське. На захід це допомагає." : "Ukrainian only. It helps going west."} onClick={() => onLife((s) => setPapers(s, "ua"))} />
        <Row title={ui(L, "takeRussian")} detail={L === "uk" ? "В окупації або в Росії. Українське ви більше не показуєте." : "In the occupation, or in Russia. You stop showing the Ukrainian one."} onClick={() => onLife((s) => setPapers(s, "ru"))} />
        <Row title={ui(L, "holdBoth")} detail={L === "uk" ? "Небезпечно. Якщо знайдуть обидва, прізвище запишуть." : "Dangerous. If both are found, your name is written down."} onClick={() => onLife((s) => setPapers(s, "both"))} />
      </div>
      <h2 className="mt-5 text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "license")}</h2>
      <p className="mt-1 text-[15px]">{life.license ? ui(L, "hasLicense") : ui(L, "noLicense")}</p>
      {!life.license ? <div className="mt-2"><Row title={ui(L, "getLicense")} detail={L === "uk" ? `З 18. ${moneyText(life, price(life, 1.5))}. Можна провалити, і гроші не повертають.` : `From 18. ${moneyText(life, price(life, 1.5))}. You can fail, and the money is not returned.`} onClick={() => onLife((s) => sitLicense(s))} /></div> : null}
      <p className="mt-3 text-sm text-black/50">{ui(L, "moneyNote")}</p>
      <div className="mt-3 space-y-2">
        {life.home === "none" ? <Row title={`${L === "uk" ? "Винайняти кімнату" : "Rent a room"} (${moneyText(life, price(life, 1.1))})`} detail={L === "uk" ? "Застава, потім оренда щомісяця." : "A deposit, then rent each month."} onClick={() => onLife((s) => buy(s, "room"))} /> : null}
        {life.home !== "owned" ? PROPERTIES.map((p) => (
          <button key={p.id} type="button" className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-sm active:scale-[0.99]" onClick={() => onLife((s) => buy(s, `home:${p.id}`))}>
            <HouseArt kind={p.kind} era={p.era} />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">{L === "uk" ? p.uk : p.en}</span>
              <span className="block text-[12px] text-black/50">{p.beds} {L === "uk" ? "кімн." : p.beds === 1 ? "bedroom" : "bedrooms"} · {kindWord(p.kind)} · {sizeWord(p.size)} · {eraWord(p.era)}</span>
              <span className="block text-[13px] font-semibold text-[#0057B8]">{moneyText(life, propertyPrice(life, p.id))}</span>
            </span>
          </button>
        )) : <Row title={L === "uk" ? "Продати житло" : "Sell it"} detail={life.place === "Donetsk" && life.year >= 2015 ? (L === "uk" ? "В окупації дадуть менше, ніж ви заплатили." : "Under occupation it will not fetch what you paid.") : (L === "uk" ? "Знову винайматимете кімнату." : "You go back to renting a room.")} onClick={() => onLife((s) => buy(s, "sell-flat"))} />}
        {!life.car ? <Row title={`${L === "uk" ? "Купити стару машину" : "Buy a used car"} (${moneyText(life, price(life, 9))})`} detail={L === "uk" ? "Ціна від місцевої зарплати. Трохи допомагає на дорозі." : "Priced from a local wage. Helps a little on the road."} onClick={() => onLife((s) => buy(s, "car"))} /> : <Row title={`${L === "uk" ? "Продати машину" : "Sell the car"} (${moneyText(life, price(life, 4))})`} detail={L === "uk" ? "Далі пішки." : "You will walk."} onClick={() => onLife((s) => buy(s, "sell-car"))} />}
      </div>
    </Sub>
  );
}

function PeopleScreen({ life, onBack, onOpen, onLife }: { life: Life; onBack: () => void; onOpen: (id: string) => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const [moreFamily, setMoreFamily] = useState(false);
  const row = (p: Person) => (
    <button key={p.id} className="flex w-full items-center gap-3 rounded-2xl bg-white px-3 py-3 text-left shadow-sm" onClick={() => onOpen(p.id)}>
      <Face {...lookOf(p)} size={56} />
      <span>
        <span className="block text-[16px]">{p.first} {p.last}{p.taken ? ` · ${ui(L, "taken")}` : ""}{!p.alive ? ` · ${ui(L, "dead")}` : ""}</span>
        <span className="block text-sm text-black/50">{relationLabel(p, L)} · {nationLabel(nationOf(p, life), L)} · {livesIn(p, L)} · {p.age} · {personWork(p.job, L, p.gender, p.age)}</span>
      </span>
    </button>
  );
  const groups: { label: string; people: Person[] }[] = [
    { label: L === "uk" ? "Дім" : "Home", people: life.people.filter((p) => p.alive && ["spouse", "engaged", "child"].includes(p.relation)) },
    { label: L === "uk" ? "Батьки і брати" : "Parents and siblings", people: life.people.filter((p) => p.alive && (p.relation === "parent" || p.relation === "sibling")) },
    { label: ui(L, "seeing"), people: life.people.filter((p) => p.relation === "dating") },
    { label: ui(L, "friends"), people: life.people.filter((p) => p.relation === "friend" && p.alive) },
    { label: ui(L, "past"), people: life.people.filter((p) => p.relation === "ex" || !p.alive) },
  ];
  const extended = life.people.filter((p) => p.alive && ["stepparent", "grandparent", "relative"].includes(p.relation));
  return (
    <Sub title={ui(L, "people")} onBack={onBack}>
      <button type="button" className="mb-3 w-full rounded-2xl bg-[#0057B8] px-4 py-3 text-left text-[16px] font-semibold text-white" onClick={() => onLife((s) => act(s, "befriend"))}>{L === "uk" ? "Шукати друга" : "Look for a friend"}</button>
      {life.people.length === 0 ? <p className="text-[16px] leading-relaxed">{ui(L, "nobody")}</p> : null}
      {groups.map((g) => g.people.length ? (
        <div key={g.label} className="mt-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-black/40">{g.label}</h2>
          <div className="mt-2 space-y-2">{g.people.map(row)}</div>
          {g.label === (L === "uk" ? "Батьки і брати" : "Parents and siblings") && extended.length ? (
            <div className="mt-2">
              <button type="button" className="text-sm font-semibold text-[#0057B8]" onClick={() => setMoreFamily((v) => !v)}>
                {moreFamily ? (L === "uk" ? "Сховати родину" : "Hide family") : (L === "uk" ? `Ще родина (${extended.length})` : `More family (${extended.length})`)}
              </button>
              {moreFamily ? <div className="mt-2 space-y-2">{extended.map(row)}</div> : null}
            </div>
          ) : null}
        </div>
      ) : null)}
      {!groups.some((g) => g.label.startsWith(L === "uk" ? "Батьки" : "Parents") && g.people.length) && extended.length ? (
        <div className="mt-4">
          <button type="button" className="text-sm font-semibold text-[#0057B8]" onClick={() => setMoreFamily((v) => !v)}>
            {moreFamily ? (L === "uk" ? "Сховати родину" : "Hide family") : (L === "uk" ? `Ще родина (${extended.length})` : `More family (${extended.length})`)}
          </button>
          {moreFamily ? <div className="mt-2 space-y-2">{extended.map(row)}</div> : null}
        </div>
      ) : null}
    </Sub>
  );
}

function PersonScreen({ life, person, onBack, onLife, onPlayed }: { life: Life; person: Person; onBack: () => void; onLife: (fn: (s: Life) => Life) => void; onPlayed: () => void }) {
  const L = life.lang;
  const fresh = life.people.find((p) => p.id === person.id) ?? person;
  const bothMen = life.player.gender === "man" && fresh.gender === "man";
  const actions: { id: string; label: string; show: boolean }[] = [
    { id: "time", label: ui(L, "spend"), show: fresh.alive && !fresh.taken },
    { id: "night", label: L === "uk" ? "Побачення — спершу місце і ціна" : "A night out — the place, then the price", show: fresh.alive && !fresh.taken && (fresh.relation === "dating" || fresh.relation === "engaged" || fresh.relation === "spouse") },
    { id: "close", label: ui(L, "beClose"), show: fresh.alive && !fresh.taken && (fresh.relation === "dating" || fresh.relation === "engaged" || fresh.relation === "spouse") },
    { id: "gift", label: `${ui(L, "gift")} (${moneyText(life, price(life, 0.55))})`, show: fresh.alive && !fresh.taken && fresh.relation !== "child" },
    { id: "compliment", label: ui(L, "compliment"), show: fresh.alive && !fresh.taken && fresh.relation !== "child" },
    { id: "ask", label: ui(L, "ask"), show: fresh.alive && (fresh.relation === "friend" || fresh.relation === "ex") && interested(life, fresh.gender) },
    { id: "propose", label: ui(L, "propose"), show: fresh.alive && fresh.relation === "dating" && !spouse(life) && !engagedTo(life) },
    { id: "marry", label: `${ui(L, "marry")} · ${moneyText(life, price(life, 2.2))} / ${moneyText(life, price(life, 5.5))}`, show: fresh.alive && fresh.relation === "engaged" },
    { id: "move", label: ui(L, "moveIn"), show: fresh.alive && (fresh.relation === "dating" || fresh.relation === "engaged") && !fresh.together },
    { id: "baby", label: bothMen ? ui(L, "adopt") : ui(L, "baby"), show: fresh.alive && life.player.age >= 16 && fresh.age >= 16 && (fresh.relation === "dating" || fresh.relation === "engaged" || fresh.relation === "spouse") },
    { id: "sex", label: L === "uk" ? "Секс" : "Have sex", show: fresh.alive && !fresh.taken && life.player.age >= 16 && fresh.age >= 16 && (fresh.relation === "dating" || fresh.relation === "engaged" || fresh.relation === "spouse") },
    { id: "askbc", label: L === "uk" ? "Контрацепція" : "Birth control", show: fresh.alive && !fresh.taken && (fresh.relation === "dating" || fresh.relation === "engaged" || fresh.relation === "spouse") && (life.player.gender === "woman" || fresh.gender === "woman") && life.player.age >= 12 },
    { id: "adoptme", label: L === "uk" ? "Попросити про усиновлення" : "Ask to be adopted", show: fresh.alive && !fresh.taken && fresh.relation === "stepparent" && life.player.age < 18 },
    { id: "teach", label: ui(L, "teachChild"), show: fresh.alive && !fresh.taken && fresh.relation === "child" && fresh.age >= 4 },
    { id: "comfort", label: ui(L, "comfort"), show: fresh.alive && !fresh.taken && (fresh.relation === "child" || fresh.relation === "sibling" || fresh.relation === "spouse" || fresh.relation === "engaged" || fresh.relation === "dating" || fresh.relation === "parent") },
    { id: "apologise", label: ui(L, "apologise"), show: fresh.alive && !fresh.taken && fresh.love < 60 && fresh.relation !== "child" },
    { id: "argue", label: ui(L, "argue"), show: fresh.alive && !fresh.taken && fresh.relation !== "child" },
    { id: "split", label: fresh.relation === "spouse" ? ui(L, "separate") : fresh.relation === "engaged" ? ui(L, "callOff") : ui(L, "split"), show: fresh.alive && (fresh.relation === "dating" || fresh.relation === "engaged" || fresh.relation === "spouse" || fresh.relation === "friend") },
    { id: "talk", label: ui(L, "talk"), show: fresh.alive && !fresh.taken },
    { id: "call", label: ui(L, "callThem"), show: fresh.alive && !fresh.taken && fresh.age >= 8 && life.player.age >= 8 },
    { id: "walk", label: ui(L, "walkThem"), show: fresh.alive && !fresh.taken && fresh.age >= 6 && life.player.age >= 6 },
    { id: "flirt", label: ui(L, "flirt"), show: fresh.alive && !fresh.taken && life.player.age >= 10 && fresh.age >= 10 && (life.player.age >= 16 || fresh.age < 18) && !["child", "parent", "stepparent", "grandparent", "sibling", "relative"].includes(fresh.relation) && interested(life, fresh.gender) },
    { id: "lend", label: ui(L, "lend"), show: fresh.alive && !fresh.taken && life.player.age >= 16 && fresh.relation !== "child" },
    { id: "askmoney", label: ui(L, "askMoney"), show: fresh.alive && !fresh.taken && life.player.age >= 13 && fresh.age >= 18 },
    { id: "playkid", label: ui(L, "playKid"), show: fresh.alive && !fresh.taken && (fresh.age < 14 || life.player.age < 14) && (fresh.relation === "child" || fresh.relation === "sibling" || fresh.relation === "parent") },
    { id: "studywith", label: ui(L, "studyWith"), show: fresh.alive && !fresh.taken && fresh.age >= 6 && fresh.age <= 22 && (fresh.relation === "sibling" || fresh.relation === "child") },
    { id: "insult", label: ui(L, "insult"), show: fresh.alive && !fresh.taken && fresh.relation !== "child" && life.player.age >= 10 },
    { id: "search", label: `${ui(L, "search")} (${moneyText(life, 15000)})`, show: fresh.taken && fresh.alive },
  ];
  return (
    <Sub title={fresh.first} onBack={onBack}>
      <div className="flex items-center gap-3">
        <Face {...lookOf(fresh)} size={96} />
        <div>
          <p className="font-serif text-2xl leading-tight">{fresh.first} {fresh.last}</p>
          <p className="text-sm text-black/55">{relationLabel(fresh, L)} · {fresh.age} · {personWork(fresh.job, L, fresh.gender, fresh.age)}</p>
          <p className="text-sm font-semibold text-[#0057B8]">{ui(L, "nationality")}: {nationLabel(nationOf(fresh, life), L)}</p>
          <p className="text-sm text-black/70">{L === "uk" ? "Живе" : "Lives in"}: {livesIn(fresh, L)}{(fresh.city || fresh.place || life.city) !== (life.city || life.place) ? (L === "uk" ? " · не з вами" : " · not with you") : ""}</p>
          <p className="text-sm text-black/55">{ui(L, "met")} {fresh.met} · {personWork(fresh.job, L, fresh.gender, fresh.age)}</p>
          {(fresh.grudge ?? []).length ? <p className="text-sm text-[#8c3b32]">{L === "uk" ? "Пам'ятають" : "They remember"}: {(fresh.grudge ?? []).map((g) => g === "left" ? (L === "uk" ? "виїзд без них" : "you left") : g === "papers" ? (L === "uk" ? "паспорт" : "the passport") : g === "protest" ? (L === "uk" ? "протест" : "the protest") : g).join(", ")}</p> : null}
          {fresh.relation === "child" && fresh.age >= 6 && fresh.age < 18 ? <p className="text-sm text-black/70">{L === "uk" ? "Табель" : "School report"}: {fresh.report ?? 7}/12{fresh.kidIll ? ` · ${L === "uk" ? "хворіє" : "ill"}` : ""}</p> : null}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stat label={ui(L, "happiness")} word={statWord("happiness", fresh.happiness ?? 50, L, fresh.gender)} value={fresh.happiness ?? 50} />
        <Stat label={ui(L, "health")} word={statWord("health", fresh.health ?? 60, L, fresh.gender)} value={fresh.health ?? 60} />
        <Stat label={ui(L, "smarts")} word={statWord("smarts", fresh.smarts, L, fresh.gender)} value={fresh.smarts} />
        <Stat label={ui(L, "looks")} word={statWord("looks", fresh.looks, L, fresh.gender)} value={fresh.looks} />
        <Stat label={ui(L, "feels")} word={loveWord(fresh.love, L, fresh.gender)} value={fresh.love} />
        <Stat label={ui(L, "closeness")} word={loveWord(fresh.closeness, L, fresh.gender)} value={fresh.closeness} />
      </div>
      {fresh.taken ? <p className="mt-4 text-[16px] leading-relaxed">{fresh.first} — {ui(L, "taken")}. {L === "uk" ? "Адреси вам не сказали." : "You were not told an address."}</p> : null}
      {!fresh.alive ? <p className="mt-4 text-[16px]">{fresh.first} — {ui(L, "dead")}.</p> : null}
      {fresh.alive && !fresh.taken && (fresh.relation === "child" || fresh.relation === "sibling") ? (
        <div className="mt-4"><Big onClick={() => { onLife((s) => playAs(s, fresh.id)); onPlayed(); }}>{ui(L, "playAs")}</Big></div>
      ) : null}
      <div className="mt-4 space-y-2">
        {actions.filter((a) => a.show).map((a) => (
          <button key={a.id} className="block w-full rounded-2xl bg-white px-4 py-3 text-left text-[16px] shadow-sm" onClick={() => { onLife((s) => interact(s, fresh.id, a.id)); if (a.id === "split") onBack(); }}>{a.label}</button>
        ))}
      </div>
      {fresh.relation === "child" && fresh.alive && !fresh.taken ? <p className="mt-4 text-sm text-black/50">{ui(L, "childSchool")}</p> : null}
    </Sub>
  );
}

function fitsAge(id: string, age: number) {
  const school = ["classmate", "teacher", "recess", "skip", "examday", "corridor", "assembly", "schoollib", "canteen", "detention", "concert", "walkhome"];
  if (school.includes(id)) return age >= 6 && age < 18;
  if (id === "draw") return age < 11;
  if (id === "story") return age < 9;
  if (id === "yard") return age < 8;
  if (age < 6) return ["nap", "play", "rest", "clinic", "wash", "draw", "story", "yard"].includes(id);
  if (id === "date") return age >= 10;
  if (id === "surgery" || id === "dentist") return age >= 18;
  if (id === "classes") return age >= 16;
  if (id === "gym" || id === "books" || id === "therapy") return age >= 13;
  if (id === "pill") return age >= 12;
  if (age < 13) return !["leave", "papers", "market", "overtime", "oddjob", "tutor", "square", "go-out"].includes(id);
  if (age < 16) return !["leave", "papers"].includes(id);
  if (age > 12 && (id === "play" || id === "nap")) return false;
  if (age > 17 && id === "chores") return false;
  if ((age < 6 || age > 18) && id === "homework") return false;
  return true;
}

function DoScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const [section, setSection] = useState<null | "clubs" | "self" | "people" | "money" | "city" | "boost" | "school">(null);
  const titles = {
    clubs: ui(L, "clubs"),
    self: ui(L, "self"),
    people: ui(L, "peopleGroup"),
    money: ui(L, "money"),
    city: ui(L, "city"),
    boost: ui(L, "improve"),
    school: L === "uk" ? "Школа" : "School",
  };
  if (!section) {
    const rows: { id: "clubs" | "school" | "self" | "boost" | "people" | "money" | "city"; title: string; detail: string }[] = [
      ...(life.player.age >= 6 && life.player.age < 18 ? [{ id: "school" as const, title: L === "uk" ? "Школа" : "School", detail: L === "uk" ? "Уроки, однокласники, дорога додому" : "Lessons, classmates, the walk home" }] : []),
      { id: "clubs", title: ui(L, "clubs"), detail: L === "uk" ? "Спорт і гуртки. Спершу записатися." : "Sports and circles. Join first." },
      { id: "boost", title: ui(L, "improve"), detail: L === "uk" ? "Розум, здоров'я, зовнішність. Дещо дуже дороге." : "Smarts, health, looks. Some of it is very expensive." },
      { id: "self", title: ui(L, "self"), detail: L === "uk" ? "Лікар, їжа, одяг, сон" : "Clinic, food, clothes, sleep" },
      { id: "people", title: ui(L, "peopleGroup"), detail: L === "uk" ? "Друзі, побачення, вулиця" : "Friends, a date, the street" },
      { id: "money", title: ui(L, "money"), detail: L === "uk" ? "Підробіток і черга" : "Extra work and the queue" },
      { id: "city", title: ui(L, "city"), detail: L === "uk" ? "Папери, новини, виїзд" : "Papers, news, leaving" },
    ];
    return (
      <Sub title={ui(L, "do")} onBack={onBack}>
        <div className="space-y-2">
          {rows.map((row) => (
            <button key={row.id} type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={() => setSection(row.id)}>
              <span className="block text-[16px] font-semibold">{row.title}</span>
              <span className="block text-sm text-black/50">{row.detail}</span>
            </button>
          ))}
        </div>
      </Sub>
    );
  }
  return (
    <Sub title={titles[section]} onBack={() => setSection(null)}>
      {section === "clubs" ? (
        <div className="space-y-2">
          <p className="text-sm text-black/50">{ui(L, "twoClubs")}</p>
          {life.league ? (
            <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0057B8]">{L === "uk" ? "Ліга" : "The league"}</p>
              <p className="mt-1 text-[16px]">{life.league.club}</p>
              <p className="text-sm text-black/60">{L === "uk" ? "Форма" : "Form"} {life.league.form}% · {L === "uk" ? "ігор" : "played"} {life.league.played} · {L === "uk" ? "перемог" : "won"} {life.league.won} · {L === "uk" ? "нічиїх" : "drew"} {life.league.draw} · {life.league.pts} {L === "uk" ? "очок" : "points"}</p>
              <p className="text-sm text-black/50">{L === "uk" ? "Тренуйтесь, тоді грайте. У травні сезон закривається. Приз, якщо очок досить." : "Train, then play. The season closes in May. There is a prize if the points are high enough."}</p>
            </div>
          ) : <p className="text-sm text-black/55">{L === "uk" ? "Спортивна секція ставить вас у лігу. Спершу запишіться." : "A sports club puts you in a league. Join one first."}</p>}
          {life.player.age >= 6 ? <button type="button" className="w-full rounded-2xl bg-[#0057B8] px-4 py-3 text-left text-[16px] font-semibold text-white" onClick={() => onLife(playMatch)}>{ui(L, "playMatch")}</button> : null}
          {CLUBS.map((c) => {
            const inIt = life.clubs.includes(c.id);
            const covered = life.player.age < 18 && life.people.some((p) => p.alive && p.relation === "parent");
            return (
              <div key={c.id} className="rounded-2xl bg-white px-4 py-3 shadow-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[16px]">{L === "uk" ? c.uk : c.en}</p>
                  <p className="text-sm tabular-nums">{covered ? (L === "uk" ? "платять батьки" : "parents pay") : moneyText(life, duesOf(life, c.dues))}</p>
                </div>
                <p className="text-sm text-black/55">{L === "uk" ? c.buk : c.ben}</p>
                {inIt ? <p className="mt-1 text-sm text-[#0057B8]">{ui(L, "member")}</p> : null}
                <button type="button" className="mt-2 text-sm font-semibold text-[#0057B8]" onClick={() => onLife((s) => inIt ? quitClub(s, c.id) : joinClub(s, c.id))}>{inIt ? ui(L, "leaveClub") : ui(L, "join")}</button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {ACTIVITIES.filter((a) => a.group === section && fitsAge(a.id, life.player.age)).map((a) => {
            const surgeryFrom = a.id === "surgery" ? price(life, Math.min(...SURGERY.map((p) => p.share))) : 0;
            const cost = a.id === "surgery" ? 0 : activityCost(life, a.id);
            return (
            <button key={a.id} type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={() => onLife((s) => act(s, a.id))}>
              <span className="block text-[16px]">{L === "uk" ? a.uk : a.en}{a.id === "pill" && life.pill ? (L === "uk" ? " · приймаєте" : " · on it") : ""}{surgeryFrom ? <span className="font-semibold text-[#0057B8]"> · {L === "uk" ? "від" : "from"} {moneyText(life, surgeryFrom)}</span> : null}{cost ? <span className="font-semibold text-[#0057B8]"> · {moneyText(life, cost)}</span> : null}</span>
              <span className="block text-sm text-black/50">{L === "uk" ? a.duk : a.den}{a.id === "surgery" ? (L === "uk" ? " Ніс, губи, повіки, щелепа, усе обличчя — ціна на кожній кнопці." : " Nose, lips, eyelids, jaw, the whole face — the price is on each button.") : ""}</span>
            </button>
            );
          })}
        </div>
      )}
    </Sub>
  );
}

function BudgetScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const wage = life.job === "none" || life.job === "school" || life.job === "child" ? 0 : monthlyPay(life, life.job);
  const partner = spouseMonthly(life);
  const rent = Math.round(rentOf(life) / 12);
  const food = foodBill(life);
  const school = schoolBill(life);
  const med = medicineBill(life);
  const debt = life.debt ?? 0;
  const interest = debt > 0 ? Math.max(1, Math.round(debt * 0.015)) : 0;
  const bills = food + school + med;
  const principal = Math.max(5000, food * 6);
  const owed = Math.round(principal * 1.35);
  const furniture = Math.max(1200, Math.round(food * 3));
  const toward = Math.min(debt, Math.max(0, life.player.money));
  const row = (label: string, n: number) => (
    <div className="flex items-baseline justify-between gap-3 border-b border-black/5 py-2">
      <span className="text-[15px]">{label}</span>
      <span className="text-[15px] font-semibold tabular-nums">{moneyText(life, n)}</span>
    </div>
  );
  return (
    <Sub title={L === "uk" ? "Бюджет" : "Budget"} onBack={onBack}>
      <p className="text-sm leading-relaxed text-black/55">{L === "uk" ? `На руках ${moneyText(life, life.player.money)}. Борг росте на 1,5% щомісяця, і цей відсоток ще й знімають з готівки.` : `In hand: ${moneyText(life, life.player.money)}. Debt grows 1.5% every month, and that interest also comes out of the cash.`}</p>
      {life.place === "Donetsk" && life.year >= 2015 ? <p className="mt-2 text-sm text-black/60">{life.converted ? (L === "uk" ? "Готівку вже перевели в рублі за поганим курсом. Лишилось близько 55%." : "The cash was already changed into rubles at a bad rate. About 55% was kept.") : (L === "uk" ? "Після окупації готівку один раз міняють на рублі. Лишається близько 55%." : "After the occupation the cash flips to rubles once. You keep about 55%.")}</p> : null}
      <div className="mt-3 rounded-2xl bg-white px-4 py-2 shadow-sm">
        {row(L === "uk" ? "Ваша зарплата" : "Your wage", wage)}
        {row(spouse(life) ? `${spouse(life)?.first}` : (L === "uk" ? "Зарплата партнера" : "Partner's wage"), partner)}
        {row(L === "uk" ? "Оренда" : "Rent", rent)}
        {row(L === "uk" ? "Їжа" : "Food", food)}
        {row(L === "uk" ? "Школа" : "School", school)}
        {row(L === "uk" ? "Ліки" : "Medicine", med)}
        {row(L === "uk" ? "Борг" : "Debt", debt)}
        {interest ? row(L === "uk" ? "Відсоток цього місяця" : "This month's interest", interest) : null}
      </div>
      <div className="mt-3 space-y-2">
        <Row title={`${L === "uk" ? "Сплатити їжу, школу і ліки" : "Pay food, school, and medicine"} · ${moneyText(life, bills)}`} detail={`${L === "uk" ? "У вас" : "You have"} ${moneyText(life, life.player.money)}.`} onClick={() => onLife((s) => budgetAct(s, "bills"))} />
        <Row title={life.furniture === false ? (L === "uk" ? "Меблів уже немає" : "The furniture is already gone") : `${L === "uk" ? "Продати меблі" : "Sell the furniture"} · ${moneyText(life, furniture)}`} detail={L === "uk" ? "Це не зарплата. Спати будете на тому, що лишиться." : "This is not a wage. You sleep on what is left."} onClick={() => onLife((s) => budgetAct(s, "sell"))} />
        <Row title={`${L === "uk" ? "Взяти погану позику" : "Take a bad loan"} · ${moneyText(life, principal)}`} detail={`${L === "uk" ? "Винен будете" : "You will owe"} ${moneyText(life, owed)}. ${L === "uk" ? "Далі 1,5% щомісяця." : "Then 1.5% every month."}`} onClick={() => onLife((s) => budgetAct(s, "loan"))} />
        <Row title={debt <= 0 ? (L === "uk" ? "Боргу такого немає" : "No debt of that kind") : `${L === "uk" ? "Віддати борг" : "Pay the debt"} · ${moneyText(life, toward)}`} detail={L === "uk" ? "Стільки, скільки є на руках, не більше за борг." : "As much as you are holding, and not more than you owe."} onClick={() => onLife((s) => budgetAct(s, "debt"))} />
        <Row title={L === "uk" ? "Гуманітарна посилка" : "A humanitarian parcel"} detail={L === "uk" ? "Їжа, мило, ліки. Це не гроші. Один раз на рік." : "Food, soap, medicine. It is not cash. Once a year."} onClick={() => onLife((s) => budgetAct(s, "parcel"))} />
      </div>
    </Sub>
  );
}

function YearsScreen({ life, onBack }: { life: Life; onBack: () => void }) {
  const L = life.lang;
  const [open, setOpen] = useState<number | null>(null);
  const years = [...(life.years ?? [])].sort((a, b) => b.year - a.year);
  return (
    <Sub title={L === "uk" ? "Роки" : "Years"} onBack={onBack}>
      <p className="text-sm leading-relaxed text-black/55">{L === "uk" ? "Кожен рік — один рядок. Ваш факт поруч із фактом війни. Торкніться року, щоб перечитати." : "Every year is one line. Your fact beside the war. Tap a year to reread it."}</p>
      {years.length === 0 ? <p className="mt-3 text-[15px]">{L === "uk" ? "Січень ще не настав. Рядок року з'явиться з новим роком." : "January has not come yet. The year line appears when the year turns."}</p> : null}
      <div className="mt-2 space-y-2">
        {years.map((y) => (
          <button key={y.year} type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={() => setOpen(open === y.year ? null : y.year)}>
            <span className="text-xs font-semibold text-[#0057B8]">{y.year}</span>
            <span className="mt-1 block text-[15px]">{L === "uk" ? y.uk : y.en}</span>
            <span className={`mt-1 block text-sm leading-snug text-black/60 ${open === y.year ? "" : "line-clamp-2"}`}>{L === "uk" ? y.warUk : y.warEn}</span>
          </button>
        ))}
      </div>
      <h2 className="mt-5 text-xs font-semibold uppercase tracking-wider text-black/40">{L === "uk" ? "Ваші факти" : "Your facts"}</h2>
      <div className="mt-2 space-y-2">
        {[...life.ribbon].reverse().map((r, i) => (
          <p key={`${r.en}-${i}`} className="rounded-2xl bg-white px-4 py-3 text-[15px] leading-relaxed shadow-sm">{textOf(L, r)}</p>
        ))}
      </div>
    </Sub>
  );
}

function Numbers({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  return (
    <Sub title={ui(lang, "numbers")} onBack={onBack}>
      {numbersNote(lang).split("\n\n").map((p) => <p key={p.slice(0, 24)} className="mb-4 text-[16px] leading-relaxed">{p}</p>)}
    </Sub>
  );
}

function Stat({ label, word, value, light = false, compact = false }: { label: string; word: string; value: number; light?: boolean; compact?: boolean }) {
  return (
    <div className={`rounded-xl px-2 py-1.5 ${light ? "bg-white/12" : "bg-[#eef3fa]"}`}>
      <p className={`font-semibold uppercase tracking-wider ${light ? "text-white/60" : "text-black/40"} ${compact ? "text-[9px]" : "text-[10px]"}`}>{label}</p>
      <p className={`font-semibold leading-tight ${light ? "text-white" : ""} ${compact ? "text-[12px]" : "text-[15px]"}`}>{compact ? word : word} <span className={`font-normal tabular-nums ${light ? "text-white/60" : "text-black/45"}`}>{Math.round(value)}%</span></p>
      <div className={`mt-1 h-1 overflow-hidden rounded-full ${light ? "bg-white/20" : "bg-black/10"}`}><div className={`h-full ${light ? "bg-[#FFD500]" : "bg-[#0057B8]"}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}
function Shell({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-[#c5d7ee] text-[#17241c]"><div className="relative mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-hidden bg-[#f3f6fb] shadow-2xl">{children}</div></div>;
}
function Sub({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2">
        <button className="flex items-center gap-1 rounded-full px-2 py-2 text-sm text-[#0057B8]" onClick={onBack}><ChevronLeft size={18} /></button>
        <h1 className="font-serif text-2xl">{title}</h1>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">{children}</div>
    </div>
  );
}
function relationLabel(p: Person, L: Lang) {
  const role = p.relation === "spouse" ? ui(L, "married")
    : p.relation === "engaged" ? ui(L, "engagedYou")
    : p.relation === "dating" ? ui(L, "datingYou")
    : p.relation === "child" ? ui(L, "yourChild")
    : p.relation === "parent" ? (p.gender === "woman" ? ui(L, "mother") : ui(L, "father"))
    : p.relation === "stepparent" ? (p.gender === "woman" ? ui(L, "stepmother") : ui(L, "stepfather"))
    : p.relation === "grandparent" ? (p.gender === "woman" ? ui(L, "grandmother") : ui(L, "grandfather"))
    : p.relation === "sibling" ? (p.gender === "woman" ? ui(L, "sister") : ui(L, "brother"))
    : p.relation === "relative" ? (p.gender === "woman" ? ui(L, "aunt") : ui(L, "uncle"))
    : p.relation === "ex" ? ui(L, "ex")
    : ui(L, "friend");
  if (!p.alive) return `${ui(L, "dead")} · ${role}`;
  if (p.taken) return ui(L, "taken");
  return role;
}
function Tab({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return <button type="button" className={`py-3 text-[13px] font-semibold ${on ? "text-[#0057B8]" : "text-black/55"}`} onClick={onClick}>{label}</button>;
}
function DateLook({ life }: { life: Life }) {
  const pending = life.pending;
  if (!pending || pending.kind !== "choice" || !pending.who) return null;
  const p = life.people.find((x) => x.id === pending.who);
  if (!p) return null;
  const L = life.lang;
  const look = lookOf(p);
  return (
    <div className="mt-3">
      <div className="flex items-center gap-3">
        <Face {...look} age={p.age} happiness={p.happiness ?? 50} size={112} />
        <div className="min-w-0">
          <p className="font-serif text-xl leading-tight">{p.first} {p.last}</p>
          <p className="text-sm text-black/55">{p.age} · {nationLabel(nationOf(p, life), L)} · {personWork(p.job, L, p.gender, p.age)}</p>
          <p className="mt-1 text-sm leading-snug text-black/70">{portraitLine({ ...look, build: p.build ?? "average" }, L)}</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stat label={ui(L, "happiness")} word={statWord("happiness", p.happiness ?? 50, L, p.gender)} value={p.happiness ?? 50} />
        <Stat label={ui(L, "health")} word={statWord("health", p.health ?? 70, L, p.gender)} value={p.health ?? 70} />
        <Stat label={ui(L, "smarts")} word={statWord("smarts", p.smarts, L, p.gender)} value={p.smarts} />
        <Stat label={ui(L, "looks")} word={statWord("looks", p.looks, L, p.gender)} value={p.looks} />
        <Stat label={ui(L, "feels")} word={loveWord(p.love, L, p.gender)} value={p.love} />
      </div>
    </div>
  );
}

function JobRow({ life, job, onLife, part = false }: { life: Life; job: JobDef; onLife: (fn: (s: Life) => Life) => void; part?: boolean }) {
  const L = life.lang;
  const share = part ? (life.job === "school" ? 0.35 : 0.45) : 1;
  const monthly = monthlyPay(life, job.id, share);
  const current = part ? life.sideJob === job.id : life.job === job.id;
  return (
    <button type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm active:scale-[0.99]" onClick={() => onLife((s) => applyJob(s, job.id))}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-[16px]">{L === "uk" ? job.uk : job.en}{current ? ` · ${ui(L, "current")}` : ""}</span>
        <span className="shrink-0 text-sm font-semibold tabular-nums">{moneyText(life, monthly)}</span>
      </span>
      <span className="mt-1 block text-sm text-black/55">{L === "uk" ? job.buk : job.ben}</span>
      <span className="mt-1 block text-xs text-black/45">
        {moneyText(life, monthly)} {ui(L, "month")}
        {part ? ` · ${ui(L, "partTime")}` : ""}
        {job.smarts ? ` · ${ui(L, "needsSmarts")} ${job.smarts}` : ""}
        {job.danger ? ` · ${ui(L, "danger")}` : ""}
        {job.needs === "occupation" || job.needs === "occ-force" ? ` · ${ui(L, "occNote")}` : ""}
        {job.fee ? ` · ${ui(L, "fee")} ${moneyText(life, job.fee)}` : ""}
      </span>
    </button>
  );
}
function lookOf(p: Person) {
  return {
    gender: p.gender,
    age: p.age,
    skin: p.skin ?? 1,
    hairStyle: coerceHair(p.gender, p.hairStyle, p.age),
    hairColor: p.hairColor ?? 1,
    eyes: p.eyes ?? "brown" as Eyes,
    glasses: !!p.glasses,
    beard: !!p.beard && p.gender === "man" && p.age >= 18,
    freckles: !!p.freckles,
    shirt: p.shirt ?? 2,
    nose: p.nose,
    jaw: p.jaw,
    brows: p.brows,
    lips: p.lips,
    build: p.build,
    happiness: p.happiness ?? p.love,
  };
}
function HouseArt({ kind, era }: { kind: "flat" | "penthouse" | "house"; era: "old" | "modern" }) {
  const wall = era === "modern" ? "#f7f4ee" : "#c9b59a";
  const roof = era === "modern" ? "#31404e" : "#8c3b32";
  const win = era === "modern" ? "#9ec9e8" : "#e7efcf";
  const ink = "#1c2430";
  if (kind === "house") {
    return (
      <svg width="84" height="62" viewBox="0 0 84 62" className="shrink-0 rounded-lg bg-[#d5e6f6]" aria-hidden>
        <path d="M6 28 L42 8 L78 28" fill={roof} stroke={ink} strokeWidth="1.2" />
        <rect x="12" y="27" width="60" height="28" fill={wall} stroke={ink} strokeWidth="1.2" />
        <rect x="36" y="39" width="12" height="16" fill="#6d4c32" />
        <rect x="18" y="34" width="12" height="9" fill={win} stroke={ink} />
        <rect x="54" y="34" width="12" height="9" fill={win} stroke={ink} />
      </svg>
    );
  }
  const top = kind === "penthouse" ? 4 : 12;
  return (
    <svg width="84" height="62" viewBox="0 0 84 62" className="shrink-0 rounded-lg bg-[#d5e6f6]" aria-hidden>
      <rect x="18" y={top} width="48" height={56 - top} fill={wall} stroke={ink} strokeWidth="1.2" />
      {kind === "penthouse" ? <rect x="18" y="4" width="48" height="12" fill="#c5e2f2" stroke={ink} /> : null}
      {[0, 1, 2].map((row) => [0, 1].map((col) => (
        <rect key={`${row}-${col}`} x={26 + col * 18} y={top + 16 + row * 12} width="10" height="8" fill={win} stroke={ink} strokeWidth="0.7" />
      )))}
    </svg>
  );
}

function Row({ title, detail, onClick }: { title: string; detail: string; onClick: () => void }) {
  return <button className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={onClick}><span className="block text-[16px]">{title}</span><span className="block text-sm text-black/50">{detail}</span></button>;
}
const field = "w-full rounded-xl border border-black/15 bg-white px-3 py-3 text-base outline-none";
function Label({ children }: { children: ReactNode }) {
  return <p className="mt-4 mb-2 text-xs font-semibold uppercase tracking-wider text-black/45">{children}</p>;
}
function Pick({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) {
  return <button type="button" className={`rounded-2xl px-3 py-3 text-[15px] active:scale-[0.98] ${on ? "bg-[#0057B8] text-white" : "bg-white"}`} onClick={onClick}>{children}</button>;
}
function Dot({ color, on, onClick }: { color: string; on: boolean; onClick: () => void }) {
  return <button className={`h-9 w-9 rounded-full ring-2 ${on ? "ring-[#0057B8]" : "ring-transparent"}`} style={{ background: color }} onClick={onClick} />;
}
function Big({ children, onClick, tone = "solid" }: { children: ReactNode; onClick: () => void; tone?: "solid" | "ghost" }) {
  return <button type="button" className={`w-full rounded-2xl px-4 py-3.5 text-[17px] font-semibold active:scale-[0.99] ${tone === "solid" ? "bg-[#0057B8] text-white" : "bg-white text-[#0b2d5c]"}`} onClick={onClick}>{children}</button>;
}

export class GameBoundary extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  render() {
    if (this.state.bad) {
      return (
        <div className="flex min-h-dvh flex-col items-start justify-center gap-4 bg-[#dbe7f5] px-6 text-[#17241c]">
          <p className="font-serif text-3xl">The page broke.</p>
          <button type="button" className="rounded-2xl bg-[#0057B8] px-4 py-3 font-semibold text-white" onClick={() => window.location.reload()}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}
