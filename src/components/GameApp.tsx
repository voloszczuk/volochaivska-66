import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { childrenDelta, childrenTaken, civilianDeaths, deathCaption, deathDelta, detained, detainedDelta } from "@/game/casualty";
import { NOTEBOOK } from "@/game/content";
import { ageOn, longDate, weekday } from "@/game/dates";
import { createAudio, type Audio } from "@/game/audio";
import {
  beginGame,
  choose,
  clearSave,
  dismissBanner,
  dismissQuiet,
  drink,
  fresh,
  interact,
  loadState,
  medicine,
  saveState,
} from "@/game/sim";
import { HOUSE, type GameState } from "@/game/types";
import type { InputState } from "@/game/world";

export function GameApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const input = useRef<InputState>({
    keys: new Set(),
    probe: null,
    moveX: 0,
    moveY: 0,
    lookDx: 0,
    lookDy: 0,
  });
  const [state, setState] = useState<GameState>(() => fresh());
  const stateRef = useRef(state);
  stateRef.current = state;
  const lookRef = useRef<string | null>(null);
  const [lookLabel, setLookLabel] = useState<string | null>(null);
  const [room, setRoom] = useState("Kitchen");
  const [locked, setLocked] = useState(false);
  const [notebook, setNotebook] = useState(false);
  const [coarse, setCoarse] = useState(false);
  const [ready, setReady] = useState(false);
  const audioRef = useRef<Audio | null>(null);
  const worldLock = useRef<(v: boolean) => void>(() => {});

  useEffect(() => {
    const saved = loadState();
    if (saved) setState(saved);
    setCoarse(window.matchMedia("(pointer: coarse)").matches);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const audio = createAudio();
    audioRef.current = audio;
    audio.setMuted(!stateRef.current.sound);
    let disposed = false;
    let world: { dispose: () => void; setLocked: (v: boolean) => void } | null = null;
    void import("@/game/world").then(({ createWorld }) => {
      if (disposed) return;
      world = createWorld(
        canvas,
        audio,
        input.current,
        () => stateRef.current,
        (id, label) => {
          lookRef.current = id;
          setLookLabel(label);
        },
        setRoom,
      );
      worldLock.current = world.setLocked;
    });
    const onLock = () => {
      const on = document.pointerLockElement === canvas;
      setLocked(on);
      worldLock.current(on);
    };
    document.addEventListener("pointerlockchange", onLock);
    const down = (e: KeyboardEvent) => {
      input.current.keys.add(e.code);
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      if (e.code === "KeyE") {
        const id = lookRef.current;
        if (id && stateRef.current.mode === "play" && !stateRef.current.card) {
          setState((s) => interact(s, id));
        }
      }
      if (e.code === "Escape") setNotebook(false);
    };
    const up = (e: KeyboardEvent) => input.current.keys.delete(e.code);
    const blur = () => input.current.keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      disposed = true;
      document.removeEventListener("pointerlockchange", onLock);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      world?.dispose();
    };
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    if (state.mode !== "title") saveState(state);
    audioRef.current?.setMuted(!state.sound);
  }, [state, ready]);

  function useTarget() {
    const id = lookRef.current;
    if (!id) return;
    audioRef.current?.unlock();
    setState((s) => interact(s, id));
  }

  function lockRoom() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const s = stateRef.current;
    if (s.mode !== "play" || s.card || s.quietNote) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    audioRef.current?.unlock();
    const p = canvas.requestPointerLock?.();
    if (p && typeof (p as Promise<void>).catch === "function") {
      (p as Promise<void>).catch(() => {});
    }
  }

  const playing = state.mode === "play";
  const showHud = playing && !state.quietNote && !state.card;
  const deaths = civilianDeaths(state.date);
  const dDeath = deathDelta(state.date);
  const held = detained(state.date);
  const dHeld = detainedDelta(state.date);
  const kids = childrenTaken(state.date);

  return (
    <main className="fixed inset-0 overflow-hidden bg-coal text-paper">
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none"
        onClick={lockRoom}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
          e.currentTarget.dataset.lx = String(e.clientX);
          e.currentTarget.dataset.ly = String(e.clientY);
          e.currentTarget.dataset.sx = String(e.clientX);
          e.currentTarget.dataset.sy = String(e.clientY);
          e.currentTarget.dataset.pid = String(e.pointerId);
        }}
        onPointerMove={(e) => {
          const el = e.currentTarget;
          if (el.dataset.pid !== String(e.pointerId)) return;
          const lx = Number(el.dataset.lx || e.clientX);
          const ly = Number(el.dataset.ly || e.clientY);
          input.current.lookDx += e.clientX - lx;
          input.current.lookDy += e.clientY - ly;
          el.dataset.lx = String(e.clientX);
          el.dataset.ly = String(e.clientY);
        }}
        onPointerUp={(e) => {
          const el = e.currentTarget;
          if (el.dataset.pid !== String(e.pointerId)) return;
          const lx = Number(el.dataset.sx || e.clientX);
          const ly = Number(el.dataset.sy || e.clientY);
          el.dataset.pid = "";
          if (Math.hypot(e.clientX - lx, e.clientY - ly) < 12) useTarget();
        }}
      />

      {showHud && (
        <>
          <header className="pointer-events-none absolute left-0 top-0 max-w-[58%] p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:max-w-[16rem] sm:p-5">
            <p className="font-serif text-sm text-plaster">
              {weekday(state.date)} · {longDate(state.date)}
            </p>
            <p className="mt-1 text-xs uppercase tracking-widest text-faint">
              {room} · {clock(state.hour)}
            </p>
            <Count n={deaths} delta={dDeath} label="Civilian deaths" note={deathCaption(state.date)} />
            <Count n={held} delta={dHeld} label="Detained or missing" note="Incomplete record" />
            {kids !== null && (
              <Count n={kids} delta={childrenDelta(state.date)} label="Children deported" note="Register, from 2022" warn />
            )}
          </header>

          <aside className="pointer-events-none absolute right-0 top-0 w-[42%] max-w-36 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-right sm:w-44 sm:p-4">
            <Meter label="You" a={state.player.hunger} b={state.player.thirst} c={state.player.fatigue} />
            <Meter label={`${HOUSE.child}, ${ageOn(state.date)}`} a={state.child.hunger} b={state.child.thirst} c={state.child.fear} fear />
            <p className="mt-2 text-[11px] leading-snug text-faint">
              {state.flags.power ? "Power" : "No power"} · {state.flags.tap ? "Tap" : "No tap"} · {state.flags.gas ? "Gas" : "No gas"}
              <br />
              {Math.floor(state.supplies.food)} meals · {state.supplies.water.toFixed(0)} L · {Math.floor(state.supplies.uah)} ₴ · {Math.floor(state.supplies.rub)} ₽
            </p>
          </aside>

          <div className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2">
            <div className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-paper/80" />
            <div className="absolute left-0 top-1/2 h-px w-3 -translate-y-1/2 bg-paper/80" />
          </div>

          {coarse && !state.card && (
            <p className="pointer-events-none absolute bottom-40 left-1/2 w-[min(18rem,70vw)] -translate-x-1/2 text-center text-xs text-plaster">
              Drag to look. The stick walks. Tap what you are facing.
            </p>
          )}

          {!locked && !coarse && !state.card && (
            <p className="pointer-events-none absolute bottom-28 left-1/2 w-[min(28rem,90vw)] -translate-x-1/2 text-center text-sm text-plaster">
              Click the room to look. WASD to walk. E to use what you are facing.
            </p>
          )}

          {lookLabel && !state.card && !coarse && (
            <button
              type="button"
              onClick={useTarget}
              className="absolute bottom-16 left-1/2 min-h-11 -translate-x-1/2 bg-paper px-4 py-2 font-serif text-coal"
            >
              {lookLabel}
            </button>
          )}

          {!coarse && (
            <div className="absolute left-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
              <Tiny onClick={() => setState((s) => drink(s, "you"))}>Drink</Tiny>
              <Tiny onClick={() => setState((s) => drink(s, "her"))}>Her cup</Tiny>
              <Tiny onClick={() => setState((s) => medicine(s))}>Dose</Tiny>
              <Tiny onClick={() => setNotebook(true)}>Record</Tiny>
            </div>
          )}
        </>
      )}

      {state.banner && playing && (
        <div className="absolute bottom-32 left-1/2 z-10 w-[min(36rem,calc(100%-2rem))] -translate-x-1/2 bg-ink/95 p-4 text-paper shadow-none">
          <p className="font-serif text-base leading-relaxed">{state.banner}</p>
          <button type="button" className="mt-3 min-h-11 bg-paper px-3 py-2 text-sm text-coal" onClick={() => setState((s) => dismissBanner(s))}>
            Continue
          </button>
        </div>
      )}

      {state.quietNote && playing && (
        <Sheet kicker="The nights you slept" title="You were not playing. You were still here." source="Each line is a morning. The toll is the running UN record, spread across the days of that year.">
          <p className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink">{state.quietNote}</p>
          <button type="button" className="mt-4 min-h-11 w-full bg-coal px-3 py-3 text-left text-paper" onClick={() => setState((s) => dismissQuiet(s))}>
            Face this morning
          </button>
        </Sheet>
      )}

      {state.card && !state.quietNote && state.mode !== "ending" && (
        <Sheet kicker={state.card.kicker} title={state.card.title} source={state.card.source}>
          <p className="whitespace-pre-wrap font-serif text-[15px] leading-relaxed text-ink">{state.card.body}</p>
          <div className="mt-4 flex flex-col gap-2">
            {state.card.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                disabled={c.disabled}
                onClick={() => {
                  audioRef.current?.unlock();
                  setState((s) => choose(s, c.id));
                }}
                className="min-h-11 border border-line bg-coal px-3 py-3 text-left text-paper disabled:opacity-40"
              >
                <span className="block font-serif">{c.label}</span>
                {c.hint && <span className="mt-1 block text-xs text-muted">{c.hint}</span>}
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {state.mode === "ending" && state.card && (
        <div className="absolute inset-0 z-20 overflow-y-auto bg-coal/95 px-5 py-10">
          <article className="mx-auto max-w-xl">
            <p className="text-xs uppercase tracking-widest text-tungsten">{state.card.kicker}</p>
            <h1 className="mt-2 font-serif text-4xl text-paper">{state.card.title}</h1>
            <p className="mt-6 whitespace-pre-wrap font-serif text-lg leading-relaxed text-plaster">{state.card.body}</p>
            <button
              type="button"
              className="mt-8 min-h-11 bg-paper px-4 py-3 text-coal"
              onClick={() => {
                clearSave();
                setState(fresh());
                setNotebook(false);
              }}
            >
              Begin again at 6 April 2014
            </button>
          </article>
        </div>
      )}

      {state.mode === "title" && (
        <div className="absolute inset-x-0 bottom-0 z-20 max-h-[58dvh] overflow-y-auto p-3 sm:inset-y-0 sm:left-0 sm:max-h-none sm:w-[32rem] sm:p-6">
          <article className="bg-coal/92 p-5 sm:p-7">
            <p className="text-xs uppercase tracking-[0.22em] text-tungsten">Kalininskyi · Donetsk · 83017</p>
            <h1 className="mt-2 font-serif text-4xl leading-none text-paper sm:text-5xl">Volochaivska 66</h1>
            <p className="mt-4 font-serif text-lg text-plaster">Flat 14. A fictional household. A real street.</p>
            <div className="mt-6 space-y-3 font-serif text-[15px] leading-relaxed text-paper/95">
              <p>
                You are {HOUSE.player}, librarian at the school two streets over. Your daughter {HOUSE.child} is four. Her father, {HOUSE.husband}, is in Dnipro and said he would send for you. It is 6 April 2014. By tomorrow the men in the regional administration will proclaim a republic.
              </p>
              <p>
                The corner keeps a count. Civilian deaths follow the UN record for the Donbas, then — from 24 February 2022 — for all of Ukraine. People detained or missing are an incomplete tally. Children deported or transferred are not shown until 2022, because that is when that record starts.
              </p>
              <p>You cook, wash, and sleep in the flat. The next day does not happen until you sleep. The aim is to leave with her.</p>
              <p>On a phone, drag the picture to look and use the stick to walk. Nothing to install. It plays in the browser.</p>
              <p className="text-muted">This is not a game you are meant to enjoy. Shelling is audible. You can turn that off.</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="min-h-11 bg-paper px-4 py-3 text-coal"
                onClick={() => {
                  audioRef.current?.unlock();
                  setState(beginGame(state.sound));
                }}
              >
                Begin
              </button>
              <button
                type="button"
                className="min-h-11 border border-line px-4 py-3"
                onClick={() => setState((s) => ({ ...s, sound: !s.sound }))}
              >
                Shelling {state.sound ? "audible" : "silent"}
              </button>
              <button type="button" className="min-h-11 border border-line px-4 py-3" onClick={() => setNotebook(true)}>
                How the numbers work
              </button>
            </div>
          </article>
        </div>
      )}

      {notebook && (
        <div className="absolute inset-0 z-30 overflow-y-auto bg-coal/92 px-5 py-8">
          <article className="mx-auto max-w-xl">
            <h2 className="font-serif text-3xl">The record</h2>
            <p className="mt-4 whitespace-pre-wrap font-serif text-[15px] leading-relaxed text-plaster">{NOTEBOOK}</p>
            {state.log.length > 0 && (
              <ul className="mt-6 space-y-1 text-sm text-muted">
                {state.log.slice(-12).map((l, i) => (
                  <li key={i}>
                    {l.date} — {l.text}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex gap-3">
              <button type="button" className="min-h-11 bg-paper px-4 py-3 text-coal" onClick={() => setNotebook(false)}>
                Close
              </button>
              {state.mode === "play" && (
                <button
                  type="button"
                  className="min-h-11 border border-line px-4 py-3"
                  onClick={() => {
                    clearSave();
                    setState(fresh());
                    setNotebook(false);
                  }}
                >
                  Abandon this life
                </button>
              )}
            </div>
          </article>
        </div>
      )}

      {coarse && playing && !state.card && !state.quietNote && (
        <>
          <Stick
            onChange={(x, y) => {
              input.current.moveX = x;
              input.current.moveY = y;
            }}
          />
          <div className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-3 z-10 flex max-w-[58%] flex-col items-end gap-2">
            {lookLabel && (
              <button type="button" onClick={useTarget} className="min-h-12 bg-paper px-4 py-3 text-left font-serif text-base text-coal">
                {lookLabel}
              </button>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Tiny onClick={() => setState((s) => drink(s, "you"))}>Drink</Tiny>
              <Tiny onClick={() => setState((s) => drink(s, "her"))}>Her cup</Tiny>
              <Tiny onClick={() => setState((s) => medicine(s))}>Dose</Tiny>
              <Tiny onClick={() => setNotebook(true)}>Record</Tiny>
            </div>
          </div>
        </>
      )}
    </main>
  );
}

function Count({
  n,
  delta,
  label,
  note,
  warn,
  showDelta = true,
}: {
  n: number;
  delta: number;
  label: string;
  note: string;
  warn?: boolean;
  showDelta?: boolean;
}) {
  return (
    <div className="mt-3">
      <p className={`font-serif text-xl tabular-nums sm:text-2xl ${warn ? "text-tungsten" : "text-paper"}`}>{n.toLocaleString("en-GB")}</p>
      <p className="text-[11px] uppercase tracking-widest text-muted">{label}</p>
      <p className="text-[11px] text-faint">
        {note}
        {showDelta && delta !== 0 ? ` · ${delta > 0 ? "+" : ""}${delta} today` : ""}
      </p>
    </div>
  );
}

function Meter({ label, a, b, c, fear }: { label: string; a: number; b: number; c: number; fear?: boolean }) {
  return (
    <div className="mb-2">
      <p className="text-[11px] uppercase tracking-widest text-faint">{label}</p>
      <Bar name="Hunger" v={a} />
      <Bar name="Thirst" v={b} />
      <Bar name={fear ? "Fear" : "Fatigue"} v={c} />
    </div>
  );
}

function Bar({ name, v }: { name: string; v: number }) {
  return (
    <div className="mt-1 flex items-center gap-2">
      <span className="w-12 text-[10px] text-faint">{name}</span>
      <span className="h-1 flex-1 bg-line">
        <span className={`block h-full ${v > 75 ? "bg-rust" : "bg-plaster"}`} style={{ width: `${Math.max(0, Math.min(100, v))}%` }} />
      </span>
    </div>
  );
}

function Tiny({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="pointer-events-auto min-h-11 min-w-11 border border-line bg-coal/80 px-2 py-2 text-left text-xs text-plaster">
      {children}
    </button>
  );
}

function Sheet({
  kicker,
  title,
  source,
  children,
}: {
  kicker: string;
  title: string;
  source?: string;
  children: ReactNode;
}) {
  return (
    <div className="absolute inset-0 z-10 flex items-end justify-center p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:items-center sm:p-3">
      <article className="max-h-[78dvh] w-full max-w-lg overflow-y-auto bg-paper p-4 text-coal sm:p-6" style={{ animation: "rise 180ms ease-out" }}>
        <p className="text-[11px] uppercase tracking-widest text-rust">{kicker}</p>
        <h2 className="mt-1 font-serif text-2xl leading-tight">{title}</h2>
        <div className="mt-3">{children}</div>
        {source && <p className="mt-4 text-[11px] leading-snug text-faint">{source}</p>}
      </article>
    </div>
  );
}

function Stick({ onChange }: { onChange: (x: number, y: number) => void }) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  function report(x: number, y: number) {
    setKnob({ x, y });
    onChange(x, y);
  }
  return (
    <div
      ref={base}
      className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-10 h-32 w-32 rounded-full border border-plaster/40 bg-coal/55"
      style={{ touchAction: "none" }}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        const v = stickValue(e, base.current);
        report(v.x, v.y);
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const v = stickValue(e, base.current);
        report(v.x, v.y);
      }}
      onPointerUp={() => report(0, 0)}
      onPointerCancel={() => report(0, 0)}
    >
      <div
        className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full bg-paper/90"
        style={{ transform: `translate(calc(-50% + ${knob.x * 32}px), calc(-50% + ${-knob.y * 32}px))` }}
      />
    </div>
  );
}

function stickValue(e: PointerEvent<HTMLDivElement>, el: HTMLDivElement | null) {
  if (!el) return { x: 0, y: 0 };
  const r = el.getBoundingClientRect();
  const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, -y)) };
}

function clock(hour: number) {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour % 1) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
