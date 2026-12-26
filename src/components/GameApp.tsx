import { useEffect, useState, type ReactNode } from "react";
import {
  act,
  ageUp,
  applyJob,
  buy,
  childTotal,
  choose,
  currency,
  deathTotal,
  fullName,
  interact,
  interested,
  jobName,
  JOBS,
  moneyText,
  nameChild,
  newLife,
  NUMBERS_NOTE,
  obituary,
  quitJob,
  randomName,
  rentOf,
  salaryOf,
  subj,
  type Gender,
  type Interest,
  type JobId,
  type Life,
  type Person,
} from "@/game/life";
import { deathCaption } from "@/game/casualty";
import { Brain, Briefcase, ChevronLeft, Heart, House, Plus, Smile, Sparkles, Users } from "lucide-react";

const SAVE = "volochaivska-life-v1";
type Screen = "title" | "create" | "play" | "job" | "assets" | "people" | "person" | "numbers" | "dead";

const SKINS = ["#f3d0b0", "#d9a36a", "#8d5a3b"];
const HAIRS = ["#241c16", "#6b3a22", "#d1b15a", "#3e4a38"];

function Face({
  gender,
  skin,
  hair,
  happiness,
  size = 96,
}: {
  gender: Gender;
  skin: number;
  hair: number;
  happiness: number;
  size?: number;
}) {
  const s = SKINS[skin] ?? SKINS[0];
  const h = HAIRS[hair] ?? HAIRS[0];
  const mouth = happiness > 62 ? "M30 66 Q40 76 50 66" : happiness < 38 ? "M30 72 Q40 64 50 72" : "M32 68 H48";
  const long = hair === 1 || (hair === 3 && gender === "woman");
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden>
      <circle cx="40" cy="42" r="22" fill={s} />
      {long ? <path d="M18 40 Q16 78 28 78 L24 46 Q20 36 18 40" fill={h} /> : null}
      {long ? <path d="M62 40 Q64 78 52 78 L56 46 Q60 36 62 40" fill={h} /> : null}
      <path d={hair === 2 ? "M20 40 Q40 18 60 40 Q52 28 40 28 Q28 28 20 40" : "M18 42 Q18 18 40 16 Q62 18 62 42 Q52 26 40 26 Q28 26 18 42"} fill={h} />
      <circle cx="32" cy="46" r="2.2" fill="#241c16" />
      <circle cx="48" cy="46" r="2.2" fill="#241c16" />
      <path d={mouth} fill="none" stroke="#6b3a3a" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Bar({ icon, value, color }: { icon: ReactNode; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 text-current" style={{ color }}>
        {icon}
      </span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-black/10">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="w-7 text-right text-xs tabular-nums text-black/60">{value}</span>
    </div>
  );
}

function loadSave(): Life | null {
  try {
    const raw = localStorage.getItem(SAVE);
    if (!raw) return null;
    const life = JSON.parse(raw) as Life;
    if (life.version !== 1 || !life.player?.first) return null;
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
  const [draft, setDraft] = useState({
    first: "",
    last: "",
    gender: "woman" as Gender,
    interest: "men" as Interest,
    skin: 0,
    hair: 0,
  });
  const [doing, setDoing] = useState(false);
  const [childName, setChildName] = useState("");

  useEffect(() => {
    setHasSave(!!loadSave());
  }, []);

  useEffect(() => {
    if (!life) return;
    localStorage.setItem(SAVE, JSON.stringify(life));
    setHasSave(true);
  }, [life]);

  function update(fn: (s: Life) => Life) {
    setLife((s) => (s ? fn(s) : s));
  }

  function openPlay(next: Life) {
    setLife(next);
    setScreen(next.dead ? "dead" : "play");
  }

  if (screen === "title" || screen === "numbers" && !life) {
    return (
      <Shell>
        {screen === "numbers" ? (
          <Numbers onBack={() => setScreen("title")} />
        ) : (
          <div className="flex flex-1 flex-col justify-between px-6 py-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f7a45]">Donetsk · 2014</p>
              <h1 className="mt-3 font-serif text-4xl leading-tight text-[#14241c]">A life</h1>
              <p className="mt-4 text-[17px] leading-relaxed text-[#24352c]">
                You are 18. You live alone in Kalininskyi. The year is 2014. You work, you meet people, you can marry, you can have children and name them. The war is not a separate menu. It is the city.
              </p>
            </div>
            <div className="space-y-3">
              <Big onClick={() => setScreen("create")}>New life</Big>
              {hasSave ? (
                <Big
                  tone="ghost"
                  onClick={() => {
                    const saved = loadSave();
                    if (saved) openPlay(saved);
                  }}
                >
                  Continue
                </Big>
              ) : null}
              <button className="w-full py-2 text-sm text-[#1f7a45]" onClick={() => setScreen("numbers")}>
                How the numbers work
              </button>
            </div>
          </div>
        )}
      </Shell>
    );
  }

  if (screen === "create") {
    return (
      <Shell>
        <div className="flex-1 overflow-y-auto px-5 py-6">
          <button className="mb-4 flex items-center gap-1 text-sm text-[#1f7a45]" onClick={() => setScreen("title")}>
            <ChevronLeft size={16} /> Back
          </button>
          <h1 className="font-serif text-3xl">Who are you?</h1>
          <p className="mt-1 text-sm text-black/60">18 years old. Donetsk. A rented room. Alone.</p>
          <div className="mt-5 flex justify-center">
            <Face gender={draft.gender} skin={draft.skin} hair={draft.hair} happiness={60} />
          </div>
          <Label>Gender</Label>
          <div className="grid grid-cols-2 gap-2">
            {(["woman", "man"] as Gender[]).map((g) => (
              <Pick key={g} on={draft.gender === g} onClick={() => setDraft({ ...draft, gender: g, interest: g === "woman" ? "men" : "women" })}>
                {g === "woman" ? "Woman" : "Man"}
              </Pick>
            ))}
          </div>
          <Label>Interested in</Label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["women", "Women"],
                ["men", "Men"],
                ["both", "Either"],
              ] as [Interest, string][]
            ).map(([id, label]) => (
              <Pick key={id} on={draft.interest === id} onClick={() => setDraft({ ...draft, interest: id })}>
                {label}
              </Pick>
            ))}
          </div>
          <Label>Skin</Label>
          <div className="flex gap-3">
            {SKINS.map((c, i) => (
              <button key={c} className={`h-10 w-10 rounded-full ring-2 ${draft.skin === i ? "ring-[#1f7a45]" : "ring-transparent"}`} style={{ background: c }} onClick={() => setDraft({ ...draft, skin: i })} />
            ))}
          </div>
          <Label>Hair</Label>
          <div className="flex gap-3">
            {HAIRS.map((c, i) => (
              <button key={c} className={`h-10 w-10 rounded-full ring-2 ${draft.hair === i ? "ring-[#1f7a45]" : "ring-transparent"}`} style={{ background: c }} onClick={() => setDraft({ ...draft, hair: i })} />
            ))}
          </div>
          <Label>Name</Label>
          <div className="grid grid-cols-2 gap-2">
            <input className={field} placeholder="First" value={draft.first} onChange={(e) => setDraft({ ...draft, first: e.target.value })} />
            <input className={field} placeholder="Last" value={draft.last} onChange={(e) => setDraft({ ...draft, last: e.target.value })} />
          </div>
          <button
            className="mt-2 text-sm text-[#1f7a45]"
            onClick={() => {
              const n = randomName(draft.gender);
              setDraft({ ...draft, ...n });
            }}
          >
            Random name
          </button>
          <div className="mt-6">
            <Big
              onClick={() => {
                const first = draft.first.trim();
                const last = draft.last.trim();
                if (first.length < 1 || last.length < 1) return;
                openPlay(newLife({ ...draft, first, last }));
              }}
            >
              Begin in April 2014
            </Big>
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
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8c3b32]">Obituary</p>
          <h1 className="mt-2 font-serif text-3xl">{fullName(life.player)}</h1>
          <p className="mt-1 text-sm text-black/50">
            {life.player.age} · {life.place} · {life.year}
          </p>
          <p className="mt-5 text-[16px] leading-relaxed">{obituary(life)}</p>
          <p className="mt-4 text-sm leading-relaxed text-black/55">
            {deathTotal(life.year).toLocaleString("en-GB")} civilian deaths in the UN record by the end of {Math.min(life.year, 2022)}.
            {childTotal(life.year) === null ? " The children register had not started." : ` Children on the deportation register: ${childTotal(life.year)!.toLocaleString("en-GB")}.`}
          </p>
          <div className="mt-8">
            <Big
              onClick={() => {
                localStorage.removeItem(SAVE);
                setLife(null);
                setHasSave(false);
                setScreen("title");
              }}
            >
              New life
            </Big>
          </div>
        </div>
      </Shell>
    );
  }

  const person = life.people.find((p) => p.id === personId) ?? null;

  return (
    <Shell>
      {screen === "play" ? <LifeHome life={life} /> : null}
      {screen === "job" ? <JobScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "assets" ? <AssetScreen life={life} onBack={() => setScreen("play")} onLife={update} /> : null}
      {screen === "people" ? (
        <PeopleScreen
          life={life}
          onBack={() => setScreen("play")}
          onOpen={(id) => {
            setPersonId(id);
            setScreen("person");
          }}
        />
      ) : null}
      {screen === "person" && person ? (
        <PersonScreen
          life={life}
          person={person}
          onBack={() => setScreen("people")}
          onLife={update}
        />
      ) : null}
      {screen === "numbers" ? <Numbers onBack={() => setScreen("play")} /> : null}

      {screen === "play" ? (
        <nav className="relative grid shrink-0 grid-cols-5 border-t border-black/10 bg-white px-1 pt-2 pb-[max(10px,env(safe-area-inset-bottom))]">
          <NavButton label="Work" onClick={() => setScreen("job")}>
            <Briefcase size={20} />
          </NavButton>
          <NavButton label="Home" onClick={() => setScreen("assets")}>
            <House size={20} />
          </NavButton>
          <div className="flex justify-center">
            <button
              className="flex h-16 w-16 -translate-y-5 flex-col items-center justify-center rounded-full bg-[#1f8a4d] text-white shadow-lg disabled:bg-black/30"
              disabled={!!life.pending}
              onClick={() => update((s) => {
                const n = ageUp(s);
                return n;
              })}
            >
              <Plus size={22} />
              <span className="text-[10px] font-bold tracking-wide">AGE</span>
            </button>
          </div>
          <NavButton label="People" onClick={() => setScreen("people")}>
            <Users size={20} />
          </NavButton>
          <NavButton
            label="Do"
            onClick={() => {
              setScreen("play");
              setDoing(true);
            }}
          >
            <Sparkles size={20} />
          </NavButton>
        </nav>
      ) : null}

      {life.pending ? (
        <div className="absolute inset-0 z-20 flex items-end bg-black/45 sm:items-center sm:justify-center">
          <div className="max-h-[88%] w-full overflow-y-auto rounded-t-3xl bg-white p-5 sm:max-w-md sm:rounded-3xl">
            {life.pending.kind === "name" ? (
              <>
                <h2 className="font-serif text-2xl">{life.pending.title}</h2>
                <p className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed">{life.pending.body}</p>
                <input
                  className={`${field} mt-4`}
                  placeholder="First name"
                  value={childName}
                  autoFocus
                  onChange={(e) => setChildName(e.target.value)}
                />
                <button
                  className="mt-2 text-sm text-[#1f7a45]"
                  onClick={() => setChildName(randomName(life.pending && life.pending.kind === "name" ? life.pending.gender : "woman").first)}
                >
                  Suggest a name
                </button>
                <div className="mt-4">
                  <Big
                    onClick={() => {
                      const name = childName;
                      update((s) => nameChild(s, name));
                      setChildName("");
                    }}
                  >
                    This is the name
                  </Big>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8c3b32]">{life.year}</p>
                <h2 className="mt-1 font-serif text-2xl">{life.pending.title}</h2>
                <p className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed">{life.pending.body}</p>
                {life.pending.source ? <p className="mt-3 text-xs leading-relaxed text-black/45">{life.pending.source}</p> : null}
                <div className="mt-4 space-y-2">
                  {life.pending.choices.map((c) => (
                    <button
                      key={c.id}
                      className="w-full rounded-2xl border border-black/10 bg-[#f6faf7] px-4 py-3 text-left text-[16px] leading-snug active:bg-[#e5f3ea]"
                      onClick={() => update((s) => choose(s, c.id))}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}

      {screen === "play" && !life.pending ? <DoSheet open={doing} setOpen={setDoing} life={life} onLife={update} onNumbers={() => setScreen("numbers")} /> : null}
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#d5e8dc] text-[#17241c]">
      <div className="relative mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-hidden bg-[#f7faf8] shadow-2xl">{children}</div>
    </div>
  );
}

function LifeHome({ life }: { life: Life }) {
  const deaths = deathTotal(life.year);
  const kids = childTotal(life.year);
  return (
    <>
      <header className="shrink-0 bg-white px-5 pt-[max(16px,env(safe-area-inset-top))] pb-4">
        <div className="flex items-center gap-3">
          <Face gender={life.player.gender} skin={life.player.skin} hair={life.player.hair} happiness={life.player.happiness} size={84} />
          <div className="min-w-0">
            <h1 className="truncate font-serif text-2xl leading-tight">{fullName(life.player)}</h1>
            <p className="text-sm text-black/60">
              {life.player.age} · {life.place} · {life.year}
            </p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums">{moneyText(life, life.player.money)}</p>
          </div>
        </div>
        <div className="mt-3 space-y-1.5">
          <Bar icon={<Smile size={16} />} value={life.player.happiness} color="#e0a100" />
          <Bar icon={<Heart size={16} />} value={life.player.health} color="#d64545" />
          <Bar icon={<Brain size={16} />} value={life.player.smarts} color="#2a7de1" />
          <Bar icon={<Sparkles size={16} />} value={life.player.looks} color="#8d4fd6" />
        </div>
        <p className="mt-3 text-[11px] leading-snug text-black/50">
          {deaths.toLocaleString("en-GB")} civilian deaths, running total, end of {Math.min(life.year, 2022)}. {deathCaption(`${Math.min(life.year, 2022)}-12-31`)}.
          {kids === null ? " Children deported or transferred: the register has not started." : ` Children deported or transferred, register: ${kids.toLocaleString("en-GB")}.`}
        </p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 pb-28">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-black/40">
            {life.actionsLeft} thing{life.actionsLeft === 1 ? "" : "s"} left in {life.year}. Do is bottom right. The green button starts the next year.
        </p>
        <ul className="space-y-3">
          {life.log.map((line, i) => (
            <li key={`${line.year}-${i}`} className="rounded-2xl bg-white px-4 py-3 text-[15px] leading-relaxed shadow-sm">
              <span className="mr-2 text-xs font-semibold text-[#1f7a45]">{line.year}</span>
              {line.text}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function DoSheet({ open, setOpen, life, onLife, onNumbers }: { open: boolean; setOpen: (v: boolean) => void; life: Life; onLife: (fn: (s: Life) => Life) => void; onNumbers: () => void }) {
  const items = [
    ["study", "Study", "An hour with a book. Smarts go up."],
    ["walk", "Walk", "Outside, the long way if you have to."],
    ["rest", "Stay in", "Eat, sleep, be in the room."],
    ["clinic", `Clinic (${moneyText(life, 1500)})`, "Pay them. Feel less ill."],
    ["go-out", "Go out", "Spend a little. You might meet someone."],
    ["date", "Look for a date", "One person. They can say no."],
    ["market", "Sell on the side", "Cigarettes, fuel, whatever is short. It can go wrong."],
    ["leave", life.place === "Donetsk" ? "Try to leave Donetsk" : `Leave ${life.place}`, "A road, a train, or a checkpoint."],
  ] as const;
  return (
    <>
      {open ? (
        <div className="absolute inset-0 z-10 flex items-end bg-black/40">
          <div className="max-h-[80%] w-full overflow-y-auto rounded-t-3xl bg-white p-4 pb-8">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-serif text-xl">This year</h2>
              <button className="text-sm text-black/50" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
            <p className="mb-3 text-sm text-black/50">{life.actionsLeft} left. Aging starts the next year.</p>
            <div className="space-y-2">
              {items.map(([id, label, detail]) => (
                <button
                  key={id}
                  className="block w-full rounded-2xl bg-[#f3f7f4] px-4 py-3 text-left"
                  onClick={() => {
                    onLife((s) => act(s, id));
                    setOpen(false);
                  }}
                >
                  <span className="block text-[16px]">{label}</span>
                  <span className="block text-sm text-black/50">{detail}</span>
                </button>
              ))}
              <button className="block w-full px-4 py-3 text-left text-sm text-[#1f7a45]" onClick={onNumbers}>
                How the numbers work
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function JobScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  return (
    <Sub title="Work" onBack={onBack}>
      <p className="text-sm text-black/60">
        {life.job === "none" ? "You are not working." : `${jobName(life.job)} · ${life.jobYears} year${life.jobYears === 1 ? "" : "s"} · ${moneyText(life, salaryOf(life))} a year`}
        . Paid in {currency(life)}.
        {life.place === "Donetsk" && life.year >= 2015 ? " In occupied Donetsk that means rubles, and the wage is often late." : ""}
      </p>
      {life.job !== "none" ? (
        <button className="mt-3 text-sm text-[#8c3b32]" onClick={() => onLife(quitJob)}>
          Quit
        </button>
      ) : null}
      <div className="mt-4 space-y-2">
        {JOBS.map((job) => (
          <button key={job.id} className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={() => onLife((s) => applyJob(s, job.id as JobId))}>
            <span className="block text-[16px]">
              {job.name}
              {life.job === job.id ? " · current" : ""}
            </span>
            <span className="block text-sm text-black/50">
              {job.blurb} {job.smarts ? `Needs smarts ${job.smarts}.` : ""}
            </span>
          </button>
        ))}
      </div>
    </Sub>
  );
}

function AssetScreen({ life, onBack, onLife }: { life: Life; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const home = life.home === "owned" ? "You own a small flat." : life.home === "room" ? `You rent a room. ${moneyText(life, rentOf(life))} a year, taken when you age.` : "You have nowhere to sleep.";
  return (
    <Sub title="Home" onBack={onBack}>
      <p className="text-[16px] leading-relaxed">{home}</p>
      <p className="mt-2 text-[16px]">{life.car ? "You have a used car. It helps on a road out." : "You have no car."}</p>
      <p className="mt-3 text-sm text-black/50">The sign on the money is what people were paid in where you are. The number is your savings, not a real exchange rate.</p>
      <div className="mt-4 space-y-2">
        {life.home === "none" ? <Row title={`Rent a room (${moneyText(life, 3000)})`} detail="A deposit, then rent each year." onClick={() => onLife((s) => buy(s, "room"))} /> : null}
        {life.home !== "owned" ? <Row title={`Buy a small flat (${moneyText(life, 160000)})`} detail="No rent after that." onClick={() => onLife((s) => buy(s, "flat"))} /> : null}
        {life.home === "owned" ? <Row title="Sell the flat" detail={life.place === "Donetsk" && life.year >= 2015 ? "In occupied Donetsk it will not fetch what you paid." : "You go back to renting a room."} onClick={() => onLife((s) => buy(s, "sell-flat"))} /> : null}
        {!life.car ? <Row title={`Buy a used car (${moneyText(life, 42000)})`} detail="Starts on the second try. Useful if you leave." onClick={() => onLife((s) => buy(s, "car"))} /> : <Row title={`Sell the car (${moneyText(life, 18000)})`} detail="You will walk." onClick={() => onLife((s) => buy(s, "sell-car"))} />}
      </div>
    </Sub>
  );
}

function PeopleScreen({ life, onBack, onOpen }: { life: Life; onBack: () => void; onOpen: (id: string) => void }) {
  const groups: { label: string; people: Person[] }[] = [
    { label: "Family", people: life.people.filter((p) => p.relation === "spouse" || p.relation === "child") },
    { label: "Seeing", people: life.people.filter((p) => p.relation === "dating") },
    { label: "Friends", people: life.people.filter((p) => p.relation === "friend") },
    { label: "Past", people: life.people.filter((p) => p.relation === "ex" || !p.alive) },
  ];
  return (
    <Sub title="People" onBack={onBack}>
      {life.people.length === 0 ? <p className="text-[16px] leading-relaxed">You don't know anyone here yet. Go out, or look for a date. Both are under This year.</p> : null}
      {groups.map((g) =>
        g.people.length ? (
          <div key={g.label} className="mt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-black/40">{g.label}</h2>
            <div className="mt-2 space-y-2">
              {g.people.map((p) => (
                <button key={p.id} className="flex w-full items-center gap-3 rounded-2xl bg-white px-3 py-3 text-left shadow-sm" onClick={() => onOpen(p.id)}>
                  <Face gender={p.gender} skin={2} hair={p.gender === "woman" ? 1 : 0} happiness={p.love} size={48} />
                  <span>
                    <span className="block text-[16px]">
                      {p.first} {p.last}
                      {p.taken ? " · taken" : ""}
                      {!p.alive ? " · dead" : ""}
                    </span>
                    <span className="block text-sm text-black/50">
                      {relationLabel(p)} · {p.age}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null,
      )}
    </Sub>
  );
}

function PersonScreen({ life, person, onBack, onLife }: { life: Life; person: Person; onBack: () => void; onLife: (fn: (s: Life) => Life) => void }) {
  const fresh = life.people.find((p) => p.id === person.id) ?? person;
  const bothMen = life.player.gender === "man" && fresh.gender === "man";
  const actions: { id: string; label: string; show: boolean }[] = [
    { id: "time", label: "Spend time", show: fresh.alive && !fresh.taken },
    { id: "gift", label: `Give a gift (${moneyText(life, 2000)})`, show: fresh.alive && !fresh.taken && fresh.relation !== "child" },
    { id: "ask", label: "Ask to date", show: fresh.alive && (fresh.relation === "friend" || fresh.relation === "ex") && interested(life, fresh.gender) },
    { id: "propose", label: "Propose", show: fresh.alive && fresh.relation === "dating" },
    { id: "baby", label: bothMen ? "Apply to adopt" : "Try for a child", show: fresh.alive && fresh.relation === "spouse" },
    { id: "argue", label: "Argue", show: fresh.alive && !fresh.taken && fresh.relation !== "child" },
    { id: "split", label: fresh.relation === "spouse" ? "Separate" : "End it", show: fresh.alive && (fresh.relation === "dating" || fresh.relation === "spouse" || fresh.relation === "friend") },
    { id: "search", label: `Try to bring ${fresh.first} back (${moneyText(life, 12000)})`, show: fresh.taken && fresh.alive },
  ];
  return (
    <Sub title={fresh.first} onBack={onBack}>
      <div className="flex items-center gap-3">
        <Face gender={fresh.gender} skin={1} hair={fresh.gender === "woman" ? 1 : 0} happiness={fresh.love} size={72} />
        <div>
          <p className="font-serif text-2xl">
            {fresh.first} {fresh.last}
          </p>
          <p className="text-sm text-black/55">
            {relationLabel(fresh)} · {fresh.age} · met in {fresh.met}
          </p>
        </div>
      </div>
      {fresh.relation !== "child" && fresh.alive ? (
        <div className="mt-4">
          <Bar icon={<Heart size={16} />} value={fresh.love} color="#d64545" />
          <p className="mt-1 text-xs text-black/45">How {subj(fresh.gender)} feels about you.</p>
        </div>
      ) : null}
      {fresh.taken ? <p className="mt-4 text-[16px] leading-relaxed">{fresh.first} was taken. {subj(fresh.gender)[0].toUpperCase()}{subj(fresh.gender).slice(1)} is on the register. You do not know the address.</p> : null}
      {!fresh.alive ? <p className="mt-4 text-[16px]">{fresh.first} died.</p> : null}
      <div className="mt-4 space-y-2">
        {actions.filter((a) => a.show).map((a) => (
          <button key={a.id} className="block w-full rounded-2xl bg-white px-4 py-3 text-left text-[16px] shadow-sm" onClick={() => onLife((s) => interact(s, fresh.id, a.id))}>
            {a.label}
          </button>
        ))}
      </div>
      {fresh.relation === "child" && fresh.alive && !fresh.taken ? <p className="mt-4 text-sm text-black/50">Spend time with them. If school comes, the year will ask you.</p> : null}
    </Sub>
  );
}

function Numbers({ onBack }: { onBack: () => void }) {
  return (
    <Sub title="The numbers" onBack={onBack}>
      {NUMBERS_NOTE.split("\n\n").map((p) => (
        <p key={p.slice(0, 24)} className="mb-4 text-[16px] leading-relaxed">
          {p}
        </p>
      ))}
    </Sub>
  );
}

function Sub({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2">
        <button className="flex items-center gap-1 rounded-full px-2 py-2 text-sm text-[#1f7a45]" onClick={onBack}>
          <ChevronLeft size={18} /> Back
        </button>
        <h1 className="font-serif text-2xl">{title}</h1>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8">{children}</div>
    </div>
  );
}

function relationLabel(p: Person): string {
  if (!p.alive) return "dead";
  if (p.taken) return "taken";
  if (p.relation === "spouse") return "married to you";
  if (p.relation === "dating") return "seeing you";
  if (p.relation === "child") return "your child";
  if (p.relation === "ex") return "ex";
  return "friend";
}

function NavButton({ children, label, onClick }: { children: ReactNode; label: string; onClick: () => void }) {
  return (
    <button className="flex flex-col items-center gap-0.5 py-1 text-[11px] text-black/70" onClick={onClick}>
      {children}
      {label}
    </button>
  );
}

function Row({ title, detail, onClick }: { title: string; detail: string; onClick: () => void }) {
  return (
    <button className="block w-full rounded-2xl bg-white px-4 py-3 text-left shadow-sm" onClick={onClick}>
      <span className="block text-[16px]">{title}</span>
      <span className="block text-sm text-black/50">{detail}</span>
    </button>
  );
}

const field = "w-full rounded-xl border border-black/15 bg-white px-3 py-3 text-base outline-none";

function Label({ children }: { children: ReactNode }) {
  return <p className="mt-4 mb-2 text-xs font-semibold uppercase tracking-wider text-black/45">{children}</p>;
}

function Pick({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button className={`rounded-2xl px-3 py-3 text-[15px] ${on ? "bg-[#1f8a4d] text-white" : "bg-white text-black"}`} onClick={onClick}>
      {children}
    </button>
  );
}

function Big({ children, onClick, tone = "solid" }: { children: ReactNode; onClick: () => void; tone?: "solid" | "ghost" }) {
  return (
    <button className={`w-full rounded-2xl px-4 py-4 text-[17px] font-semibold ${tone === "solid" ? "bg-[#1f8a4d] text-white" : "bg-white text-[#14241c]"}`} onClick={onClick}>
      {children}
    </button>
  );
}
