import { memo, useId } from "react";
import { coerceHair, type Build, type Eyes, type Gender, type HairStyle } from "@/game/life";

export const SKINS = ["#f3d0b8", "#e4b08f", "#d09268", "#c48962", "#a86b45"];
export const HAIR_COLORS = ["#1c1410", "#4a2c1a", "#8a3e24", "#c4924a", "#6b5344", "#c8c2b8", "#a33b2b"];
export const SHIRTS = ["#1f6b45", "#2a4f86", "#6b4a32", "#8c3b32", "#2c2c2c", "#efeae2"];
export const EYE: Record<Eyes, string> = { brown: "#5c3317", green: "#3d6b45", blue: "#3d6494", grey: "#6d757c" };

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
  noseTop: number;
  noseTip: number;
  noseW: number;
  mouthY: number;
  lip: number;
  neck: number;
  shoulder: number;
};

function buildHead(gender: Gender, age: number, jawGene: number, noseGene: number, lipGene: number): Head {
  const stage = stageOf(age);
  const woman = gender === "woman";
  const jaw = Math.max(0, Math.min(4, jawGene));
  const j = (jaw - 2) * (woman ? 1.15 : 2);
  // Short forehead, wide cheeks. A tall thin oval reads as an egg even with hair on it.
  let top = woman ? 84 : 80;
  let chin = woman ? 158 : 166;
  let half = woman ? 46 : 49;
  let eyeY = woman ? 116 : 114;
  let gap = woman ? 15 : 16;
  let rx = woman ? 6.4 : 5.5;
  let ry = woman ? 3.5 : 2.75;
  let neck = woman ? 14 : 17;
  let shoulder = woman ? 56 : 66;
  if (stage === "baby") {
    top = 92; chin = 164; half = 52; eyeY = 126; gap = 18; rx = 7.4; ry = 5.8; neck = 18; shoulder = 48;
  } else if (stage === "toddler") {
    top = 88; chin = 162; half = 48; eyeY = 122; gap = 17; rx = 6.8; ry = 4.8; neck = 16; shoulder = 50;
  } else if (stage === "child") {
    top = woman ? 86 : 82; chin = woman ? 160 : 164; half = woman ? 46 : 48; eyeY = 118; gap = 16; rx = 6.2; ry = woman ? 4 : 3.3; neck = 15; shoulder = woman ? 52 : 58;
  } else if (stage === "teen") {
    top = woman ? 84 : 78; chin = woman ? 158 : 168; half = woman ? 45 : 48; eyeY = woman ? 116 : 114; gap = 15.5; rx = woman ? 6.2 : 5.3; ry = woman ? 3.5 : 2.8; neck = woman ? 13 : 16; shoulder = woman ? 54 : 62;
  } else if (stage === "elder") {
    top = woman ? 86 : 80; chin = woman ? 166 : 174; half = woman ? 47 : 50; eyeY = woman ? 120 : 118; gap = 15; rx = woman ? 5.8 : 5.1; ry = woman ? 2.7 : 2.25; neck = woman ? 14 : 18; shoulder = woman ? 58 : 68;
  }
  half += woman ? j * 0.15 : j * 0.28;
  const chinHalf = (woman ? 16 : 20) + j;
  const L = 100 - half;
  const R = 100 + half;
  const cheek = woman ? 6 : 2;
  const d = `M100 ${top}
    C${100 - half * 0.72} ${top + 2} ${L - 2} ${top + 22} ${L} ${eyeY - 6}
    C${L - 1} ${eyeY + 16} ${L + cheek} ${eyeY + 34} ${100 - chinHalf} ${chin - 14}
    Q100 ${chin} ${100 + chinHalf} ${chin - 14}
    C${R - cheek} ${eyeY + 34} ${R + 1} ${eyeY + 16} ${R} ${eyeY - 6}
    C${R + 2} ${top + 22} ${100 + half * 0.72} ${top + 2} 100 ${top}Z`;
  const noseW = 3.2 + Math.max(0, Math.min(4, noseGene)) * 0.95 + (woman ? 0 : 1.1) - (stage === "baby" || stage === "toddler" ? 1.4 : 0);
  const noseTop = eyeY + (stage === "baby" ? 8 : 6);
  const noseTip = eyeY + (chin - eyeY) * (stage === "baby" ? 0.42 : woman ? 0.46 : 0.48);
  const mouthY = noseTip + (chin - noseTip) * (stage === "baby" ? 0.42 : 0.46);
  const lip = (woman ? 1.25 : 0.8) * (0.78 + Math.max(0, Math.min(4, lipGene)) * 0.1) * (stage === "baby" ? 0.72 : stage === "elder" ? 0.84 : 1);
  if (stage === "elder") ry *= 0.9;
  return { d, stage, woman, age, top, chin, L, R, eyeY, gap, rx, ry, noseTop, noseTip, noseW, mouthY, lip, neck, shoulder };
}

function coversEars(style: HairStyle) {
  return style === "long" || style === "waves" || style === "bob" || style === "bangs" || style === "shoulder" || style === "braid" || style === "pony";
}

export const Face = memo(function Face(props: FaceProps) {
  const age = props.age ?? 28;
  const h = buildHead(props.gender, age, props.jaw ?? (props.gender === "man" ? 3 : 1), props.nose ?? 2, props.lips ?? (props.gender === "woman" ? 3 : 1));
  const style = coerceHair(props.gender, props.hairStyle, age);
  const skin = SKINS[Math.abs(props.skin) % SKINS.length] ?? SKINS[1];
  const rawHair = HAIR_COLORS[Math.abs(props.hairColor) % HAIR_COLORS.length] ?? HAIR_COLORS[0];
  const grey = age < 48 ? 0 : Math.min(0.9, (age - 48) / 26);
  const hair = grey ? mix(rawHair, "#d5d0c8", grey) : rawHair;
  const dark = shade(hair, -0.28);
  const light = shade(hair, 0.22);
  const shadow = shade(skin, -0.2);
  const gid = useId().replace(/:/g, "");
  const shirt = SHIRTS[Math.abs(props.shirt ?? 0) % SHIRTS.length] ?? SHIRTS[0];
  const solid = props.build === "solid" ? 8 : props.build === "slight" ? -6 : 0;
  const shoulder = h.shoulder + solid - (h.stage === "baby" ? 18 : h.stage === "toddler" ? 10 : h.stage === "child" ? 4 : 0);
  const showBeard = !!props.beard && props.gender === "man" && age >= 16;
  const showGlasses = !!props.glasses && age >= 7;
  const browThick = 0.85 + (props.brows ?? (h.woman ? 1 : 3)) * 0.22;
  const happy = props.happiness ?? 55;

  return (
    <svg width={props.size ?? 96} height={props.size ?? 96} viewBox="0 0 200 236" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <radialGradient id={`${gid}s`} cx="50%" cy="36%" r="68%">
          <stop offset="0" stopColor={shade(skin, 0.16)} />
          <stop offset="0.55" stopColor={skin} />
          <stop offset="1" stopColor={shade(skin, -0.16)} />
        </radialGradient>
        <linearGradient id={`${gid}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.35" stopColor={hair} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <clipPath id={`${gid}c`}><path d={h.d} /></clipPath>
      </defs>
      <HairBack h={h} style={style} fill={`url(#${gid}h)`} hair={hair} dark={dark} />
      <path d={`M${100 - shoulder} 236L${100 - shoulder + 18} ${h.chin + 26}Q100 ${h.chin + 14} ${100 + shoulder - 18} ${h.chin + 26}L${100 + shoulder} 236Z`} fill={shirt} />
      <path d={`M${100 - h.neck} ${h.chin - 6}L${100 - h.neck - 1} ${h.chin + 16}Q100 ${h.chin + 24} ${100 + h.neck + 1} ${h.chin + 16}L${100 + h.neck} ${h.chin - 6}Z`} fill={shade(skin, -0.06)} />
      {!coversEars(style) && h.stage !== "baby" ? <Ears h={h} skin={skin} shadow={shadow} /> : null}
      <path d={h.d} fill={`url(#${gid}s)`} />
      <g clipPath={`url(#${gid}c)`}>
        <ellipse cx={h.L + 10} cy={h.eyeY + 8} rx="8" ry="14" fill={shadow} opacity="0.16" />
        <ellipse cx={h.R - 10} cy={h.eyeY + 8} rx="8" ry="14" fill={shadow} opacity="0.16" />
        {h.woman || age < 14 ? <ellipse cx={100 - 16} cy={h.eyeY + 10} rx="9" ry="5" fill="#e08b7c" opacity={h.stage === "baby" ? 0.28 : 0.16} /> : null}
        {h.woman || age < 14 ? <ellipse cx={100 + 16} cy={h.eyeY + 10} rx="9" ry="5" fill="#e08b7c" opacity={h.stage === "baby" ? 0.28 : 0.16} /> : null}
        {age >= 42 ? (
          <g fill="none" stroke={shadow} strokeWidth="0.7" opacity={age > 64 ? 0.55 : 0.28} strokeLinecap="round">
            <path d={`M${100 - 10} ${h.noseTip + 4}Q${100 - 16} ${h.mouthY + 2} ${100 - 12} ${h.chin - 22}`} />
            <path d={`M${100 + 10} ${h.noseTip + 4}Q${100 + 16} ${h.mouthY + 2} ${100 + 12} ${h.chin - 22}`} />
          </g>
        ) : null}
        {h.stage === "elder" ? (
          <g fill="none" stroke={shadow} strokeWidth="0.75" opacity="0.5" strokeLinecap="round">
            <path d={`M78 ${h.top + 16}Q100 ${h.top + 12} 122 ${h.top + 16}`} />
            <path d={`M80 ${h.top + 21}Q100 ${h.top + 18} 120 ${h.top + 21}`} />
            <path d={`M${100 - h.gap - 4} ${h.eyeY + 5}q-6 2 -8 5`} />
            <path d={`M${100 + h.gap + 4} ${h.eyeY + 5}q6 2 8 5`} />
          </g>
        ) : null}
      </g>
      {props.freckles && age > 1 ? <Freckles y={h.eyeY + 8} /> : null}
      <Brows h={h} color={dark} thick={browThick * (h.woman ? 1.05 : 1.55)} hide={h.stage === "baby"} />
      <Eyes h={h} color={EYE[props.eyes] ?? EYE.brown} happy={happy} />
      {showGlasses ? <Glasses h={h} /> : null}
      <Nose h={h} skin={skin} shadow={shadow} />
      <Mouth h={h} happy={happy} />
      {showBeard ? <Beard h={h} hair={grey > 0.4 ? mix(hair, "#e4e0da", 0.45) : hair} /> : null}
      {!h.woman && age >= 16 && !showBeard && (props.brows ?? 2) > 2 ? <Stubble h={h} hair={hair} /> : null}
      <HairFront h={h} style={style} hair={hair} dark={dark} light={light} />
    </svg>
  );
});

function Ears({ h, skin, shadow }: { h: Head; skin: string; shadow: string }) {
  const y = h.eyeY + 8;
  const rh = h.stage === "toddler" ? 8 : 11;
  return (
    <g>
      <ellipse cx={h.L - 1} cy={y} rx="4.2" ry={rh} fill={shade(skin, -0.04)} />
      <ellipse cx={h.R + 1} cy={y} rx="4.2" ry={rh} fill={shade(skin, -0.04)} />
      <path d={`M${h.L - 1} ${y - 3}q2.2 4 0 8`} fill="none" stroke={shadow} strokeWidth="0.7" opacity="0.7" />
      <path d={`M${h.R + 1} ${y - 3}q-2.2 4 0 8`} fill="none" stroke={shadow} strokeWidth="0.7" opacity="0.7" />
    </g>
  );
}

function hairlineOf(h: Head, style: HairStyle) {
  if (h.stage === "baby") return h.eyeY - 14;
  if (style === "bangs") return h.eyeY - 10;
  if (style === "recede") return h.eyeY - 4;
  if (style === "pixie" || style === "bob") return h.eyeY - 14;
  if (style === "buzz") return h.eyeY - 16;
  return h.woman ? h.eyeY - 18 : h.eyeY - 20;
}

function scalp(h: Head, line: number, vol: number) {
  const crown = h.top - vol;
  const L = h.L - 4;
  const R = h.R + 4;
  return `M${L} ${line}
    C${L - 6} ${h.top + 10} ${L + 8} ${crown + 2} 100 ${crown}
    C${R - 8} ${crown + 2} ${R + 6} ${h.top + 10} ${R} ${line}
    C${R - 6} ${line + 2} 100 ${line + 3} ${L} ${line}Z`;
}

function locks(h: Head, y0: number, y1: number, hair: string, dark: string, wave: number) {
  const w = 18;
  return (
    <g>
      <path fill={hair} d={`M${h.L + 16} ${y0 - 2}C${h.L - 1} ${y0 + 12} ${h.L - w - wave} ${(y0 + y1) / 2} ${h.L - 8 - wave} ${y1}L${h.L + 18} ${y1 - 4}C${h.L + 10} ${(y0 + y1) / 2} ${h.L + 12} ${y0 + 10} ${h.L + 16} ${y0}Z`} />
      <path fill={dark} opacity="0.25" d={`M${h.L + 12} ${y0 + 6}C${h.L + 2} ${y0 + 28} ${h.L - 2} ${y1 - 18} ${h.L + 4} ${y1 - 8}L${h.L + 12} ${y1 - 12}C${h.L + 6} ${y1 - 24} ${h.L + 8} ${y0 + 22} ${h.L + 14} ${y0 + 8}Z`} />
      <path fill={hair} d={`M${h.R - 16} ${y0 - 2}C${h.R + 1} ${y0 + 12} ${h.R + w + wave} ${(y0 + y1) / 2} ${h.R + 8 + wave} ${y1}L${h.R - 18} ${y1 - 4}C${h.R - 10} ${(y0 + y1) / 2} ${h.R - 12} ${y0 + 10} ${h.R - 16} ${y0}Z`} />
    </g>
  );
}

function HairBack({ h, style, fill, hair, dark }: { h: Head; style: HairStyle; fill: string; hair: string; dark: string }) {
  if (h.stage === "baby" || style === "bald" || style === "recede") return null;
  const hanging = style === "long" || style === "waves" || style === "shoulder" || style === "bob" || style === "bangs";
  if (!hanging && style !== "braid" && style !== "pony") return null;
  const y1 = style === "bob" ? h.chin + 4 : style === "bangs" || style === "shoulder" ? h.chin + 36 : 228;
  const wave = style === "waves" ? 8 : 0;
  return (
    <g>
      <path fill={fill} d={scalp(h, h.eyeY - 6, 10)} />
      {style === "braid" || style === "pony" ? null : locks(h, h.eyeY - 4, y1, hair, dark, wave)}
    </g>
  );
}

function HairFront({ h, style, hair, dark, light }: { h: Head; style: HairStyle; hair: string; dark: string; light: string }) {
  if (h.stage === "baby") {
    return (
      <g fill={hair}>
        <path d={`M78 ${h.top + 6}q8 -16 16 2q6 -14 14 0q8 -16 16 1q6 -12 12 2`} fill="none" stroke={hair} strokeWidth="3.2" strokeLinecap="round" />
        <path d={scalp(h, h.eyeY - 10, 6)} />
      </g>
    );
  }
  if (style === "bald") return null;
  const line = hairlineOf(h, style);
  const vol = style === "bun" || style === "updo" ? 8 : style === "buzz" ? 3 : style === "pixie" ? 8 : 11;
  if (style === "recede") {
    return (
      <g fill={hair}>
        <path d={`M${h.L - 2} ${h.eyeY + 6}C${h.L - 6} ${h.top + 28} ${h.L + 14} ${h.top + 18} ${h.L + 18} ${h.eyeY - 8}L${h.L + 6} ${h.eyeY + 2}Z`} />
        <path d={`M${h.R + 2} ${h.eyeY + 6}C${h.R + 6} ${h.top + 28} ${h.R - 14} ${h.top + 18} ${h.R - 18} ${h.eyeY - 8}L${h.R - 6} ${h.eyeY + 2}Z`} />
        <path d={`M${h.L + 16} ${h.top + 10}Q100 ${h.top + 18} ${h.R - 16} ${h.top + 10}L${h.R - 20} ${h.top + 22}Q100 ${h.top + 28} ${h.L + 20} ${h.top + 22}Z`} />
      </g>
    );
  }
  const hanging = style === "long" || style === "waves" || style === "shoulder" || style === "bob" || style === "bangs";
  const y1 = style === "bob" ? h.chin + 2 : style === "shoulder" || style === "bangs" ? h.chin + 34 : 226;
  const wave = style === "waves" ? 10 : style === "long" ? 3 : 0;
  return (
    <g>
      {hanging ? locks(h, line - 2, y1, hair, dark, wave) : null}
      <path fill={hair} d={scalp(h, line, vol)} />
      {style === "bangs" ? (
        <path fill={hair} d={`M${h.L + 4} ${line}L${h.L + 10} ${h.eyeY - 6}L${h.L + 20} ${h.eyeY - 8}L100 ${h.eyeY - 5}L${h.R - 20} ${h.eyeY - 8}L${h.R - 10} ${h.eyeY - 6}L${h.R - 4} ${line}Z`} />
      ) : null}
      {style === "pixie" ? (
        <path fill={hair} d={`M${h.L + 4} ${line}Q${h.L - 2} ${h.eyeY + 8} ${h.L + 8} ${h.eyeY + 2}Q${h.L + 16} ${line - 2} ${h.L + 10} ${h.top + 8}Z`} />
      ) : null}
      {style === "side" ? <path d={`M${h.L + 18} ${h.top + 4}Q100 ${line - 2} ${h.R - 8} ${h.top + 2}`} fill="none" stroke={light} strokeWidth="1.4" opacity="0.7" /> : null}
      {style === "pony" ? (
        <g>
          <path fill={hair} d={`M108 ${h.top + 2}C118 ${h.top - 6} 132 ${h.chin} 126 ${h.chin + 46}L114 ${h.chin + 44}C118 ${h.chin} 112 ${h.top + 2} 104 ${h.top + 4}Z`} />
          <path d={`M104 ${h.top + 2}h16`} stroke={dark} strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : null}
      {style === "braid" ? (
        <g>
          <path fill={hair} d={`M${h.R - 2} ${h.top + 10}C${h.R + 18} ${h.eyeY + 6} ${h.R + 16} ${h.chin + 8} ${h.R + 6} ${h.chin + 30}C${h.R + 14} ${h.chin + 60} ${h.R + 2} 214 ${h.R - 2} 228L${h.R - 14} 226C${h.R - 6} 206 ${h.R - 2} ${h.chin + 24} ${h.R - 10} ${h.top + 14}Z`} />
          <g fill="none" stroke={dark} strokeWidth="1.2" opacity="0.65" strokeLinecap="round">
            {Array.from({ length: 7 }, (_, i) => {
              const y = h.eyeY + 8 + i * 14;
              const x = h.R + 2;
              return <path key={i} d={i % 2 ? `M${x - 6} ${y}L${x + 6} ${y + 9}` : `M${x + 6} ${y}L${x - 6} ${y + 9}`} />;
            })}
          </g>
        </g>
      ) : null}
      {style === "bun" || style === "updo" ? (
        <g>
          <ellipse cx="100" cy={h.top - (style === "updo" ? 2 : 10)} rx={style === "updo" ? 18 : 15} ry="11" fill={hair} />
          <ellipse cx="100" cy={h.top - (style === "updo" ? 2 : 10)} rx={style === "updo" ? 18 : 15} ry="11" fill="none" stroke={dark} strokeWidth="1" opacity="0.35" />
          <path d={`M86 ${h.top - 6}q14 -8 28 0`} fill="none" stroke={light} strokeWidth="1.1" opacity="0.55" />
        </g>
      ) : null}
      {style === "curls" ? (
        <g fill="none" stroke={dark} strokeWidth="1.3" opacity="0.4" strokeLinecap="round">
          {Array.from({ length: 6 }, (_, i) => {
            const x = h.L + 8 + i * ((h.R - h.L - 8) / 5);
            return <path key={i} d={`M${x} ${h.top + 8}q6 -8 4 2q6 -7 2 3`} />;
          })}
        </g>
      ) : null}
      {style === "fade" || style === "undercut" ? (
        <path fill={hair} d={`M${h.L + 8} ${line + 2}C${h.L + 4} ${h.top + 4} 78 ${h.top - 8} ${108 + (style === "undercut" ? 10 : 4)} ${h.top - 4}L${h.R - 16} ${line}Q100 ${line + 4} ${h.L + 8} ${line + 2}Z`} />
      ) : null}
    </g>
  );
}

function Brows({ h, color, thick, hide }: { h: Head; color: string; thick: number; hide: boolean }) {
  if (hide) return null;
  const y = h.eyeY - (h.woman ? 8 : 7.2);
  const arch = h.woman ? 3.4 : 1.1;
  const w = h.woman ? 1.15 * thick : 1.7 * thick;
  const g = h.gap;
  return (
    <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round">
      <path d={`M${100 - g - h.rx - 1} ${y + 1}Q${100 - g} ${y - arch} ${100 - g + h.rx + 1} ${y + 0.3}`} />
      <path d={`M${100 + g - h.rx - 1} ${y + 0.3}Q${100 + g} ${y - arch} ${100 + g + h.rx + 1} ${y + 1}`} />
    </g>
  );
}

function Eyes({ h, color, happy }: { h: Head; color: string; happy: number }) {
  const lid = happy < 38 || h.stage === "elder" ? 1.5 : 0;
  const one = (cx: number, side: number) => (
    <g>
      <path d={`M${cx - h.rx} ${h.eyeY}Q${cx} ${h.eyeY - h.ry} ${cx + h.rx} ${h.eyeY}Q${cx} ${h.eyeY + h.ry * 0.85} ${cx - h.rx} ${h.eyeY}Z`} fill="#f7f4ef" />
      <path d={`M${cx - h.rx} ${h.eyeY}Q${cx} ${h.eyeY - h.ry} ${cx + h.rx} ${h.eyeY}`} fill="none" stroke="#2c211c" strokeWidth={h.woman ? 1.15 : 1.35} />
      {lid ? <path d={`M${cx - h.rx + 0.4} ${h.eyeY - 0.2}Q${cx} ${h.eyeY - h.ry + lid * 1.6} ${cx + h.rx - 0.4} ${h.eyeY - 0.2}`} fill={shade("#e4b08f", -0.02)} /> : null}
      <circle cx={cx + 0.2} cy={h.eyeY + 0.4} r={h.stage === "baby" ? 2.7 : 2.15} fill={color} />
      <circle cx={cx + 0.2} cy={h.eyeY + 0.4} r={h.stage === "baby" ? 1.35 : 1.05} fill="#1a120e" />
      <circle cx={cx - 0.6} cy={h.eyeY - 0.35} r="0.45" fill="#fff" />
      {h.woman && h.stage !== "baby" ? (
        <g fill="none" stroke="#241c18" strokeWidth="0.7" strokeLinecap="round">
          <path d={`M${cx - h.rx * 0.2} ${h.eyeY - h.ry}l${side * 0.2} -2.4`} />
          <path d={`M${cx + h.rx * 0.35} ${h.eyeY - h.ry + 0.2}l${side * 0.5} -2.6`} />
          <path d={`M${cx + h.rx * 0.85} ${h.eyeY - h.ry * 0.45}l${side * 0.7} -1.6`} />
        </g>
      ) : null}
    </g>
  );
  return <g>{one(100 - h.gap, -1)}{one(100 + h.gap, 1)}</g>;
}

function Nose({ h, skin, shadow }: { h: Head; skin: string; shadow: string }) {
  const w = h.noseW;
  const tip = h.noseTip;
  return (
    <g>
      <path d={`M100 ${h.noseTop}C${100 - w * 0.35} ${tip - 8} ${100 - w} ${tip - 2} ${100 - w * 0.85} ${tip + 1}Q100 ${tip + w * 0.55} ${100 + w * 0.85} ${tip + 1}C${100 + w} ${tip - 2} ${100 + w * 0.35} ${tip - 8} 100 ${h.noseTop}Z`} fill={shade(skin, -0.08)} opacity="0.9" />
      <path d={`M100 ${h.noseTop + 1}L100 ${tip - 2}`} fill="none" stroke={shade(skin, 0.2)} strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
      <path d={`M${100 - w * 0.95} ${tip}q${w * 0.35} 1.6 ${w * 0.15} 0.2`} fill="none" stroke={shadow} strokeWidth="0.9" strokeLinecap="round" />
      <path d={`M${100 + w * 0.95} ${tip}q${-w * 0.35} 1.6 ${-w * 0.15} 0.2`} fill="none" stroke={shadow} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  );
}

function Mouth({ h, happy }: { h: Head; happy: number }) {
  const y = h.mouthY;
  const full = h.lip;
  const hw = (h.woman ? 7.4 : 6.6) * full;
  const smile = happy > 68 ? 1.6 : happy < 36 ? -1.2 : 0.35;
  const lip = h.woman ? "#b55258" : "#9a5c58";
  return (
    <g>
      <path d={`M${100 - hw} ${y}Q${100 - hw * 0.45} ${y - 2.2 * full} 100 ${y - 0.4}Q${100 + hw * 0.45} ${y - 2.2 * full} ${100 + hw} ${y}Q${100 + hw * 0.5} ${y + 1.1} 100 ${y + 0.7}Q${100 - hw * 0.5} ${y + 1.1} ${100 - hw} ${y}Z`} fill={shade(lip, -0.12)} />
      <path d={`M${100 - hw + 0.4} ${y + 0.5}Q100 ${y + (2.6 * full + smile)} ${100 + hw - 0.4} ${y + 0.5}Q100 ${y + 0.9} ${100 - hw + 0.4} ${y + 0.5}Z`} fill={lip} />
      {h.woman ? <path d={`M${100 - hw * 0.45} ${y + 1.3}Q100 ${y + 2.2} ${100 + hw * 0.45} ${y + 1.3}`} fill="none" stroke="#fff" strokeWidth="0.6" opacity="0.35" /> : null}
    </g>
  );
}

function Freckles({ y }: { y: number }) {
  const pts = [[-14, 0], [-10, 3], [-6, 1], [6, 2], [11, 0], [15, 3], [-2, 4], [3, -1]];
  return (
    <g fill="#a86a48" opacity="0.55">
      {pts.map(([x, dy], i) => <circle key={i} cx={100 + x} cy={y + dy} r={i % 3 === 0 ? 0.9 : 0.65} />)}
    </g>
  );
}

function Glasses({ h }: { h: Head }) {
  const w = h.rx * 2 + 6;
  const y = h.eyeY - h.ry - 1.5;
  return (
    <g fill="none" stroke="#2a3330" strokeWidth="1.5">
      <rect x={100 - h.gap - w / 2} y={y} width={w} height={h.ry * 2 + 5} rx="2.5" />
      <rect x={100 + h.gap - w / 2} y={y} width={w} height={h.ry * 2 + 5} rx="2.5" />
      <path d={`M${100 - h.gap + w / 2} ${h.eyeY}H${100 + h.gap - w / 2}`} />
    </g>
  );
}

function Beard({ h, hair }: { h: Head; hair: string }) {
  return (
    <g fill={hair} opacity="0.92">
      <path d={`M${h.L + 6} ${h.eyeY + 10}Q${h.L + 2} ${h.mouthY} ${h.L + 12} ${h.chin - 6}Q100 ${h.chin + 6} ${h.R - 12} ${h.chin - 6}Q${h.R - 2} ${h.mouthY} ${h.R - 6} ${h.eyeY + 10}L${h.R - 14} ${h.mouthY + 2}Q100 ${h.mouthY + 8} ${h.L + 14} ${h.mouthY + 2}Z`} />
      <path d={`M${100 - 11} ${h.mouthY - 3}Q100 ${h.mouthY + 1.2} ${100 + 11} ${h.mouthY - 3}Q100 ${h.mouthY - 1} ${100 - 11} ${h.mouthY - 3}Z`} />
    </g>
  );
}

function Stubble({ h, hair }: { h: Head; hair: string }) {
  return <path d={`M${h.L + 10} ${h.mouthY - 2}Q100 ${h.chin - 2} ${h.R - 10} ${h.mouthY - 2}Q100 ${h.chin + 1} ${h.L + 10} ${h.mouthY - 2}Z`} fill={hair} opacity="0.18" />;
}
