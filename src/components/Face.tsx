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

function HairBack({ style, fill, hair, dark }: { style: HairStyle; fill: string; hair: string; dark: string }) {
  if (style === "long") {
    return <path fill={fill} d="M22 96C6 52 28 2 100 4C172 2 194 52 178 96C198 150 168 220 128 220L72 220C32 220 2 150 22 96Z" />;
  }
  if (style === "waves") {
    return (
      <g>
        <path fill={fill} d="M14 108C2 64 16 22 42 18C58 4 74 16 92 10C104 2 122 8 136 6C158 0 188 24 192 64C200 108 178 148 166 172C156 198 138 216 118 208L82 208C62 216 42 196 32 170C16 142 2 116 14 108Z" />
        <path d="M36 40q12 -14 18 2q14 -16 22 0q12 -12 20 2" fill="none" stroke={dark} strokeWidth="1.6" opacity="0.3" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "shoulder") {
    return <path fill={fill} d="M30 96C14 54 34 8 100 10C166 8 186 54 170 96C184 140 160 196 132 198L68 198C40 196 16 140 30 96Z" />;
  }
  if (style === "bob") {
    return <path fill={fill} d="M34 100C20 58 40 16 100 16C160 16 180 58 166 100C176 128 162 156 140 160Q100 168 60 160C38 156 24 128 34 100Z" />;
  }
  if (style === "bangs") {
    return <path fill={fill} d="M32 100C18 60 38 18 100 16C162 18 182 60 168 100C178 136 158 168 136 170Q100 176 64 170C42 168 22 136 32 100Z" />;
  }
  if (style === "pony") {
    return <path fill={fill} d="M118 36C148 28 168 78 158 140C166 170 150 198 138 200L124 194C136 168 140 120 126 78C122 56 116 42 118 36Z" />;
  }
  if (style === "braid") {
    const bumps = Array.from({ length: 8 }, (_, i) => {
      const y = 78 + i * 15;
      const x = i % 2 ? 158 : 172;
      return <ellipse key={i} cx={x} cy={y} rx="11" ry="8" fill={i % 2 ? hair : fill} />;
    });
    return <g>{bumps}<ellipse cx="164" cy="196" rx="8" ry="10" fill={hair} /></g>;
  }
  if (style === "layers") {
    return (
      <g>
        <path fill={fill} d="M26 100C12 52 34 6 100 8C166 6 188 52 174 100C190 150 164 214 124 216L76 216C36 214 10 150 26 100Z" />
        <path fill={hair} d="M48 150C40 176 62 206 86 198C70 186 62 168 48 150Z" />
        <path fill={hair} d="M152 150C160 176 138 206 114 198C130 186 138 168 152 150Z" />
      </g>
    );
  }
  if (style === "curtain" || style === "halfup") {
    return <path fill={fill} d="M24 100C8 50 30 4 100 6C170 4 192 50 176 100C196 156 166 222 126 222L74 222C34 222 4 156 24 100Z" />;
  }
  if (style === "lob") {
    return <path fill={fill} d="M32 98C18 56 38 12 100 14C162 12 182 56 168 98C180 138 158 178 134 180L66 180C42 178 20 138 32 98Z" />;
  }
  if (style === "crown") {
    return <path fill={fill} d="M36 96C22 58 42 18 100 18C158 18 178 58 164 96C174 130 158 164 136 166L64 166C42 164 26 130 36 96Z" />;
  }
  return null;
}

function capPath(line: number, side: number, vol: number, spread = 46) {
  const L = spread;
  const R = 200 - spread;
  return `M${L} ${side}
    C${L - 12} 70 ${L - 4} ${32 + vol} 70 ${20 + vol}
    C84 ${10 + vol} 92 ${8 + vol} 100 ${12 + vol}
    C108 ${8 + vol} 116 ${10 + vol} 130 ${20 + vol}
    C${R + 4} ${32 + vol} ${R + 12} 70 ${R} ${side}
    C${R - 12} ${line + 6} 124 ${line + 1} 100 ${line}
    C76 ${line + 1} ${L + 12} ${line + 6} ${L} ${side}Z`;
}

function HairFront({ h, style, fill, hair, dark, light }: { h: Head; style: HairStyle; fill: string; hair: string; dark: string; light: string }) {
  if (style === "bald") return <ellipse cx="100" cy={h.top + 8} rx="30" ry="10" fill="#fff" opacity="0.22" />;
  if (h.stage === "baby") {
    return (
      <g fill={hair}>
        <path d="M62 100C56 66 74 42 100 40C126 42 144 66 138 100C126 82 112 74 100 74C88 74 74 82 62 100Z" />
        <path d="M88 42q5 -10 8 1" fill="none" stroke={hair} strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "recede") {
    return (
      <g fill={fill}>
        <path d="M44 118C40 86 56 68 74 72C66 96 62 112 68 124C56 122 48 120 44 118Z" />
        <path d="M156 118C160 86 144 68 126 72C134 96 138 112 132 124C144 122 152 120 156 118Z" />
        <path d="M72 72C84 58 94 64 100 60C106 64 116 58 128 72C118 80 108 82 100 80C92 82 82 80 72 72Z" />
      </g>
    );
  }
  const spec: Record<string, [number, number, number, number]> = {
    long: [76, 118, 2, 36],
    waves: [80, 120, 0, 34],
    shoulder: [76, 116, 2, 38],
    bob: [74, 108, 4, 40],
    bangs: [88, 108, 2, 42],
    braid: [70, 108, 4, 42],
    bun: [70, 112, 6, 44],
    pony: [68, 110, 6, 44],
    pixie: [80, 100, 0, 46],
    updo: [72, 112, 2, 42],
    layers: [78, 118, 0, 34],
    curtain: [82, 120, 0, 36],
    halfup: [74, 116, 4, 40],
    lob: [74, 110, 2, 40],
    crown: [78, 108, 2, 44],
    crop: [76, 104, 6, 46],
    short: [74, 102, 8, 46],
    buzz: [80, 96, 14, 50],
    fade: [76, 90, 2, 48],
    side: [74, 104, 4, 44],
    crew: [76, 94, 10, 48],
    curls: [78, 108, 0, 42],
    undercut: [68, 86, 0, 50],
    quiff: [70, 100, 0, 46],
    slick: [78, 92, 8, 48],
    textured: [74, 102, 2, 44],
    caesar: [86, 98, 6, 48],
    part: [74, 106, 2, 42],
  };
  const [line, side, vol, spread] = spec[style] ?? [76, 104, 4, 46];
  return (
    <g>
      <path d={capPath(line, side, vol, spread)} fill={fill} />
      {style === "bangs" ? <path fill={fill} d="M52 74C62 92 80 94 100 96C120 94 138 92 148 74C136 66 118 62 100 64C82 62 64 66 52 74Z" /> : null}
      {style === "waves" ? <path fill={fill} d="M40 78C58 96 80 86 100 78C122 68 144 80 162 66C146 54 120 50 100 58C76 50 54 60 40 78Z" /> : null}
      {style === "pixie" ? <path fill={fill} d="M44 84C38 66 54 52 74 58C62 74 56 88 66 94C52 94 44 90 44 84Z" /> : null}
      {style === "bun" ? (
        <g>
          <ellipse cx="100" cy="16" rx="22" ry="14" fill={fill} />
          <ellipse cx="100" cy="12" rx="10" ry="5" fill={light} opacity="0.4" />
        </g>
      ) : null}
      {style === "updo" ? (
        <g>
          <ellipse cx="78" cy="22" rx="20" ry="14" fill={fill} />
          <ellipse cx="122" cy="20" rx="20" ry="14" fill={hair} />
          <ellipse cx="100" cy="12" rx="16" ry="12" fill={fill} />
          <ellipse cx="96" cy="8" rx="8" ry="4" fill={light} opacity="0.35" />
        </g>
      ) : null}
      {style === "pony" ? <path d="M124 58h18" stroke={dark} strokeWidth="3.2" strokeLinecap="round" /> : null}
      {style === "braid" ? <path d="M118 28C132 18 148 36 140 48C128 42 118 36 118 28Z" fill={fill} /> : null}
      {style === "curls" ? (
        <g fill={hair}>
          <circle cx="62" cy="48" r="12" />
          <circle cx="84" cy="30" r="13" />
          <circle cx="108" cy="26" r="13" />
          <circle cx="132" cy="32" r="12" />
          <circle cx="150" cy="50" r="11" />
        </g>
      ) : null}
      {style === "side" || style === "undercut" ? <path d="M64 46Q100 32 142 50" fill="none" stroke={light} strokeWidth="2.2" opacity="0.6" strokeLinecap="round" /> : null}
      {style === "fade" ? <path d="M52 78C70 60 130 60 148 78" fill="none" stroke={dark} strokeWidth="1.2" opacity="0.35" /> : null}
      {style === "layers" ? (
        <g fill="none" stroke={dark} strokeWidth="1.4" opacity="0.35" strokeLinecap="round">
          <path d="M58 90C70 108 86 112 100 108" />
          <path d="M142 90C130 108 114 112 100 108" />
        </g>
      ) : null}
      {style === "curtain" ? (
        <g fill={fill}>
          <path d="M58 52C70 78 88 88 98 92L100 70C86 58 72 48 58 52Z" />
          <path d="M142 52C130 78 112 88 102 92L100 70C114 58 128 48 142 52Z" />
        </g>
      ) : null}
      {style === "halfup" ? (
        <g>
          <ellipse cx="100" cy="28" rx="16" ry="10" fill={fill} />
          <path d="M92 30h16" stroke={dark} strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : null}
      {style === "lob" ? <path d="M48 108Q70 124 100 118Q130 124 152 108" fill="none" stroke={light} strokeWidth="2" opacity="0.45" /> : null}
      {style === "crown" ? <path d="M62 48C78 34 122 34 138 48C122 42 78 42 62 48Z" fill={hair} /> : null}
      {style === "quiff" ? <path fill={fill} d="M70 58C78 28 124 24 138 56C120 40 90 36 70 58Z" /> : null}
      {style === "slick" ? <path d="M64 62C88 42 130 40 150 58" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" opacity="0.7" /> : null}
      {style === "textured" ? (
        <g fill={hair}>
          <path d="M72 58l8 -16 6 14z" />
          <path d="M96 50l6 -18 8 16z" />
          <path d="M120 54l10 -14 4 16z" />
        </g>
      ) : null}
      {style === "caesar" ? <path fill={fill} d="M62 70C74 58 126 58 140 72C124 66 78 66 62 70Z" /> : null}
      {style === "part" ? (
        <g>
          <path d="M78 36C96 24 118 30 132 48" fill="none" stroke={light} strokeWidth="2.4" strokeLinecap="round" />
          <path fill={fill} d="M70 64C86 40 130 38 146 66C128 52 90 50 70 64Z" />
        </g>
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
