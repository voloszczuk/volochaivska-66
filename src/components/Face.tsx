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
  const j = (jaw - 2) * (woman ? 1.6 : 2.6);
  let top = 52;
  let chin = 168;
  let half = woman ? 36 : 43;
  let eyeY = 108;
  let gap = 16;
  let rx = woman ? 5.6 : 5.1;
  let ry = woman ? 3.15 : 2.65;
  let neck = woman ? 11 : 15;
  let shoulder = woman ? 50 : 62;
  if (stage === "baby") {
    top = 78; chin = 172; half = 46; eyeY = 122; gap = 20; rx = 7.4; ry = 6.2; neck = 14; shoulder = 40;
  } else if (stage === "toddler") {
    top = 68; chin = 168; half = 42; eyeY = 116; gap = 18; rx = 6.5; ry = 5; neck = 13; shoulder = 44;
  } else if (stage === "child") {
    top = 60; chin = 166; half = woman ? 38 : 40; eyeY = 110; gap = 17; rx = 5.8; ry = woman ? 4 : 3.6; neck = 12; shoulder = woman ? 46 : 52;
  } else if (stage === "teen") {
    top = woman ? 54 : 50; chin = woman ? 164 : 172; half = woman ? 36 : 42; eyeY = 106; gap = 16; rx = woman ? 5.5 : 5; ry = woman ? 3.3 : 2.8; neck = woman ? 11 : 14; shoulder = woman ? 48 : 58;
  } else if (stage === "elder") {
    top = woman ? 56 : 50; chin = woman ? 176 : 184; half = woman ? 38 : 45; eyeY = woman ? 112 : 110; gap = 16; rx = woman ? 5.3 : 4.8; ry = woman ? 2.5 : 2.15; neck = woman ? 12 : 16; shoulder = woman ? 54 : 64;
  } else if (age < 30) {
    top = woman ? 52 : 48; chin = woman ? 164 : 174; half = woman ? 36 : 42; shoulder = woman ? 48 : 58;
  }
  half += woman ? j * 0.2 : j * 0.35;
  const chinHalf = (woman ? 12 : 17) + j;
  const L = 100 - half;
  const R = 100 + half;
  const cheek = woman ? 5 : 1.5;
  const d = `M100 ${top}
    C${100 - half * 0.62} ${top - 1} ${L - 1} ${top + 26} ${L} ${eyeY - 2}
    C${L} ${eyeY + 18} ${L + cheek} ${eyeY + 36} ${100 - chinHalf} ${chin - 18}
    Q100 ${chin + 2} ${100 + chinHalf} ${chin - 18}
    C${R - cheek} ${eyeY + 36} ${R} ${eyeY + 18} ${R} ${eyeY - 2}
    C${R + 1} ${top + 26} ${100 + half * 0.62} ${top - 1} 100 ${top}Z`;
  const noseW = 3.4 + Math.max(0, Math.min(4, noseGene)) * 1.05 + (woman ? 0 : 1.2) - (stage === "baby" || stage === "toddler" ? 1.6 : 0);
  const noseTop = eyeY + (stage === "baby" ? 10 : 7);
  const noseTip = eyeY + (chin - eyeY) * (stage === "baby" ? 0.46 : woman ? 0.5 : 0.52);
  const mouthY = noseTip + (chin - noseTip) * (stage === "baby" ? 0.46 : 0.5);
  const lip = (woman ? 1.2 : 0.78) * (0.78 + Math.max(0, Math.min(4, lipGene)) * 0.1) * (stage === "baby" ? 0.7 : stage === "elder" ? 0.82 : 1);
  if (stage === "elder") ry *= 0.92;
  return { d, stage, woman, age, top, chin, L, R, eyeY, gap, rx, ry, noseTop, noseTip, noseW, mouthY, lip, neck, shoulder };
}

function coversEars(style: HairStyle) {
  return style === "long" || style === "waves" || style === "bob" || style === "bangs" || style === "shoulder" || style === "braid" || style === "pony";
}

function lock(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, bend: number) {
  const mx = (x0 + x1) / 2 + bend;
  const my = (y0 + y1) / 2;
  return `M${x0 - w0} ${y0}Q${mx - w0 * 0.3} ${my} ${x1 - w1} ${y1}L${x1 + w1} ${y1}Q${mx + w0 * 0.3} ${my} ${x0 + w0} ${y0}Z`;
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
      <HairBack h={h} style={style} fill={`url(#${gid}h)`} hair={hair} dark={dark} light={light} />
      <path d={`M${100 - shoulder} 236L${100 - shoulder + 22} ${h.stage === "baby" ? 196 : 188}Q100 ${h.stage === "baby" ? 184 : 174} ${100 + shoulder - 22} ${h.stage === "baby" ? 196 : 188}L${100 + shoulder} 236Z`} fill={shirt} />
      <path d={`M${100 - h.neck} ${h.chin - 16}L${100 - h.neck - 1} 196Q100 204 ${100 + h.neck + 1} 196L${100 + h.neck} ${h.chin - 16}Z`} fill={shade(skin, -0.06)} />
      {!coversEars(style) && h.stage !== "baby" ? <Ears h={h} skin={skin} shadow={shadow} /> : null}
      <path d={h.d} fill={`url(#${gid}s)`} />
      <g clipPath={`url(#${gid}c)`}>
        <ellipse cx="100" cy={h.top + 18} rx={h.woman ? 16 : 18} ry="10" fill="#fff" opacity="0.14" />
        <ellipse cx={h.L + 8} cy={h.eyeY + 6} rx="7" ry="16" fill={shadow} opacity="0.18" />
        <ellipse cx={h.R - 8} cy={h.eyeY + 6} rx="7" ry="16" fill={shadow} opacity="0.18" />
        {h.woman || age < 14 ? <ellipse cx={100 - 16} cy={h.eyeY + 12} rx="9" ry="5" fill="#e08b7c" opacity={h.stage === "baby" ? 0.28 : 0.16} /> : null}
        {h.woman || age < 14 ? <ellipse cx={100 + 16} cy={h.eyeY + 12} rx="9" ry="5" fill="#e08b7c" opacity={h.stage === "baby" ? 0.28 : 0.16} /> : null}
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

function cap(h: Head, vol: number, front: number) {
  return `M${h.L + 3} ${front}C${h.L - 1} ${h.top + 16} ${h.L + 14} ${h.top - vol} 100 ${h.top - vol}C${h.R - 14} ${h.top - vol} ${h.R + 1} ${h.top + 16} ${h.R - 3} ${front}L${h.R - 12} ${front + 4}Q100 ${front + 7} ${h.L + 12} ${front + 4}Z`;
}

function HairBack({ h, style, fill, hair, dark, light }: { h: Head; style: HairStyle; fill: string; hair: string; dark: string; light: string }) {
  if (h.stage === "baby") {
    return (
      <g fill="none" stroke={hair} strokeWidth="2.2" strokeLinecap="round">
        <path d={`M78 ${h.top + 8}q6 -10 12 0`} />
        <path d={`M96 ${h.top + 4}q5 -9 10 1`} />
        <path d={`M112 ${h.top + 8}q5 -8 8 1`} opacity="0.8" />
      </g>
    );
  }
  if (style === "bald") return <ellipse cx="100" cy={h.top + 14} rx="18" ry="8" fill="#fff" opacity="0.13" />;
  if (h.stage === "toddler" && h.woman) {
    const tuft = (x: number, dir: number) => (
      <g key={x}>
        <path fill={hair} d={`M${x} ${h.eyeY - 10}C${x + dir * 12} ${h.eyeY - 4} ${x + dir * 10} ${h.eyeY + 16} ${x + dir * 3} ${h.eyeY + 26}L${x + dir * 8} ${h.eyeY + 24}C${x + dir * 16} ${h.eyeY + 12} ${x + dir * 8} ${h.eyeY - 8} ${x + dir} ${h.eyeY - 12}Z`} />
        <path d={`M${x + dir * 4} ${h.eyeY}l${dir * 3} 7M${x + dir * 6} ${h.eyeY + 8}l${-dir * 3} 6`} fill="none" stroke={dark} strokeWidth="0.8" opacity="0.55" />
      </g>
    );
    return (
      <g>
        <path fill={fill} d={cap(h, 6, h.eyeY - 14)} />
        {tuft(h.L + 8, -1)}
        {tuft(h.R - 8, 1)}
      </g>
    );
  }
  if (style === "long" || style === "waves") {
    const wave = style === "waves" ? 8 : 0;
    return (
      <g>
        <path fill={fill} d={`M${h.L + 6} ${h.eyeY - 10}C${h.L - 2} ${h.top + 8} 74 ${h.top - 14} 100 ${h.top - 12}C126 ${h.top - 14} ${h.R + 2} ${h.top + 8} ${h.R - 6} ${h.eyeY - 10}Z`} />
        <path fill={hair} d={lock(h.L + 1, h.eyeY - 4, h.L - 6, 224, 8, 5, -wave)} />
        <path fill={dark} d={lock(h.L + 8, h.eyeY, h.L + 2, 210, 4, 2.5, -wave * 0.3)} />
        <path fill={hair} d={lock(h.R - 1, h.eyeY - 4, h.R + 6, 224, 8, 5, wave)} />
        <path fill={dark} d={lock(h.R - 8, h.eyeY, h.R - 2, 210, 4, 2.5, wave * 0.3)} />
      </g>
    );
  }
  if (style === "shoulder" || style === "bangs") {
    return <path fill={fill} d={`M${h.L + 4} ${h.eyeY - 8}C${h.L - 4} ${h.top + 6} 76 ${h.top - 12} 100 ${h.top - 10}C124 ${h.top - 12} ${h.R + 4} ${h.top + 6} ${h.R - 4} ${h.eyeY - 8}L${h.R} 190L${h.R - 12} 184L${h.L + 12} 184L${h.L} 190Z`} />;
  }
  if (style === "bob") {
    return (
      <g>
        <path fill={fill} d={`M${h.L} ${h.eyeY - 8}C${h.L - 6} ${h.top + 4} 74 ${h.top - 14} 100 ${h.top - 11}C126 ${h.top - 14} ${h.R + 6} ${h.top + 4} ${h.R} ${h.eyeY - 8}L${h.R - 2} ${h.chin - 2}Q100 ${h.chin + 8} ${h.L + 2} ${h.chin - 2}Z`} />
        <path d={`M${h.L + 5} ${h.eyeY + 2}Q${h.L + 1} ${h.chin - 16} ${h.L + 6} ${h.chin - 4}`} fill="none" stroke={dark} strokeWidth="0.9" opacity="0.4" />
        <path d={`M${h.R - 5} ${h.eyeY + 2}Q${h.R - 1} ${h.chin - 16} ${h.R - 6} ${h.chin - 4}`} fill="none" stroke={light} strokeWidth="0.9" opacity="0.45" />
      </g>
    );
  }
  if (style === "pony") {
    return (
      <g>
        <path fill={fill} d={cap(h, 5, h.eyeY - 14)} />
        <path fill={hair} d={lock(112, h.top + 2, 128, h.chin + 28, 6, 4, 8)} />
        <path d={`M106 ${h.top + 4}h12`} stroke={dark} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "braid") {
    const x = h.R - 4;
    const y0 = h.eyeY - 2;
    return (
      <g>
        <path fill={fill} d={cap(h, 4, h.eyeY - 12)} />
        <path fill={hair} d={`M${x - 4} ${y0}C${x + 6} ${y0 + 12} ${x + 2} ${h.chin} ${x - 6} ${h.chin + 16}C${x} ${h.chin + 48} ${x - 8} ${h.chin + 72} ${x - 10} 224L${x - 18} 222C${x - 12} ${h.chin + 66} ${x - 16} ${h.chin + 22} ${x - 14} ${y0 + 4}Z`} />
        <g fill="none" stroke={dark} strokeWidth="1.15" opacity="0.7" strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => {
            const y = y0 + 8 + i * 12;
            return <path key={i} d={i % 2 ? `M${x - 14} ${y}L${x - 2} ${y + 10}` : `M${x - 2} ${y}L${x - 14} ${y + 10}`} />;
          })}
        </g>
      </g>
    );
  }
  if (style === "bun" || style === "updo") {
    const cy = style === "updo" ? h.top + 1 : h.top - 8;
    return (
      <g fill={fill}>
        <path d={cap(h, 3, h.eyeY - 12)} />
        <ellipse cx="100" cy={cy + 7} rx="8" ry="4.5" fill={dark} />
        <ellipse cx="100" cy={cy} rx={style === "updo" ? 16 : 13} ry="10" />
        <path d={`M88 ${cy}q12 -6 24 0`} fill="none" stroke={light} strokeWidth="1" opacity="0.5" />
      </g>
    );
  }
  if (style === "recede") {
    return (
      <g fill={fill}>
        <path d={`M${h.L + 1} ${h.eyeY + 4}C${h.L + 2} ${h.top + 32} ${h.L + 18} ${h.top + 24} ${h.L + 20} ${h.eyeY - 2}L${h.L + 8} ${h.eyeY + 8}Z`} />
        <path d={`M${h.R - 1} ${h.eyeY + 4}C${h.R - 2} ${h.top + 32} ${h.R - 18} ${h.top + 24} ${h.R - 20} ${h.eyeY - 2}L${h.R - 8} ${h.eyeY + 8}Z`} />
        <path d={`M${h.L + 18} ${h.top + 16}Q100 ${h.top + 24} ${h.R - 18} ${h.top + 16}L${h.R - 22} ${h.top + 30}Q100 ${h.top + 36} ${h.L + 22} ${h.top + 30}Z`} opacity="0.95" />
      </g>
    );
  }
  if (style === "buzz") return <path fill={hair} opacity="0.75" d={cap(h, 2.2, h.eyeY - 18)} />;
  if (style === "fade" || style === "undercut") {
    const sweep = style === "undercut" ? 14 : 6;
    return (
      <g>
        <path fill={mix(hair, "#d7a888", 0.55)} d={cap(h, 1.5, h.eyeY - 6)} />
        <path fill={fill} d={`M${h.L + 16} ${h.eyeY - 12}C${h.L + 10} ${h.top} 76 ${h.top - 12} ${104 + sweep} ${h.top - 8}C${h.R - 8} ${h.top - 2} ${h.R - 18} ${h.eyeY - 10} ${h.R - 20} ${h.eyeY - 6}Q100 ${h.eyeY - 4} ${h.L + 16} ${h.eyeY - 12}Z`} />
      </g>
    );
  }
  if (style === "curls") return <Curls h={h} hair={hair} dark={dark} />;
  if (style === "pixie") {
    return (
      <g fill={fill}>
        <path d={cap(h, 5, h.eyeY - 16)} />
        <path d={`M${h.L + 14} ${h.eyeY - 14}Q${h.L + 8} ${h.top + 4} 86 ${h.top - 1}Q104 ${h.top - 12} 122 ${h.top + 2}L114 ${h.eyeY - 16}Z`} />
      </g>
    );
  }
  const tall = style === "crew" ? 4 : style === "side" ? 7 : 6;
  return (
    <g>
      <path fill={fill} d={cap(h, tall, h.eyeY - 16)} />
      {style === "side" ? <path d={`M92 ${h.top}L100 ${h.eyeY - 18}`} stroke={dark} strokeWidth="1.3" /> : null}
      <path d={`M${h.L + 18} ${h.top + 4}Q100 ${h.top - tall} ${h.R - 16} ${h.top + 7}`} fill="none" stroke={light} strokeWidth="1" opacity="0.45" />
    </g>
  );
}

function Curls({ h, hair, dark }: { h: Head; hair: string; dark: string }) {
  const front = h.eyeY - 15;
  const n = 8;
  let d = `M${h.L + 4} ${front}`;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = h.L + 4 + t * (h.R - h.L - 8);
    const y = h.top - (i % 2 === 0 ? 2 : 10);
    d += `Q${x - 7} ${y - 7} ${x} ${y}`;
  }
  d += `L${h.R - 6} ${front + 2}Q100 ${front + 6} ${h.L + 6} ${front + 2}Z`;
  return (
    <g>
      <path fill={hair} d={d} />
      <g fill="none" stroke={dark} strokeWidth="1.05" strokeLinecap="round" opacity="0.5">
        {Array.from({ length: 5 }, (_, i) => {
          const x = h.L + 16 + i * 13;
          return <path key={i} d={`M${x} ${h.top + 6}q5 -6 9 1q-4 4 -8 0`} />;
        })}
      </g>
    </g>
  );
}

function HairFront({ h, style, hair, dark, light }: { h: Head; style: HairStyle; hair: string; dark: string; light: string }) {
  if (h.stage === "baby" || style === "bald") return null;
  const line = style === "bangs" ? h.eyeY - 7 : style === "recede" ? h.eyeY - 1 : style === "buzz" || style === "fade" || style === "undercut" ? h.eyeY - 15 : h.woman ? h.eyeY - 12 : h.eyeY - 15;
  const vol = style === "bun" || style === "updo" ? 4 : style === "pixie" || style === "crew" ? 6 : 9;
  const hanging = style === "long" || style === "waves" || style === "shoulder" || style === "bob" || style === "bangs" || style === "braid";
  const end = style === "bob" ? h.chin - 2 : style === "bangs" || style === "shoulder" ? h.chin + 22 : style === "braid" ? h.chin + 8 : 230;
  const bend = style === "waves" ? 11 : 2;
  return (
    <g>
      {hanging ? (
        <g>
          <path fill={hair} d={lock(h.L + 4, line - 2, h.L - 3, end, 10, 5.5, -bend)} />
          <path fill={dark} opacity="0.45" d={lock(h.L + 10, line, h.L + 2, end - 12, 4, 2.2, -bend * 0.4)} />
          <path fill={hair} d={lock(h.R - 4, line - 2, h.R + 3, end, 10, 5.5, bend)} />
          <path fill={light} opacity="0.35" d={lock(h.R - 10, line, h.R - 2, end - 12, 3.5, 2, bend * 0.35)} />
        </g>
      ) : null}
      {style === "recede" ? (
        <g fill={hair}>
          <path d={`M${h.L + 1} ${h.eyeY + 2}C${h.L + 4} ${h.top + 28} ${h.L + 20} ${h.top + 22} ${h.L + 22} ${h.eyeY - 4}L${h.L + 8} ${h.eyeY + 4}Z`} />
          <path d={`M${h.R - 1} ${h.eyeY + 2}C${h.R - 4} ${h.top + 28} ${h.R - 20} ${h.top + 22} ${h.R - 22} ${h.eyeY - 4}L${h.R - 8} ${h.eyeY + 4}Z`} />
        </g>
      ) : (
        <path fill={hair} d={cap(h, vol, line)} />
      )}
      {style === "bangs" ? <path fill={hair} d={`M${h.L + 10} ${line + 2}Q100 ${h.eyeY - 5} ${h.R - 10} ${line + 2}L${h.R - 16} ${h.top + 8}Q100 ${h.top - 2} ${h.L + 16} ${h.top + 8}Z`} /> : null}
      {style === "curls" ? (
        <g fill="none" stroke={dark} strokeWidth="1.1" opacity="0.45" strokeLinecap="round">
          {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${h.L + 18 + i * 12} ${h.top + 4}q4 -6 8 1`} />)}
        </g>
      ) : null}
      {style === "pony" ? <path fill={hair} d={lock(116, h.top + 4, 134, h.chin + 34, 7, 4.5, 9)} /> : null}
      {style !== "buzz" && style !== "recede" ? <path d={`M${h.L + 18} ${h.top + 6}Q100 ${h.top - 1} ${h.R - 16} ${h.top + 8}`} fill="none" stroke={light} strokeWidth="1" opacity="0.4" /> : null}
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
