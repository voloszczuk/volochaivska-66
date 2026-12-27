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

function HairBack({ style, fill, hair }: { style: HairStyle; fill: string; hair: string; dark: string }) {
  if (style === "bangs") {
    return <path fill={fill} d="M34 104C24 66 48 34 92 32C128 28 166 48 172 86C182 122 178 158 168 174C154 186 136 172 124 158C104 148 84 152 72 140C54 156 36 148 32 126C26 112 28 106 34 104Z" />;
  }
  if (style === "long") {
    return (
      <path fill={fill} d="M22 112C12 68 36 32 78 30C108 22 146 28 164 48C186 72 196 112 188 156C180 196 160 220 124 222L76 222C40 220 18 196 22 156C14 120 14 90 22 112Z" />
    );
  }
  if (style === "bob") {
    return (
      <path fill={fill} d="M28 110C18 66 42 32 100 30C158 32 182 66 172 110C184 146 166 174 132 176L68 176C34 174 16 146 28 110Z" />
    );
  }
  if (style === "braid") {
    return <path fill={fill} d="M30 112C20 70 44 36 100 34C156 36 180 70 170 112C182 150 164 188 136 192L64 192C36 188 18 150 30 112Z" />;
  }
  if (style === "curls") {
    const side: [number, number, number][] = [
      [40, 86, 15], [160, 86, 15], [34, 106, 13], [166, 106, 13], [44, 122, 11], [156, 122, 11],
    ];
    return <g>{side.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? hair : fill} />)}</g>;
  }
  return null;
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
      <HairBack style={style} fill={`url(#${gid}h)`} hair={hair} dark={dark} />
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


function HairFront({ h, style, fill, hair, dark, light }: { h: Head; style: HairStyle; fill: string; hair: string; dark: string; light: string }) {
  const sheen = (cx: number, cy: number, rx: number, ry: number) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={light} opacity="0.42" />;
  if (h.stage === "baby") {
    return (
      <g fill={hair}>
        <path d="M66 104C60 72 78 50 100 48C122 50 140 72 134 104C122 86 112 78 100 78C88 78 78 86 66 104Z" />
        {sheen(86, 62, 16, 8)}
      </g>
    );
  }
  if (style === "short") {
    return (
      <g>
        <path fill={fill} d="M44 106C40 70 58 36 100 32C142 36 160 70 156 106C142 84 122 72 100 70C78 72 58 84 44 106Z" />
        {sheen(78, 50, 26, 12)}
      </g>
    );
  }
  if (style === "side") {
    return (
      <g fill={fill}>
        <path d="M44 106C40 70 58 36 100 32C142 36 160 70 156 106C142 84 122 72 100 70C78 72 58 84 44 106Z" />
        <path d="M26 68C34 42 72 32 118 44C96 72 62 90 34 98C22 82 18 72 26 68Z" />
        {sheen(70, 46, 18, 9)}
      </g>
    );
  }
  if (style === "textured") {
    return (
      <g>
        <path fill={fill} d="M44 106C40 70 58 36 100 32C142 36 160 70 156 106C142 84 122 72 100 70C78 72 58 84 44 106Z" />
        <ellipse cx="76" cy="50" rx="16" ry="11" fill={fill} />
        <ellipse cx="104" cy="40" rx="18" ry="12" fill={hair} />
        <ellipse cx="132" cy="52" rx="16" ry="11" fill={fill} />
        {sheen(82, 44, 14, 7)}
      </g>
    );
  }
  if (style === "curls") {
    const top: [number, number, number][] = [
      [100, 28, 15], [80, 34, 14], [120, 34, 14], [62, 50, 14], [138, 50, 14],
      [52, 70, 14], [148, 70, 14], [48, 90, 13], [152, 90, 13], [100, 48, 13], [88, 42, 11], [112, 42, 11],
    ];
    return (
      <g>
        {top.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? hair : fill} />)}
        {sheen(84, 38, 14, 8)}
      </g>
    );
  }
  if (style === "quiff") {
    return (
      <g>
        <path fill={fill} d="M48 108C46 80 60 68 68 64L58 36L76 60L86 24L102 58L116 18L128 56L144 32L146 66C156 74 160 90 154 108C138 88 118 78 100 78C78 78 60 90 48 108Z" />
        {sheen(84, 42, 14, 7)}
      </g>
    );
  }
  if (style === "part") {
    return (
      <g>
        <path fill={fill} d="M46 106C44 72 62 40 100 36C140 40 158 72 154 106C140 86 120 74 100 72C78 74 60 86 46 106Z" />
        <path fill={fill} d="M82 60C74 72 80 86 96 82C86 76 82 68 94 62C88 52 80 52 82 60Z" />
        <path d="M112 40L122 64" fill="none" stroke={light} strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
        {sheen(78, 50, 16, 8)}
      </g>
    );
  }
  if (style === "bangs") {
    return (
      <g fill={fill}>
        <path d="M36 100C30 62 52 34 96 32C140 30 168 58 164 96C150 72 122 60 92 66C68 72 48 68 36 100Z" />
        <path d="M42 74C64 98 112 96 146 72C124 62 86 60 42 74Z" />
        {sheen(78, 50, 22, 10)}
      </g>
    );
  }
  if (style === "long") {
    return (
      <g fill={fill}>
        <path d="M34 104C28 64 52 34 90 32C128 28 166 52 162 98C148 70 122 58 94 64C70 70 48 66 34 104Z" />
        <path d="M78 36C70 56 66 74 78 86" fill="none" stroke={light} strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
        {sheen(86, 48, 22, 10)}
      </g>
    );
  }
  if (style === "bob") {
    return (
      <g fill={fill}>
        <path d="M34 104C26 64 50 34 100 32C150 34 174 64 166 104C152 78 128 64 100 62C72 64 48 78 34 104Z" />
        <path d="M46 80C68 100 132 100 154 80C136 70 114 64 100 66C86 64 64 70 46 80Z" />
        {sheen(78, 50, 24, 11)}
      </g>
    );
  }
  if (style === "pixie") {
    return (
      <g fill={fill}>
        <path d="M48 106C44 70 64 44 100 42C136 44 158 70 152 104C136 80 112 68 86 74C68 64 54 80 48 106Z" />
        <path d="M108 48C140 40 172 68 158 106C138 74 118 54 108 48Z" />
        {sheen(86, 54, 14, 7)}
      </g>
    );
  }
  if (style === "bun") {
    return (
      <g>
        <path fill={fill} d="M48 110C44 72 64 50 100 48C136 50 156 72 152 110C136 86 118 74 100 74C82 74 64 86 48 110Z" />
        <ellipse cx="100" cy="36" rx="28" ry="18" fill={fill} />
        {sheen(86, 30, 12, 7)}
        <path d="M80 36C96 26 118 26 128 40" fill="none" stroke={dark} strokeWidth="1.6" opacity="0.4" strokeLinecap="round" />
        <path d="M84 46C100 36 120 38 126 50" fill="none" stroke={dark} strokeWidth="1.3" opacity="0.35" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "braid") {
    const strand = (d: string) => (
      <g>
        <path d={d} fill="none" stroke={hair} strokeWidth="9" strokeLinecap="round" />
        <path d={d} fill="none" stroke={dark} strokeWidth="1.4" strokeDasharray="3 7" strokeLinecap="round" opacity="0.55" />
      </g>
    );
    return (
      <g>
        <path fill={fill} d="M46 104C42 66 64 38 100 36C136 38 158 66 154 104C138 78 118 66 100 66C82 66 60 78 46 104Z" />
        {strand("M74 52C58 78 48 108 52 156")}
        {strand("M126 52C142 78 152 108 148 156")}
        <path d="M100 38V66" stroke={light} strokeWidth="2" opacity="0.7" />
        {sheen(82, 48, 16, 8)}
      </g>
    );
  }
  return (
    <g>
      <path fill={fill} d="M44 106C40 70 58 36 100 32C142 36 160 70 156 106C142 84 122 72 100 70C78 72 58 84 44 106Z" />
      {sheen(78, 50, 26, 12)}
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
