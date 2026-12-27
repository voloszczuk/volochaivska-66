import { memo, useId } from "react";
import { coerceHair, type Build, type Eyes, type Gender, type HairStyle } from "@/game/life";

export const SKINS = ["#f6d7c3", "#f0c4a6", "#e0a67e", "#c48462", "#a86b45"];
export const HAIR_COLORS = ["#2a211c", "#6b3a22", "#8d4a28", "#c4924a", "#5c4638", "#c8c2b8", "#c4472a"];
export const SHIRTS = ["#1f6b45", "#2a4f86", "#6b4a32", "#8c3b32", "#2c2c2c", "#efeae2"];
export const EYE: Record<Eyes, string> = { brown: "#7a4e2c", green: "#5f9a62", blue: "#5b92c4", grey: "#7d8b96" };

export type Stage = "baby" | "toddler" | "child" | "teen" | "adult" | "elder";

export function stageOf(age: number): Stage {
  if (age < 2) return "baby";
  if (age < 5) return "toddler";
  if (age < 13) return "child";
  if (age < 18) return "teen";
  if (age < 62) return "adult";
  return "elder";
}

function shade(hex: string, p: number) {
  const n = Number.parseInt(hex.slice(1), 16);
  const k = (ch: number) => Math.max(0, Math.min(255, Math.round(ch + (p < 0 ? ch * p : (255 - ch) * p))));
  return `#${[k((n >> 16) & 255), k((n >> 8) & 255), k(n & 255)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
function mix(a: string, b: string, t: number) {
  const pa = Number.parseInt(a.slice(1), 16);
  const pb = Number.parseInt(b.slice(1), 16);
  const c = (i: number) => Math.round(((pa >> i) & 255) * (1 - t) + ((pb >> i) & 255) * t);
  return `#${[c(16), c(8), c(0)].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

export type FaceProps = {
  gender: Gender;
  skin: number;
  hairStyle: HairStyle | string;
  hairColor: number;
  eyes: Eyes;
  glasses?: boolean;
  beard?: boolean;
  freckles?: boolean;
  shirt?: number;
  happiness?: number;
  size?: number;
  age?: number;
  nose?: number;
  jaw?: number;
  brows?: number;
  lips?: number;
  build?: Build;
};

type Head = {
  d: string;
  stage: Stage;
  woman: boolean;
  age: number;
  top: number;
  chin: number;
  L: number;
  R: number;
  eyeY: number;
  gap: number;
  rx: number;
  ry: number;
  noseY: number;
  mouthY: number;
  lipW: number;
};

function buildHead(gender: Gender, age: number, jawGene: number, lipGene: number): Head {
  const stage = stageOf(age);
  const woman = gender === "woman";
  const jaw = Math.max(0, Math.min(4, jawGene));
  const j = (jaw - 2) * (woman ? 1.4 : 2.4);
  let top = 62;
  let chin = 176;
  let half = woman ? 58 : 60;
  let eyeY = 102;
  let gap = 23;
  let rx = woman ? 15 : 14;
  let ry = woman ? 16 : 14.5;
  if (stage === "baby") {
    top = 66; chin = 174; half = 64; eyeY = 104; gap = 22; rx = 17; ry = 18;
  } else if (stage === "toddler" || stage === "child") {
    top = 64; chin = 174; half = woman ? 60 : 61; eyeY = 102; rx = 15.5; ry = 16.5;
  } else if (stage === "elder") {
    top = 64; chin = 180; half = woman ? 59 : 62; eyeY = 104; rx = woman ? 13.5 : 12.5; ry = woman ? 13 : 11.5;
  }
  half += j * 0.35;
  const chinW = (woman ? 36 : 42) + j;
  const L = 100 - half;
  const R = 100 + half;
  const d = `M100 ${top}
    C${100 - half * 0.78} ${top + 4} ${L - 2} ${top + 28} ${L} ${eyeY}
    C${L} ${eyeY + 28} ${L + 8} ${chin - 36} ${100 - chinW} ${chin - 16}
    Q100 ${chin + 2} ${100 + chinW} ${chin - 16}
    C${R - 8} ${chin - 36} ${R} ${eyeY + 28} ${R} ${eyeY}
    C${R + 2} ${top + 28} ${100 + half * 0.78} ${top + 4} 100 ${top}Z`;
  const mouthY = stage === "baby" ? 142 : stage === "elder" ? 150 : 146;
  const lipW = (woman ? 18 : 16.5) * (0.9 + Math.max(0, Math.min(4, lipGene)) * 0.05);
  return { d, stage, woman, age, top, chin, L, R, eyeY, gap, rx, ry, noseY: eyeY + 26, mouthY, lipW };
}

function earsOut(style: HairStyle) {
  return style === "bun" || style === "updo" || style === "pony" || style === "pixie" || style === "crop" || style === "short" || style === "buzz" || style === "fade" || style === "side" || style === "crew" || style === "curls" || style === "recede" || style === "bald" || style === "undercut";
}

export const Face = memo(function Face(props: FaceProps) {
  const age = props.age ?? 28;
  const h = buildHead(props.gender, age, props.jaw ?? (props.gender === "man" ? 3 : 1), props.lips ?? (props.gender === "woman" ? 3 : 1));
  const style = coerceHair(props.gender, props.hairStyle, age);
  const skin = SKINS[Math.abs(props.skin) % SKINS.length] ?? SKINS[1];
  const rawHair = HAIR_COLORS[Math.abs(props.hairColor) % HAIR_COLORS.length] ?? HAIR_COLORS[1];
  const grey = age < 50 ? 0 : Math.min(0.85, (age - 50) / 28);
  const hair = grey ? mix(rawHair, "#ddd8d2", grey) : rawHair;
  const dark = shade(hair, -0.28);
  const light = shade(hair, 0.32);
  const gid = useId().replace(/:/g, "");
  const shirt = SHIRTS[Math.abs(props.shirt ?? 0) % SHIRTS.length] ?? SHIRTS[0];
  const showBeard = !!props.beard && props.gender === "man" && age >= 16;
  const showGlasses = !!props.glasses && age >= 6;
  const happy = props.happiness ?? 72;
  const lip = h.woman ? "#c47c72" : "#b08478";
  const iris = EYE[props.eyes] ?? EYE.brown;

  return (
    <svg width={props.size ?? 96} height={props.size ?? 96} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <radialGradient id={`${gid}s`} cx="50%" cy="40%" r="58%">
          <stop offset="0" stopColor={shade(skin, 0.2)} />
          <stop offset="0.62" stopColor={skin} />
          <stop offset="1" stopColor={shade(skin, -0.12)} />
        </radialGradient>
        <radialGradient id={`${gid}i`} cx="38%" cy="36%" r="65%">
          <stop offset="0" stopColor={shade(iris, 0.42)} />
          <stop offset="0.62" stopColor={iris} />
          <stop offset="1" stopColor={shade(iris, -0.38)} />
        </radialGradient>
        <linearGradient id={`${gid}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.4" stopColor={hair} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <clipPath id={`${gid}c`}><path d={h.d} /></clipPath>
      </defs>
      <path d={`M76 ${h.chin - 12}L72 200H128L124 ${h.chin - 12}Q100 ${h.chin + 2} 76 ${h.chin - 12}Z`} fill={shade(skin, -0.04)} />
      <path d={`M64 200L80 ${h.chin + 8}Q100 ${h.chin + 2} 120 ${h.chin + 8}L136 200Z`} fill={shirt} />
      <path d={h.d} fill={`url(#${gid}s)`} />
      <g clipPath={`url(#${gid}c)`}>
        <ellipse cx="74" cy={h.eyeY + 18} rx="16" ry="9" fill="#e7a090" opacity="0.35" />
        <ellipse cx="126" cy={h.eyeY + 18} rx="16" ry="9" fill="#e7a090" opacity="0.35" />
        <ellipse cx="100" cy={h.eyeY - 6} rx="26" ry="12" fill="#fff" opacity="0.14" />
        {props.freckles && age > 2 ? <Freckles y={h.eyeY + 16} /> : null}
        {h.stage === "elder" ? (
          <g fill="none" stroke={shade(skin, -0.25)} strokeWidth="0.8" opacity="0.5" strokeLinecap="round">
            <path d={`M70 ${h.top + 16}Q100 ${h.top + 10} 130 ${h.top + 16}`} />
            <path d={`M${100 - h.gap - 8} ${h.eyeY + 6}q-6 3 -4 7`} />
            <path d={`M${100 + h.gap + 8} ${h.eyeY + 6}q6 3 4 7`} />
          </g>
        ) : null}
      </g>
      <Brows h={h} color={dark} thick={h.woman ? 2.2 : 2.8 + (props.brows ?? 2) * 0.15} />
      <Eyes h={h} iris={`url(#${gid}i)`} skin={skin} happy={happy} woman={h.woman} />
      <Nose h={h} skin={skin} />
      <Mouth h={h} happy={happy} lip={lip} />
      {showBeard ? <Beard h={h} hair={hair} /> : null}
      {showGlasses ? <Glasses h={h} /> : null}
      <Hair h={h} style={style} fill={`url(#${gid}h)`} hair={hair} dark={dark} light={light} />
      {earsOut(style) && h.stage !== "baby" ? <Ears h={h} skin={skin} /> : null}
    </svg>
  );
});

function Ears({ h, skin }: { h: Head; skin: string }) {
  const y = h.eyeY + 12;
  return (
    <g>
      <ellipse cx={h.L - 1} cy={y} rx="7" ry="11" fill={shade(skin, -0.04)} />
      <ellipse cx={h.R + 1} cy={y} rx="7" ry="11" fill={shade(skin, -0.04)} />
      <path d={`M${h.L - 1} ${y - 3}q2.4 4 0 8`} fill="none" stroke={shade(skin, -0.22)} strokeWidth="0.9" />
      <path d={`M${h.R + 1} ${y - 3}q-2.4 4 0 8`} fill="none" stroke={shade(skin, -0.22)} strokeWidth="0.9" />
    </g>
  );
}

function Hair({ h, style, fill, hair, dark, light }: { h: Head; style: HairStyle; fill: string; hair: string; dark: string; light: string }) {
  if (style === "bald") return <ellipse cx="100" cy={h.top + 10} rx="34" ry="12" fill="#fff" opacity="0.22" />;
  if (h.stage === "baby") {
    return (
      <g fill={hair}>
        <path d={`M58 96C52 62 70 40 100 38C130 40 148 62 142 96C130 78 112 70 100 70C88 70 70 78 58 96Z`} />
        <path d="M86 40q6 -12 10 1" fill="none" stroke={hair} strokeWidth="4" strokeLinecap="round" />
        <path d="M104 38q6 -11 9 2" fill="none" stroke={hair} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "recede") {
    return (
      <g fill={fill}>
        <path d="M40 118C36 86 52 64 70 70C62 96 58 112 64 124C52 124 44 122 40 118Z" />
        <path d="M160 118C164 86 148 64 130 70C138 96 142 112 136 124C148 124 156 122 160 118Z" />
        <path d="M68 58C78 46 90 50 100 56C110 50 122 46 132 58C122 66 108 68 100 66C92 68 78 66 68 58Z" />
      </g>
    );
  }
  const short = style === "crop" || style === "short" || style === "crew" || style === "buzz" || style === "fade" || style === "side" || style === "undercut" || style === "curls";
  const framed = style === "waves" || style === "long" || style === "shoulder" || style === "bob" || style === "bangs";
  const line = style === "bangs" ? 90 : style === "waves" || style === "long" ? 82 : style === "bob" || style === "shoulder" ? 80 : style === "pixie" ? 84 : style === "buzz" ? 78 : short ? 76 : 72;
  const side = framed ? 100 : short ? 108 : 114;
  const vol = style === "curls" || style === "waves" ? 2 : style === "buzz" ? 14 : 4;
  const d = `M42 ${side}
    C34 76 40 ${46 + vol} 66 ${30 + vol}
    C80 ${18 + vol} 90 ${16 + vol} 100 ${20 + vol}
    C110 ${16 + vol} 120 ${18 + vol} 134 ${30 + vol}
    C160 ${46 + vol} 166 76 158 ${side}
    C148 ${line + 8} 126 ${line + 2} 100 ${line}
    C74 ${line + 2} 52 ${line + 8} 42 ${side}Z`;
  const drop = style === "bob" ? 168 : style === "bangs" || style === "shoulder" ? 186 : 204;
  const wave = style === "waves" ? 8 : 0;
  return (
    <g>
      <path d={d} fill={fill} />
      {framed ? (
        <g>
          <path fill={fill} d={`M50 46C18 72 ${6 - wave} 124 ${20 - wave} ${drop}C36 ${drop - 16} 46 140 56 102C60 78 68 58 50 46Z`} />
          <path fill={fill} d={`M150 46C182 72 ${194 + wave} 124 ${180 + wave} ${drop}C164 ${drop - 16} 154 140 144 102C140 78 132 58 150 46Z`} />
          {style === "bangs" ? <path fill={fill} d="M48 78C60 98 80 96 100 100C120 96 140 98 152 78C140 70 120 66 100 68C80 66 60 70 48 78Z" /> : null}
          {style === "waves" ? <path fill={fill} d="M46 70C62 88 84 82 100 74C120 66 140 74 156 62C140 52 116 48 100 54C80 48 58 56 46 70Z" /> : null}
        </g>
      ) : null}
      {style === "bun" || style === "updo" ? (
        <g>
          <ellipse cx="100" cy={style === "updo" ? 16 : 18} rx={style === "updo" ? 28 : 24} ry="15" fill={fill} />
          <ellipse cx="100" cy="14" rx="14" ry="6" fill={light} opacity="0.35" />
        </g>
      ) : null}
      {style === "pony" ? (
        <g>
          <path fill={fill} d="M112 28C132 24 150 70 142 150L126 148C134 78 126 36 108 32Z" />
          <path d="M104 26h20" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ) : null}
      {style === "braid" ? (
        <g>
          <path fill={fill} d="M158 34C178 68 174 128 162 174C170 192 160 204 150 204L140 196C152 176 154 140 144 100C140 68 142 48 158 34Z" />
          <g fill="none" stroke={dark} strokeWidth="1.3" opacity="0.5" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => <path key={i} d={i % 2 ? `M148 ${84 + i * 13}L166 ${94 + i * 13}` : `M166 ${84 + i * 13}L148 ${94 + i * 13}`} />)}
          </g>
        </g>
      ) : null}
      {style === "waves" || style === "curls" ? (
        <path d="M48 36q10 -10 16 2q12 -12 20 0q12 -10 18 2" fill="none" stroke={dark} strokeWidth="1.4" opacity="0.35" strokeLinecap="round" />
      ) : null}
      {style === "side" || style === "fade" || style === "undercut" ? (
        <path d="M70 40Q100 30 138 46" fill="none" stroke={light} strokeWidth="2" opacity="0.55" strokeLinecap="round" />
      ) : null}
    </g>
  );
}

function Brows({ h, color, thick }: { h: Head; color: string; thick: number }) {
  if (h.stage === "baby") return null;
  const y = h.eyeY - h.ry - 10;
  const arch = h.woman ? 5 : 2.6;
  const half = h.rx + 1;
  return (
    <g fill="none" stroke={color} strokeWidth={thick} strokeLinecap="round">
      <path d={`M${100 - h.gap - half} ${y + 2}Q${100 - h.gap} ${y - arch} ${100 - h.gap + half - 1} ${y + 1}`} />
      <path d={`M${100 + h.gap - half + 1} ${y + 1}Q${100 + h.gap} ${y - arch} ${100 + h.gap + half} ${y + 2}`} />
    </g>
  );
}

function Eyes({ h, iris, skin, happy, woman }: { h: Head; iris: string; skin: string; happy: number; woman: boolean }) {
  const lid = happy < 30 ? 0.65 : h.stage === "elder" ? 0.22 : 0.08;
  const one = (cx: number, side: number) => (
    <g>
      <ellipse cx={cx} cy={h.eyeY} rx={h.rx} ry={h.ry} fill="#fff" />
      <circle cx={cx} cy={h.eyeY + 1} r={h.ry * 0.72} fill={iris} />
      <circle cx={cx} cy={h.eyeY + 1.5} r={h.ry * 0.34} fill="#1a120e" />
      <circle cx={cx - h.rx * 0.32} cy={h.eyeY - h.ry * 0.18} r={h.ry * 0.16} fill="#fff" />
      <circle cx={cx + h.rx * 0.18} cy={h.eyeY + h.ry * 0.28} r={h.ry * 0.07} fill="#fff" opacity="0.8" />
      <path d={`M${cx - h.rx} ${h.eyeY - 1}Q${cx} ${h.eyeY - h.ry * (1.15 - lid)} ${cx + h.rx} ${h.eyeY - 1}L${cx + h.rx} ${h.eyeY - h.ry - 1}Q${cx} ${h.eyeY - h.ry - 4} ${cx - h.rx} ${h.eyeY - h.ry - 1}Z`} fill={skin} />
      <path d={`M${cx - h.rx + 0.5} ${h.eyeY - 1}Q${cx} ${h.eyeY - h.ry * (1.05 - lid)} ${cx + h.rx - 0.5} ${h.eyeY - 1}`} fill="none" stroke="#3a2a22" strokeWidth="1.35" strokeLinecap="round" />
      {woman && h.stage !== "baby" ? (
        <g fill="none" stroke="#2c211c" strokeWidth="0.85" strokeLinecap="round" opacity="0.75">
          <path d={`M${cx - 2} ${h.eyeY - h.ry + 1}l${side * -0.2} -3`} />
          <path d={`M${cx + 3} ${h.eyeY - h.ry}l${side * 0.4} -3.2`} />
        </g>
      ) : null}
    </g>
  );
  return <g>{one(100 - h.gap, -1)}{one(100 + h.gap, 1)}</g>;
}

function Nose({ h, skin }: { h: Head; skin: string }) {
  const y = h.noseY;
  const ink = shade(skin, -0.22);
  return (
    <g>
      <path d={`M100 ${y - 14}Q${100 - 1.5} ${y - 2} 100 ${y}`} fill="none" stroke={ink} strokeWidth="1.3" opacity="0.35" strokeLinecap="round" />
      <ellipse cx={94} cy={y + 1} rx="3.2" ry="2" fill={ink} opacity="0.28" />
      <ellipse cx={106} cy={y + 1} rx="3.2" ry="2" fill={ink} opacity="0.28" />
    </g>
  );
}

function Mouth({ h, happy, lip }: { h: Head; happy: number; lip: string }) {
  const y = h.mouthY;
  const w = h.lipW;
  if (happy >= 55 && h.stage !== "baby") {
    const open = 11 + Math.min(6, (happy - 55) / 10);
    return (
      <g>
        <path d={`M${100 - w} ${y}Q100 ${y - 5} ${100 + w} ${y}Q100 ${y + 2.5} ${100 - w} ${y}Z`} fill={shade(lip, -0.06)} />
        <path d={`M${100 - w + 1.5} ${y + 1}Q100 ${y + open} ${100 + w - 1.5} ${y + 1}Z`} fill="#6a3430" />
        <path d={`M${100 - w + 3.5} ${y + 2}Q100 ${y + 6} ${100 + w - 3.5} ${y + 2}L${100 + w - 4} ${y + 5.5}Q100 ${y + 7} ${100 - w + 4} ${y + 5.5}Z`} fill="#fffefb" />
        <path d={`M${100 - w + 1} ${y + open * 0.45}Q100 ${y + open + 1} ${100 + w - 1} ${y + open * 0.45}Q100 ${y + open * 0.62} ${100 - w + 1} ${y + open * 0.45}Z`} fill={lip} />
      </g>
    );
  }
  const bend = happy > 42 ? 5 : happy < 30 ? -4 : 1.5;
  return <path d={`M${100 - w * 0.8} ${y}Q100 ${y + bend} ${100 + w * 0.8} ${y}`} fill="none" stroke={shade(lip, -0.1)} strokeWidth="2.4" strokeLinecap="round" />;
}

function Freckles({ y }: { y: number }) {
  const pts = [[-16, 1], [-10, 4], [-5, 0], [6, 2], [11, 0], [16, 3], [-1, 5], [3, 1]];
  return <g fill="#c48462" opacity="0.5">{pts.map(([x, dy], i) => <circle key={i} cx={100 + x} cy={y + dy} r={i % 2 ? 0.8 : 1.1} />)}</g>;
}

function Glasses({ h }: { h: Head }) {
  const w = h.rx * 2 + 8;
  const ht = h.ry * 2 + 4;
  const y = h.eyeY - ht / 2;
  return (
    <g fill="none" stroke="#3a342e" strokeWidth="1.6">
      <rect x={100 - h.gap - w / 2} y={y} width={w} height={ht} rx="8" />
      <rect x={100 + h.gap - w / 2} y={y} width={w} height={ht} rx="8" />
      <path d={`M${100 - h.gap + w / 2} ${h.eyeY}H${100 + h.gap - w / 2}`} />
    </g>
  );
}

function Beard({ h, hair }: { h: Head; hair: string }) {
  return (
    <path fill={hair} opacity="0.9" d={`M${h.L + 12} ${h.eyeY + 16}C${h.L + 8} ${h.mouthY + 4} ${h.L + 18} ${h.chin - 8} 78 ${h.chin - 10}Q100 ${h.chin + 6} 122 ${h.chin - 10}C${h.R - 18} ${h.chin - 8} ${h.R - 8} ${h.mouthY + 4} ${h.R - 12} ${h.eyeY + 16}C${h.R - 22} ${h.mouthY} 100 ${h.mouthY + 8} ${h.L + 12} ${h.eyeY + 16}Z`} />
  );
}
