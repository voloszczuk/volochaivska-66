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
  return style === "short" || style === "side" || style === "textured" || style === "curls" || style === "quiff" || style === "part" || style === "pixie" || style === "bun";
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
  const showBeard = !!props.beard && props.gender === "man" && age >= 18;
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
          <stop offset="0.45" stopColor={hair} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <clipPath id={`${gid}c`}><path d={h.d} /></clipPath>
      </defs>
      <HairBack h={h} style={style} fill={`url(#${gid}h)`} hair={hair} dark={dark} />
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
      {showBeard ? <Beard h={h} hair={hair} kind={(Math.abs(props.jaw ?? 1) + Math.abs(props.hairColor)) % 3} /> : null}
      {showGlasses ? <Glasses h={h} /> : null}
      <HairFront h={h} style={style} fill={`url(#${gid}h)`} hair={hair} dark={dark} light={light} />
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




function capPath(h: Head, line = 18, drop = 4) {
  const crown = h.top - 28;
  const L = h.L - 8;
  const R = h.R + 8;
  const side = h.eyeY + drop;
  const hairline = h.top + line;
  return `M${L} ${side}
    C${L - 2} ${h.top + 4} ${L + 12} ${crown + 12} ${100 - 28} ${crown + 6}
    C${100 - 14} ${crown - 2} ${100 - 4} ${crown} 100 ${crown + 2}
    C${100 + 4} ${crown} ${100 + 14} ${crown - 2} ${100 + 28} ${crown + 6}
    C${R - 12} ${crown + 12} ${R + 2} ${h.top + 4} ${R} ${side}
    C${R - 14} ${hairline + 12} ${100 + 26} ${hairline + 2} 100 ${hairline}
    C${100 - 26} ${hairline + 2} ${L + 14} ${hairline + 12} ${L} ${side}Z`;
}

function HairBack({ h, style, fill }: { h: Head; style: HairStyle; fill: string; hair: string; dark: string }) {
  const crown = h.top - 26;
  const hang = (bottom: number, extra: number, right = 0) => {
    const L = h.L - extra;
    const R = h.R + extra + right;
    return `M${L} ${h.eyeY - 8}
      C${L} ${h.top + 6} ${L + 20} ${crown + 8} 100 ${crown}
      C${R - 20} ${crown + 8} ${R} ${h.top + 6} ${R} ${h.eyeY - 8}
      C${R + 2} ${(h.eyeY + bottom) / 2} ${R - 8} ${bottom - 8} ${R - 10} ${bottom}
      L${L + 10} ${bottom}
      C${L + 8} ${bottom - 8} ${L - 2} ${(h.eyeY + bottom) / 2} ${L} ${h.eyeY - 8}Z`;
  };
  if (style === "long") return <path fill={fill} d={hang(212, 20)} />;
  if (style === "bob") return <path fill={fill} d={hang(h.chin - 8, 16)} />;
  if (style === "bangs") return <path fill={fill} d={hang(h.chin - 4, 14, 12)} />;
  if (style === "braid") return <path fill={fill} d={hang(h.chin + 18, 18)} />;
  return null;
}

function HairFront({ h, style, fill, hair, dark, light }: { h: Head; style: HairStyle; fill: string; hair: string; dark: string; light: string }) {
  const sheen = <ellipse cx={100 - 22} cy={h.top - 8} rx={26} ry={12} fill={light} opacity="0.4" />;
  const scalp = <path fill={fill} d={capPath(h, h.stage === "baby" ? 10 : 18, h.stage === "baby" ? -4 : 4)} />;
  if (h.stage === "baby") {
    return <g>{scalp}{sheen}</g>;
  }
  if (style === "short" || style === "part") {
    return (
      <g>
        {scalp}
        {style === "part" ? <path d={`M${100 + 8} ${h.top - 18}C${100 + 16} ${h.top - 4} ${100 + 22} ${h.top + 8} ${100 + 12} ${h.top + 16}`} fill="none" stroke={light} strokeWidth="2.4" strokeLinecap="round" opacity="0.85" /> : null}
        {style === "part" ? <path fill={fill} d={`M${100 - 18} ${h.top + 2}C${100 - 26} ${h.top + 12} ${100 - 14} ${h.top + 20} ${100 - 2} ${h.top + 14}C${100 - 12} ${h.top + 8} ${100 - 16} ${h.top + 2} ${100 - 6} ${h.top}C${100 - 14} ${h.top - 6} ${100 - 20} ${h.top - 4} ${100 - 18} ${h.top + 2}Z`} /> : null}
        {sheen}
      </g>
    );
  }
  if (style === "side") {
    return (
      <g fill={fill}>
        {scalp}
        <path d={`M${h.L - 18} ${h.top}C${h.L} ${h.top - 30} ${100} ${h.top - 28} ${100 + 18} ${h.top - 8}C${100 - 6} ${h.top + 2} ${h.L + 4} ${h.top + 16} ${h.L - 8} ${h.top + 26}C${h.L - 22} ${h.top + 14} ${h.L - 26} ${h.top + 6} ${h.L - 18} ${h.top}Z`} />
        {sheen}
      </g>
    );
  }
  if (style === "textured") {
    return (
      <g fill={fill}>
        {scalp}
        <ellipse cx={100 - 24} cy={h.top - 12} rx="16" ry="11" />
        <ellipse cx={100 + 2} cy={h.top - 20} rx="18" ry="12" fill={hair} />
        <ellipse cx={100 + 28} cy={h.top - 10} rx="16" ry="11" />
        {sheen}
      </g>
    );
  }
  if (style === "curls") {
    const spots: [number, number, number][] = [
      [0, -30, 15], [-22, -24, 14], [22, -24, 14], [-40, -10, 14], [40, -10, 14],
      [-48, 8, 13], [48, 8, 13], [-46, 26, 12], [46, 26, 12], [-16, -8, 11], [16, -8, 11],
    ];
    return (
      <g>
        {scalp}
        {spots.map(([dx, dy, r], i) => <circle key={i} cx={100 + dx} cy={h.top + dy} r={r} fill={i % 2 ? hair : fill} />)}
        {sheen}
      </g>
    );
  }
  if (style === "quiff") {
    return (
      <g fill={fill}>
        {scalp}
        <path d={`M${h.L + 10} ${h.top - 8}L${h.L + 18} ${h.top - 40}L${h.L + 30} ${h.top - 6}L${100 - 8} ${h.top - 46}L${100 + 4} ${h.top - 6}L${100 + 16} ${h.top - 42}L${100 + 30} ${h.top - 6}L${h.R - 18} ${h.top - 36}L${h.R - 6} ${h.top - 4}Z`} />
        {sheen}
      </g>
    );
  }
  if (style === "bangs" || style === "long" || style === "bob") {
    const fringe = style === "bob"
      ? `M${h.L} ${h.top + 16}C${100 - 16} ${h.top + 28} ${100 + 16} ${h.top + 28} ${h.R} ${h.top + 16}C${100 + 12} ${h.top + 8} ${100 - 12} ${h.top + 8} ${h.L} ${h.top + 16}Z`
      : style === "bangs"
        ? `M${h.L - 2} ${h.top + 12}C${100 - 10} ${h.top + 30} ${100 + 20} ${h.top + 20} ${h.R + 2} ${h.top + 8}C${100 + 6} ${h.top + 4} ${h.L + 8} ${h.top + 2} ${h.L - 2} ${h.top + 12}Z`
        : "";
    return (
      <g fill={fill}>
        {scalp}
        {fringe ? <path d={fringe} /> : null}
        {sheen}
      </g>
    );
  }
  if (style === "pixie") {
    return (
      <g fill={fill}>
        <path fill={fill} d={capPath(h, 16, 0)} />
        <path d={`M${100 + 6} ${h.top - 16}C${100 + 34} ${h.top - 24} ${h.R + 14} ${h.top + 4} ${h.R + 6} ${h.top + 28}C${h.R - 8} ${h.top + 6} ${100 + 16} ${h.top - 4} ${100 + 6} ${h.top - 16}Z`} />
        {sheen}
      </g>
    );
  }
  if (style === "bun") {
    return (
      <g>
        <path fill={fill} d={capPath(h, 22, 8)} />
        <ellipse cx="100" cy={h.top - 24} rx="28" ry="18" fill={fill} />
        <path d={`M${100 - 18} ${h.top - 24}C${100 - 4} ${h.top - 36} ${100 + 16} ${h.top - 34} ${100 + 22} ${h.top - 20}`} fill="none" stroke={dark} strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
        {sheen}
      </g>
    );
  }
  if (style === "braid") {
    const rope = (side: number) => Array.from({ length: 8 }, (_, i) => {
      const y = h.top + 8 + i * 14;
      const x = 100 + side * ((h.R - 100) + 14) + (i % 2 ? side * 3 : side * -3);
      return <ellipse key={`${side}-${i}`} cx={x} cy={y} rx="7" ry="6.5" fill={i % 2 ? hair : fill} />;
    });
    return (
      <g>
        {scalp}
        {rope(-1)}
        {rope(1)}
        {sheen}
      </g>
    );
  }
  return <g>{scalp}{sheen}</g>;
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
  const y = h.mouthY - 2;
  const w = h.lipW * (h.stage === "baby" ? 0.62 : h.woman ? 0.95 : 0.82);
  const smile = happy >= 62 ? 2.4 : happy < 30 ? -3.2 : 0.4;
  const upper = shade(lip, -0.08);
  const lower = shade(lip, 0.12);
  return (
    <g>
      <path d={`M${100 - w} ${y + 1}Q${100 - w * 0.5} ${y - 4.5} ${100 - w * 0.12} ${y - 0.6}Q100 ${y - 3.4} ${100 + w * 0.12} ${y - 0.6}Q${100 + w * 0.5} ${y - 4.5} ${100 + w} ${y + 1}Q100 ${y + 2.4 + smile * 0.15} ${100 - w} ${y + 1}Z`} fill={upper} />
      <path d={`M${100 - w + 0.5} ${y + 1.2}Q100 ${y + 9 + smile} ${100 + w - 0.5} ${y + 1.2}Q100 ${y + 3.2} ${100 - w + 0.5} ${y + 1.2}Z`} fill={lower} />
      <path d={`M${100 - w * 0.72} ${y + 1.4}Q100 ${y + 2.6 + smile * 0.35} ${100 + w * 0.72} ${y + 1.4}`} fill="none" stroke={shade(lip, -0.38)} strokeWidth="0.8" opacity="0.55" strokeLinecap="round" />
      <path d={`M${100 - w * 0.28} ${y + 4.5}Q100 ${y + 6.2} ${100 + w * 0.28} ${y + 4.5}`} fill="none" stroke="#fff" strokeWidth="0.7" opacity="0.28" />
    </g>
  );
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

function Beard({ h, hair, kind }: { h: Head; hair: string; kind: number }) {
  const y = h.mouthY;
  const edge = shade(hair, -0.2);
  const jaw = `M${h.L + 16} ${y - 6}
    C${h.L + 8} ${y + 10} ${h.L + 18} ${h.chin - 14} 84 ${h.chin - 8}
    Q100 ${h.chin + 1} 116 ${h.chin - 8}
    C${h.R - 18} ${h.chin - 14} ${h.R - 8} ${y + 10} ${h.R - 16} ${y - 6}
    C${h.R - 24} ${y + 2} 114 ${y + 8} 108 ${y + 11}
    Q100 ${y + 15} 92 ${y + 11}
    C86 ${y + 8} ${h.L + 24} ${y + 2} ${h.L + 16} ${y - 6}Z`;
  const stash = `M88 ${y - 8}Q95 ${y - 3.2} 100 ${y - 6.6}Q105 ${y - 3.2} 112 ${y - 8}Q100 ${y - 1.6} 88 ${y - 8}Z`;
  if (kind === 0) {
    return (
      <g>
        <path d={jaw} fill={hair} opacity="0.38" />
        <path d={stash} fill={hair} opacity="0.45" />
      </g>
    );
  }
  if (kind === 2) {
    return (
      <g fill={hair}>
        <path d={stash} />
        <path d={`M93 ${y + 11}Q100 ${h.chin - 8} 107 ${y + 11}Q100 ${y + 16} 93 ${y + 11}Z`} />
        <path d={`M95 ${y + 13}Q100 ${h.chin - 12} 105 ${y + 13}`} fill="none" stroke={edge} strokeWidth="0.7" opacity="0.45" />
      </g>
    );
  }
  return (
    <g fill={hair}>
      <path d={jaw} />
      <path d={stash} />
      <path d={`M86 ${y + 12}Q100 ${h.chin - 8} 114 ${y + 12}`} fill="none" stroke={edge} strokeWidth="0.8" opacity="0.3" />
    </g>
  );
}
