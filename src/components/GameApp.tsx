import { Component, memo, useEffect, useState, type ReactNode } from "react";
import {
  ACTIVITIES,
  CLUBS,
  PART_TIME,
  act,
  ageUp,
  applyJob,
  buy,
  childTotal,
  choose,
  currency,
  deathTotal,
  dropStudies,
  enroll,
  fullName,
  HAIR_STYLES,
  heirs,
  interact,
  interested,
  jobsOpen,
  jobName,
  joinClub,
  MAJORS,
  majorName,
  moneyText,
  monthName,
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
  setLang,
  sidePayOf,
  textOf,
  wageFactor,
  type Build,
  type ClubId,
  type Eyes,
  type Gender,
  type HairStyle,
  type Interest,
  type JobId,
  type JobDef,
  type Life,
  type Person,
} from "@/game/life";
import { loveWord, hairWord, numbersNote, placeName, portraitLine, statWord, ui, type Lang } from "@/game/i18n";
import { ChevronLeft, Plus } from "lucide-react";

const SAVE = "volochaivska-life-v3";
const LANG_KEY = "volochaivska-lang";
type Screen = "title" | "create" | "play" | "job" | "study" | "place" | "people" | "person" | "settings" | "numbers" | "do" | "dead";

const SKINS = ["#fff1e6", "#f8d7c0", "#f3c6a8", "#f0c8aa", "#f6d0b8"];
const HAIRS = ["#1a1410", "#4a2c1a", "#8d3d22", "#e0b15c", "#6e5844", "#b9b4ae", "#c0392b"];
const SHIRTS = ["#1f6b45", "#2a4f86", "#6b4a32", "#8c3b32", "#2c2c2c", "#efeae2"];
const EYE: Record<Eyes, string> = { brown: "#6a3b1f", green: "#2f6b45", blue: "#2c629c", grey: "#6a727a" };

function shade(hex: string, p: number) {
  const n = Number.parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 - p))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

const Face = memo(function Face({
  gender, skin, hairStyle, hairColor, eyes, glasses, beard, freckles, shirt, happiness, size = 96,
}: {
  gender: Gender; skin: number; hairStyle: HairStyle; hairColor: number; eyes: Eyes;
  glasses: boolean; beard: boolean; freckles: boolean; shirt: number; happiness: number; size?: number;
}) {
  const s = SKINS[Math.abs(skin) % SKINS.length] ?? SKINS[0];
  const h = HAIRS[Math.abs(hairColor) % HAIRS.length] ?? HAIRS[0];
  const ink = shade(h, 0.28);
  const lip = happiness > 62 ? "M32 63 Q40 68 48 63" : happiness < 38 ? "M32 66 Q40 62 48 66" : "M33 64 H47";
  const eye = EYE[eyes];
  const ears = hairStyle === "bald" || hairStyle === "buzz" || hairStyle === "short" || hairStyle === "undercut";
  const curl = (x: number, y: number, r: number, key: string) => (
    <g key={key}>
      <circle cx={x} cy={y} r={r} fill={h} />
      <path d={`M${x - r * 0.45} ${y + 0.2} Q${x} ${y - r * 0.55} ${x + r * 0.35} ${y + r * 0.15}`} fill="none" stroke={ink} strokeWidth="0.7" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 80 96" aria-hidden>
      <path d="M16 80 Q40 72 64 80 L70 96 H10 Z" fill={SHIRTS[shirt] ?? SHIRTS[0]} />
      <path d="M32 66 Q40 74 48 66 L51 82 Q40 86 29 82 Z" fill={s} />
      {hairStyle === "long" || hairStyle === "braid" ? <path d="M18 48 Q12 70 18 92 L30 90 Q22 68 28 46 Z" fill={h} /> : null}
      {hairStyle === "long" ? <path d="M62 48 Q68 70 62 92 L50 90 Q58 68 52 46 Z" fill={h} /> : null}
      {hairStyle === "pony" ? <path d="M46 24 Q62 8 66 28 Q60 46 54 62 Q48 46 50 28 Z" fill={h} /> : null}
      {hairStyle === "bob" ? <>
        <path d="M18 58 C14 44 18 30 28 24 L32 36 C24 40 22 50 26 58 Z" fill={h} />
        <path d="M62 58 C66 44 62 30 52 24 L48 36 C56 40 58 50 54 58 Z" fill={h} />
      </> : null}
      {hairStyle === "curls" ? <>
        {curl(40, 22, 6.2, "c0")}
        {curl(26, 26, 5.6, "c1")}
        {curl(54, 26, 5.6, "c2")}
        {curl(16, 40, 5.2, "c3")}
        {curl(64, 40, 5.2, "c4")}
        {curl(16, 54, 4.8, "c5")}
        {curl(64, 54, 4.8, "c6")}
        {curl(22, 64, 4.4, "c7")}
        {curl(58, 64, 4.4, "c8")}
      </> : null}
      {hairStyle === "afro" ? <>
        {[[40, 16, 8], [24, 22, 7], [56, 22, 7], [14, 36, 6.5], [66, 36, 6.5], [12, 50, 6], [68, 50, 6], [18, 62, 5.5], [62, 62, 5.5]].map(([x, y, r], i) => curl(x, y, r, `a${i}`))}
      </> : null}
      {ears ? <>
        <ellipse cx="20" cy="52" rx="3.3" ry="4.8" fill={s} />
        <ellipse cx="60" cy="52" rx="3.3" ry="4.8" fill={s} />
      </> : null}
      <ellipse cx="40" cy="50" rx="18" ry="20" fill={s} />
      <ellipse cx="40" cy="58" rx="12" ry="8" fill="#c48b6a" opacity="0.12" />
      {hairStyle === "bald" ? <ellipse cx="40" cy="38" rx="9" ry="5" fill="#fff" opacity="0.22" /> : null}
      {(hairStyle === "short" || hairStyle === "tied" || hairStyle === "long" || hairStyle === "bob" || hairStyle === "pony" || hairStyle === "braid") ? (
        <path d="M22 44 Q20 26 40 22 Q60 26 58 44 Q50 34 40 34 Q30 34 22 44" fill={h} />
      ) : null}
      {hairStyle === "buzz" ? <path d="M24 44 Q24 30 40 26 Q56 30 56 44 Q48 38 40 38 Q32 38 24 44" fill={h} /> : null}
      {hairStyle === "undercut" ? <>
        <path d="M30 42 Q32 24 50 20 Q66 24 60 40 Q50 28 40 32 Q32 36 30 42" fill={h} />
        <path d="M24 46 Q28 40 32 44" fill="none" stroke={ink} strokeWidth="0.8" opacity="0.45" />
      </> : null}
      {hairStyle === "bob" ? <path d="M26 40 Q40 34 54 40 Q47 44 40 42 Q33 44 26 40" fill={h} /> : null}
      {hairStyle === "bun" || hairStyle === "tied" ? <path d="M24 46 Q22 30 40 26 Q58 30 56 46 Q48 36 40 36 Q32 36 24 46" fill={h} /> : null}
      {hairStyle === "bun" ? <ellipse cx="40" cy="16" rx="8" ry="7" fill={h} /> : null}
      {hairStyle === "tied" ? <ellipse cx="40" cy="20" rx="5" ry="4.2" fill={h} /> : null}
      {hairStyle === "pony" ? <circle cx="48" cy="24" r="2.2" fill={ink} /> : null}
      {hairStyle === "braid" ? <>
        <ellipse cx="58" cy="50" rx="3.2" ry="4.2" fill={h} transform="rotate(18 58 50)" />
        <ellipse cx="60" cy="60" rx="3" ry="4.4" fill={ink} transform="rotate(12 60 60)" />
        <ellipse cx="58" cy="70" rx="2.8" ry="4.2" fill={h} transform="rotate(8 58 70)" />
        <ellipse cx="56" cy="80" rx="2.5" ry="4" fill={ink} />
      </> : null}
      {hairStyle === "curls" ? <>
        {curl(33, 32, 3.6, "f1")}
        {curl(40, 29, 3.8, "f2")}
        {curl(47, 32, 3.6, "f3")}
      </> : null}
      {hairStyle === "short" || hairStyle === "bob" ? <path d="M30 30 Q36 26 40 29" fill="none" stroke={ink} strokeWidth="0.7" opacity="0.8" /> : null}
      <path d="M27 43 Q33 41 37 43.5" fill="none" stroke={shade(s, 0.45)} strokeWidth="1.15" strokeLinecap="round" />
      <path d="M43 43.5 Q47 41 53 43" fill="none" stroke={shade(s, 0.45)} strokeWidth="1.15" strokeLinecap="round" />
      <ellipse cx="33" cy="49" rx="3.3" ry="2.5" fill="#fff" />
      <ellipse cx="47" cy="49" rx="3.3" ry="2.5" fill="#fff" />
      <ellipse cx="33" cy="49" rx="1.7" ry="1.8" fill={eye} />
      <ellipse cx="47" cy="49" rx="1.7" ry="1.8" fill={eye} />
      <circle cx="33.5" cy="48.4" r="0.55" fill="#fff" />
      <circle cx="47.5" cy="48.4" r="0.55" fill="#fff" />
      <path d="M40 50 L39.2 57 Q36.5 59 38.5 60" fill="none" stroke={shade(s, 0.28)} strokeWidth="1.15" strokeLinecap="round" />
      {freckles ? <g fill="#c4896a" opacity="0.85">
        <circle cx="28" cy="55" r="0.7" /><circle cx="31" cy="57" r="0.55" /><circle cx="26.5" cy="57.5" r="0.45" />
        <circle cx="52" cy="55" r="0.7" /><circle cx="49" cy="57" r="0.55" /><circle cx="53.5" cy="57.5" r="0.45" />
      </g> : null}
      {glasses ? <g fill="none" stroke="#243028" strokeWidth="1.25">
        <circle cx="33" cy="49" r="5.4" /><circle cx="47" cy="49" r="5.4" /><path d="M38.4 49 H41.6" />
      </g> : null}
      {beard && gender === "man" ? <>
        <path d="M29 66 Q27 74 40 76 Q53 74 51 66 Q46 70 40 69 Q34 70 29 66" fill={h} opacity="0.88" />
        <path d="M34 61.5 Q40 63.6 46 61.5" fill="none" stroke={h} strokeWidth="1.5" strokeLinecap="round" />
      </> : null}
      <path d={lip} fill="none" stroke="#8a4a4a" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
});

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
    return life;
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
  const [draft, setDraft] = useState({
    first: "", last: "", gender: "woman" as Gender, interest: "men" as Interest,
    skin: 1, hairStyle: "long" as HairStyle, hairColor: 1, eyes: "brown" as Eyes,
    build: "average" as Build, glasses: false, beard: false, freckles: false, shirt: 0,
  });

  useEffect(() => {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === "uk" || stored === "en") setLangState(stored);
    const saved = loadSave();
    setHasSave(!!saved);
    if (saved) setLangState(saved.lang);
  }, []);

  useEffect(() => {
    if (!life) return;
    const t = window.setTimeout(() => {
      localStorage.setItem(SAVE, JSON.stringify(life));
      setHasSave(true);
    }, 700);
    return () => window.clearTimeout(t);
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
        <div className="flex flex-1 flex-col justify-between px-6 py-8">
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
            <Face {...draft} happiness={60} size={120} />
            <p className="mt-2 text-center text-sm leading-relaxed text-black/70">{portraitLine(draft, L)}</p>
          </div>
          <Label>{ui(L, "gender")}</Label>
          <div className="grid grid-cols-2 gap-2">
            {(["woman", "man"] as Gender[]).map((g) => (
              <Pick key={g} on={draft.gender === g} onClick={() => setDraft({ ...draft, gender: g, interest: g === "woman" ? "men" : "women", beard: g === "man" ? draft.beard : false })}>{ui(L, g)}</Pick>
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
          <Label>{ui(L, "hair")}</Label>
          <div className="grid grid-cols-4 gap-2">
            {HAIR_STYLES.map((h) => (
              <button type="button" key={h} className={`flex flex-col items-center rounded-2xl bg-white py-1 ${draft.hairStyle === h ? "ring-2 ring-[#0057B8]" : ""}`} onClick={() => setDraft({ ...draft, hairStyle: h })}>
                <Face {...draft} hairStyle={h} happiness={60} size={56} />
                <span className="text-[10px]">{hairWord(h, L)}</span>
              </button>
            ))}
          </div>
          <Label>{ui(L, "hairColor")}</Label>
          <div className="flex gap-2">{HAIRS.map((c, i) => <Dot key={c} color={c} on={draft.hairColor === i} onClick={() => setDraft({ ...draft, hairColor: i })} />)}</div>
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
            {draft.gender === "man" ? <Pick on={draft.beard} onClick={() => setDraft({ ...draft, beard: !draft.beard })}>{ui(L, "beard")}</Pick> : <span />}
          </div>
          <Label>{ui(L, "name")}</Label>
          <div className="grid grid-cols-2 gap-2">
            <input className={field} placeholder={ui(L, "first")} value={draft.first} onChange={(e) => setDraft({ ...draft, first: e.target.value })} />
            <input className={field} placeholder={ui(L, "last")} value={draft.last} onChange={(e) => setDraft({ ...draft, last: e.target.value })} />
          </div>
          <button className="mt-2 text-sm text-[#0057B8]" onClick={() => setDraft({ ...draft, ...randomName(draft.gender, L) })}>{ui(L, "random")}</button>
          <div className="mt-5 pb-6">
            <Big onClick={() => { if (!ready) return; setLife(newLife({ ...draft, first: draft.first.trim(), last: draft.last.trim(), lang: L })); setScreen("play"); }}>{ui(L, "begin")}</Big>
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
            {deathTotal(life.year).toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} — {ui(L, "deaths")} {Math.min(life.year, 2022)}. {life.year < 2022 ? ui(L, "donbas") : ui(L, "ukraineWide")}. {childTotal(life.year) === null ? ui(L, "kidsHidden") : `${ui(L, "kids")}: ${childTotal(life.year)!.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")}.`}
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
  const showNav = screen === "play" || screen === "job" || screen === "study" || screen === "place" || showPeople || screen === "do";

  return (
    <Shell>
      {screen === "play" ? <LifeHome life={life} onSettings={() => setScreen("settings")} onPlace={() => setScreen("place")} /> : null}
      {screen === "job" ? <JobScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "study" ? <StudyScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "place" ? <PlaceScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {showPeople ? <PeopleScreen life={life} onBack={() => setScreen("play")} onOpen={(id) => { setPersonId(id); setScreen("person"); }} onLife={update} /> : null}
      {screen === "person" && person ? <PersonScreen life={life} person={person} onBack={() => setScreen("people")} onLife={update} onPlayed={() => setScreen("play")} /> : null}
      {screen === "do" ? <DoScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "numbers" ? <Numbers lang={L} onBack={() => setScreen("play")} /> : null}

      {showNav ? (
        <nav className="grid shrink-0 grid-cols-5 items-end border-t border-black/10 bg-white px-1 pt-1 pb-[max(8px,env(safe-area-inset-bottom))]">
          <Tab label={ui(L, "work")} on={screen === "job"} onClick={() => setScreen("job")} />
          <Tab label={ui(L, "studyTab")} on={screen === "study"} onClick={() => setScreen("study")} />
          <div className="flex justify-center">
            <button type="button" className="mb-1 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[#FFD500] text-[#0b2d5c] shadow active:scale-95" onClick={() => update(ageUp)}>
              <Plus size={18} /><span className="text-[10px] font-bold">{ui(L, "age")}</span>
            </button>
          </div>
          <Tab label={ui(L, "people")} on={screen === "people"} onClick={() => setScreen("people")} />
          <Tab label={ui(L, "do")} on={screen === "do"} onClick={() => setScreen("do")} />
        </nav>
      ) : null}

      {life.pending ? (
        <div className="absolute inset-0 z-20 flex items-end bg-black/45">
          <div className="max-h-[88%] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-8">
            {life.pending.kind === "name" ? (
              <>
                <h2 className="font-serif text-2xl">{textOf(L, life.pending.title)}</h2>
                <p className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed">{textOf(L, life.pending.body)}</p>
                <input className={`${field} mt-4`} placeholder={ui(L, "first")} value={childName} onChange={(e) => setChildName(e.target.value)} />
                <button className="mt-2 text-sm text-[#0057B8]" onClick={() => setChildName(randomName(life.pending && life.pending.kind === "name" ? life.pending.gender : "woman", L).first)}>{ui(L, "suggest")}</button>
                <div className="mt-4"><Big onClick={() => { const name = childName; update((s) => nameChild(s, name)); setChildName(""); }}>{ui(L, "thisName")}</Big></div>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8c3b32]">{life.year}</p>
                <h2 className="mt-1 font-serif text-2xl">{textOf(L, life.pending.title)}</h2>
                {life.pending.id === "date" ? <DateLook life={life} /> : null}
                <p className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed">{textOf(L, life.pending.body)}</p>
                {life.pending.source ? <p className="mt-3 text-xs leading-relaxed text-black/45">{textOf(L, life.pending.source)}</p> : null}
                <div className="mt-4 space-y-2">
                  {life.pending.choices.map((c) => (
                    <button key={c.id} className="w-full rounded-2xl border border-black/10 bg-[#eef3fa] px-4 py-3 text-left text-[16px] leading-snug" onClick={() => update((s) => choose(s, c.id))}>{textOf(L, c)}</button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

function LifeHome({ life, onSettings, onPlace }: { life: Life; onSettings: () => void; onPlace: () => void }) {
  const L = life.lang;
  const deaths = deathTotal(life.year);
  const kids = childTotal(life.year);
  const g = life.player.gender;
  const pay = life.job === "none" ? null : salaryOf(life);
  return (
    <>
      <header className="shrink-0 bg-white px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <Face {...life.player} happiness={life.player.happiness} size={78} />
            <div className="min-w-0">
              <h1 className="truncate font-serif text-[22px] leading-tight">{fullName(life.player)}</h1>
              <button type="button" className="text-left text-sm text-[#0057B8]" onClick={onPlace}>{life.player.age} {ui(L, "yearsOld")} · {placeName(life.place, L)}</button>
              <p className="text-sm font-semibold">{monthName(life.month, L)} {life.year}</p>
              <p className="text-sm font-semibold tabular-nums">{moneyText(life, life.player.money)}</p>
            </div>
          </div>
          <button className="shrink-0 text-sm font-semibold text-[#0057B8]" onClick={onSettings}>{ui(L, "settings")}</button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Stat label={ui(L, "happiness")} word={statWord("happiness", life.player.happiness, L, g)} value={life.player.happiness} />
          <Stat label={ui(L, "health")} word={statWord("health", life.player.health, L, g)} value={life.player.health} />
          <Stat label={ui(L, "smarts")} word={statWord("smarts", life.player.smarts, L, g)} value={life.player.smarts} />
          <Stat label={ui(L, "looks")} word={statWord("looks", life.player.looks, L, g)} value={life.player.looks} />
        </div>
        <div className="mt-3 space-y-1 text-[13px] leading-snug text-black/70">
          <p>{life.job === "student" ? `${ui(L, "studyingNow")}: ${majorName(life.major, L)}${life.sideJob && life.sideJob !== "none" ? ` · ${ui(L, "partTime")}: ${jobName(life.sideJob, L, g)} · ${moneyText(life, Math.round(sidePayOf(life) / 12))} ${ui(L, "month")}` : ""}` : life.job === "none" ? ui(L, "noJob") : `${jobName(life.job, L, g)} · ${moneyText(life, Math.round((pay ?? 0) / 12))} ${ui(L, "month")}`}</p>
          {life.university && life.major ? <p>{ui(L, "finishedDegree")}: {majorName(life.major, L)}</p> : null}
          <p>{life.documents ? ui(L, "passport") : ui(L, "noPapers")} {life.flagged ? ui(L, "flagged") : ""}</p>
          <p>{ui(L, "ageHint")}</p>
        </div>
        {life.briefing ? (
          <div className="mt-2 rounded-xl border-l-4 border-[#FFD500] bg-[#0057B8] px-3 py-2 text-[12px] leading-snug text-white">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFD500]">{ui(L, "war")}</p>
            <p>{textOf(L, life.briefing)}</p>
          </div>
        ) : null}
        <div className="mt-2 rounded-xl bg-[#fff6cc] px-3 py-2 text-[12px] leading-snug text-[#3c2e24]">
          <p>{deaths.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")} — {ui(L, "deaths")} {Math.min(life.year, 2022)}. {life.year < 2022 ? ui(L, "donbas") : ui(L, "ukraineWide")}.{life.year > 2022 ? " " + ui(L, "after") : ""}</p>
          <p className="mt-1">{kids === null ? ui(L, "kidsHidden") : `${ui(L, "kids")}: ${kids.toLocaleString(L === "uk" ? "uk-UA" : "en-GB")}.`}</p>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        <ul className="space-y-2">
          {life.log.map((line, i) => (
            <li key={`${line.year}-${i}`} className="rounded-2xl bg-white px-4 py-3 text-[15px] leading-relaxed shadow-sm">
              <span className="mr-2 text-xs font-semibold text-[#0057B8]">{monthName(line.month || 1, L)} {line.year}</span>
              {textOf(L, line)}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function StudyScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const studyActs = ACTIVITIES.filter((a) => a.group === "study");
  return (
    <Sub title={ui(L, "studyTab")} onBack={onBack}>
      <Notice life={life} />
      <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{ui(L, "course")}</h2>
      {life.university && life.major ? <p className="mt-1 text-[16px]">{ui(L, "finishedDegree")}: {majorName(life.major, L)}</p> : null}
      {life.job === "student" ? (
        <p className="mt-1 text-[16px]">{ui(L, "studyingNow")}: {majorName(life.major, L)}. {Math.min(48, life.jobMonths)}/48</p>
      ) : <p className="mt-1 text-sm text-black/55">{ui(L, "pickCourse")}</p>}
      {life.job === "student" ? <button className="mt-2 text-sm text-[#8c3b32]" onClick={() => onLife(dropStudies)}>{ui(L, "dropCourse")}</button> : null}
      {!life.university ? (
        <div className="mt-3 space-y-2">
          {MAJORS.map((m) => (
            <button key={m.id} type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={() => onLife((s) => enroll(s, m.id))}>
              <span className="block text-[16px]">{L === "uk" ? m.uk : m.en}{life.major === m.id && life.job === "student" ? ` · ${ui(L, "current")}` : ""}</span>
              <span className="block text-sm text-black/55">{L === "uk" ? m.buk : m.ben}</span>
              <span className="block text-xs text-black/45">{ui(L, "needsSmarts")} {m.smarts}</span>
            </button>
          ))}
        </div>
      ) : null}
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
  return (
    <Sub title={ui(L, "work")} onBack={onBack}>
      <Notice life={life} />
      <p className="text-sm leading-relaxed text-black/65">
        {life.job === "none" ? ui(L, "noJob") : life.job === "student"
          ? `${ui(L, "studyingNow")}: ${majorName(life.major, L)}. ${side === "none" ? ui(L, "noSide") : `${ui(L, "partTime")}: ${jobName(side, L, life.player.gender)} · ${moneyText(life, Math.round(sidePayOf(life) / 12))} ${ui(L, "month")}`}`
          : `${jobName(life.job, L, life.player.gender)} · ${life.jobYears} · ${moneyText(life, salaryOf(life))} ${ui(L, "year")}`}
        . {ui(L, "paidIn")} {currency(life)}. {life.place === "Donetsk" && life.year >= 2015 ? ui(L, "rubleNote") : ""}
      </p>
      {life.job !== "none" && life.job !== "student" ? <button className="mt-3 text-sm text-[#8c3b32]" onClick={() => onLife(quitJob)}>{ui(L, "quit")}</button> : null}
      {student && side !== "none" ? <button className="mt-3 block text-sm text-[#8c3b32]" onClick={() => onLife(quitSide)}>{ui(L, "quitSide")}</button> : null}
      {student ? (
        <>
          <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#0057B8]">{ui(L, "partTime")}</h2>
          <p className="mt-1 text-sm text-black/55">{ui(L, "partTimeNote")}</p>
          <div className="mt-2 space-y-2">{part.map((job) => <JobRow key={job.id} life={life} job={job} onLife={onLife} part />)}</div>
          <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "work")}</h2>
          <p className="mt-1 text-sm text-black/55">{ui(L, "fullTimeNote")}</p>
          <div className="mt-2 space-y-2">{civil.map((job) => <JobRow key={job.id} life={life} job={job} onLife={onLife} />)}</div>
        </>
      ) : (
        <div className="mt-4 space-y-2">{open.filter((j) => j.needs !== "ua-force" && j.needs !== "occ-force").map((job) => <JobRow key={job.id} life={life} job={job} onLife={onLife} />)}</div>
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
  const home = life.home === "owned" ? ui(L, "ownFlat") : life.home === "room" ? `${ui(L, "rentRoom")} ${moneyText(life, rentOf(life))} ${ui(L, "perYearTaken")}` : ui(L, "nowhere");
  return (
    <Sub title={ui(L, "place")} onBack={onBack}>
      <h2 className="text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "home")}</h2>
      <p className="mt-1 text-[16px] leading-relaxed">{home}</p>
      <p className="mt-2 text-[16px]">{life.car ? ui(L, "haveCar") : ui(L, "noCar")}</p>
      <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "papers")}</h2>
      <p className="mt-1 text-[15px]">{life.documents ? ui(L, "passport") : ui(L, "noPapers")}</p>
      <p className="text-[15px]">{life.flagged ? ui(L, "flagged") : ui(L, "clear")}</p>
      <p className="mt-3 text-sm text-black/50">{ui(L, "moneyNote")}</p>
      <div className="mt-3 space-y-2">
        {life.home === "none" ? <Row title={`${L === "uk" ? "Винайняти кімнату" : "Rent a room"} (${moneyText(life, 4000)})`} detail={L === "uk" ? "Застава, потім оренда щороку." : "A deposit, then rent each year."} onClick={() => onLife((s) => buy(s, "room"))} /> : null}
        {life.home !== "owned" ? <Row title={`${L === "uk" ? "Купити малу квартиру" : "Buy a small flat"} (${moneyText(life, 190000)})`} detail={L === "uk" ? "Після цього оренди немає." : "No rent after that."} onClick={() => onLife((s) => buy(s, "flat"))} /> : <Row title={L === "uk" ? "Продати квартиру" : "Sell the flat"} detail={life.place === "Donetsk" && life.year >= 2015 ? (L === "uk" ? "В окупованому Донецьку дадуть менше, ніж ви заплатили." : "In occupied Donetsk it will not fetch what you paid.") : (L === "uk" ? "Знову винайматимете кімнату." : "You go back to renting a room.")} onClick={() => onLife((s) => buy(s, "sell-flat"))} />}
        {!life.car ? <Row title={`${L === "uk" ? "Купити стару машину" : "Buy a used car"} (${moneyText(life, 52000)})`} detail={L === "uk" ? "Трохи допомагає на дорозі. Не рятує." : "Helps a little on the road. It does not save you."} onClick={() => onLife((s) => buy(s, "car"))} /> : <Row title={`${L === "uk" ? "Продати машину" : "Sell the car"} (${moneyText(life, 22000)})`} detail={L === "uk" ? "Далі пішки." : "You will walk."} onClick={() => onLife((s) => buy(s, "sell-car"))} />}
      </div>
      <h2 className="mt-6 text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, "clubs")}</h2>
      <p className="mt-1 text-sm text-black/50">{ui(L, "twoClubs")}</p>
      <div className="mt-2 space-y-2">
        {CLUBS.map((c) => {
          const inIt = life.clubs.includes(c.id);
          return (
            <div key={c.id} className="rounded-2xl bg-white px-4 py-3 shadow-sm">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[16px]">{L === "uk" ? c.uk : c.en}</p>
                <p className="text-sm tabular-nums">{moneyText(life, c.dues)} {ui(L, "dues")}</p>
              </div>
              <p className="text-sm text-black/55">{L === "uk" ? c.buk : c.ben}</p>
              {inIt ? <p className="mt-1 text-sm text-[#0057B8]">{ui(L, "member")}</p> : null}
              <button className="mt-2 text-sm font-semibold text-[#0057B8]" onClick={() => onLife((s) => inIt ? quitClub(s, c.id) : joinClub(s, c.id as ClubId))}>{inIt ? ui(L, "leaveClub") : ui(L, "join")}</button>
            </div>
          );
        })}
      </div>
    </Sub>
  );
}

function PeopleScreen({ life, onBack, onOpen, onLife }: { life: Life; onBack: () => void; onOpen: (id: string) => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const groups: { label: string; people: Person[] }[] = [
    { label: ui(L, "family"), people: life.people.filter((p) => (p.relation === "spouse" || p.relation === "child" || p.relation === "parent" || p.relation === "sibling") && p.alive) },
    { label: ui(L, "seeing"), people: life.people.filter((p) => p.relation === "dating") },
    { label: ui(L, "friends"), people: life.people.filter((p) => p.relation === "friend" && p.alive) },
    { label: ui(L, "past"), people: life.people.filter((p) => p.relation === "ex" || !p.alive) },
  ];
  return (
    <Sub title={ui(L, "people")} onBack={onBack}>
      <Notice life={life} />
      <button type="button" className="mb-3 w-full rounded-2xl bg-[#0057B8] px-4 py-3 text-left text-[16px] font-semibold text-white" onClick={() => onLife((s) => act(s, "befriend"))}>{L === "uk" ? "Шукати друга" : "Look for a friend"}</button>
      {life.people.length === 0 ? <p className="text-[16px] leading-relaxed">{ui(L, "nobody")}</p> : null}
      {groups.map((g) => g.people.length ? (
        <div key={g.label} className="mt-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-black/40">{g.label}</h2>
          <div className="mt-2 space-y-2">
            {g.people.map((p) => (
              <button key={p.id} className="flex w-full items-center gap-3 rounded-2xl bg-white px-3 py-3 text-left shadow-sm" onClick={() => onOpen(p.id)}>
                <Face {...lookOf(p)} happiness={p.happiness ?? p.love} size={52} />
                <span>
                  <span className="block text-[16px]">{p.first} {p.last}{p.taken ? ` · ${ui(L, "taken")}` : ""}{!p.alive ? ` · ${ui(L, "dead")}` : ""}</span>
                  <span className="block text-sm text-black/50">{relationLabel(p, L)} · {p.age} · {personWork(p.job, L, p.gender)}{p.alive && p.relation !== "child" ? ` · ${loveWord(p.love, L, p.gender)}` : ""}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null)}
    </Sub>
  );
}

function PersonScreen({ life, person, onBack, onLife, onPlayed }: { life: Life; person: Person; onBack: () => void; onLife: (fn: (s: Life) => Life) => void; onPlayed: () => void }) {
  const L = life.lang;
  const fresh = life.people.find((p) => p.id === person.id) ?? person;
  const bothMen = life.player.gender === "man" && fresh.gender === "man";
  const actions: { id: string; label: string; show: boolean }[] = [
    { id: "time", label: ui(L, "spend"), show: fresh.alive && !fresh.taken },
    { id: "gift", label: `${ui(L, "gift")} (${moneyText(life, 2500)})`, show: fresh.alive && !fresh.taken && fresh.relation !== "child" },
    { id: "ask", label: ui(L, "ask"), show: fresh.alive && (fresh.relation === "friend" || fresh.relation === "ex") && interested(life, fresh.gender) },
    { id: "propose", label: ui(L, "propose"), show: fresh.alive && fresh.relation === "dating" },
    { id: "baby", label: bothMen ? ui(L, "adopt") : ui(L, "baby"), show: fresh.alive && fresh.relation === "spouse" },
    { id: "argue", label: ui(L, "argue"), show: fresh.alive && !fresh.taken && fresh.relation !== "child" },
    { id: "split", label: fresh.relation === "spouse" ? ui(L, "separate") : ui(L, "split"), show: fresh.alive && (fresh.relation === "dating" || fresh.relation === "spouse" || fresh.relation === "friend") },
    { id: "search", label: `${ui(L, "search")} (${moneyText(life, 15000)})`, show: fresh.taken && fresh.alive },
  ];
  return (
    <Sub title={fresh.first} onBack={onBack}>
      <div className="flex items-center gap-3">
        <Face {...lookOf(fresh)} happiness={fresh.happiness ?? fresh.love} size={92} />
        <div>
          <p className="font-serif text-2xl leading-tight">{fresh.first} {fresh.last}</p>
          <p className="text-sm text-black/55">{relationLabel(fresh, L)} · {fresh.age}</p>
          <p className="text-sm text-black/55">{ui(L, "met")} {fresh.met} · {personWork(fresh.job, L, fresh.gender)}</p>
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

function DoScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const L = life.lang;
  const groups = [
    ["self", "self"],
    ["people", "peopleGroup"],
    ["money", "money"],
    ["city", "city"],
  ] as const;
  return (
    <Sub title={ui(L, "do")} onBack={onBack}>
      <p className="text-sm text-black/55">{ui(L, "ageHint")}</p>
      <Notice life={life} />
      {groups.map(([g, key]) => (
        <div key={g} className="mt-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-black/40">{ui(L, key)}</h2>
          <div className="mt-2 space-y-2">
            {ACTIVITIES.filter((a) => a.group === g).map((a) => (
              <button key={a.id} type="button" className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={() => onLife((s) => act(s, a.id))}>
                <span className="block text-[16px]">{L === "uk" ? a.uk : a.en}</span>
                <span className="block text-sm text-black/50">{L === "uk" ? a.duk : a.den}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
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

function Stat({ label, word, value }: { label: string; word: string; value: number }) {
  return (
    <div className="rounded-xl bg-[#eef3fa] px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-black/40">{label}</p>
      <p className="text-[15px] font-semibold leading-tight">{word} <span className="font-normal tabular-nums text-black/45">{Math.round(value)}%</span></p>
      <div className="mt-1 h-1 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-[#0057B8]" style={{ width: `${value}%` }} /></div>
    </div>
  );
}
function Shell({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-[#dbe7f5] text-[#17241c]"><div className="relative mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-hidden bg-[#f4f7fb] shadow-2xl">{children}</div></div>;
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
  if (!p.alive) return ui(L, "dead");
  if (p.taken) return ui(L, "taken");
  if (p.relation === "spouse") return ui(L, "married");
  if (p.relation === "dating") return ui(L, "datingYou");
  if (p.relation === "child") return ui(L, "yourChild");
  if (p.relation === "parent") return ui(L, "parent");
  if (p.relation === "sibling") return ui(L, "sibling");
  if (p.relation === "ex") return ui(L, "ex");
  return ui(L, "friend");
}
function Tab({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return <button type="button" className={`py-3 text-[13px] font-semibold ${on ? "text-[#0057B8]" : "text-black/55"}`} onClick={onClick}>{label}</button>;
}
function Notice({ life }: { life: Life }) {
  const line = life.log[0];
  if (!line) return null;
  return <p className="mb-3 rounded-xl bg-[#fff6cc] px-3 py-2 text-sm leading-snug">{textOf(life.lang, line)}</p>;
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
        <Face {...look} happiness={p.happiness ?? 50} size={112} />
        <div className="min-w-0">
          <p className="font-serif text-xl leading-tight">{p.first} {p.last}</p>
          <p className="text-sm text-black/55">{p.age} · {personWork(p.job, L, p.gender)}</p>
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
  const monthly = Math.round(job.monthly * wageFactor(life.place, life.year, job.id) * (part ? 0.45 : 1));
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
    skin: p.skin ?? 1,
    hairStyle: p.hairStyle ?? (p.gender === "woman" ? "long" as HairStyle : "short" as HairStyle),
    hairColor: p.hairColor ?? 1,
    eyes: p.eyes ?? "brown" as Eyes,
    glasses: !!p.glasses,
    beard: !!p.beard && p.gender === "man",
    freckles: !!p.freckles,
    shirt: p.shirt ?? 2,
  };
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
