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
  return style === "bun" || style === "updo" || style === "pony" || style === "pixie" || style === "crop" || style === "short" || style === "buzz" || style === "fade" || style === "side" || style === "crew" || style === "curls" || style === "recede" || style === "bald" || style === "undercut" || style === "quiff" || style === "slick" || style === "textured" || style === "caesar" || style === "part" || style === "braid" || style === "crown";
}

function HairBack({ style, fill, hair, dark }: { style: HairStyle; fill: string; hair: string; dark: string }) {
  if (style === "long" || style === "layers") {
    return (
      <g>
        <path fill={fill} d="M28 108C18 70 36 36 62 40C70 18 130 18 138 40C164 36 182 70 172 108C196 160 176 214 140 220L60 220C24 214 4 160 28 108Z" />
        {style === "layers" ? (
          <g fill={hair}>
            <path d="M36 150C28 186 58 214 86 200C64 190 48 172 36 150Z" />
            <path d="M164 150C172 186 142 214 114 200C136 190 152 172 164 150Z" />
          </g>
        ) : null}
        <path d="M48 120C40 160 58 200 78 208" fill="none" stroke={dark} strokeWidth="1.4" opacity="0.25" />
        <path d="M152 120C160 160 142 200 122 208" fill="none" stroke={dark} strokeWidth="1.4" opacity="0.25" />
      </g>
    );
  }
  if (style === "waves") {
    return (
      <g>
        <path fill={fill} d="M18 120C8 72 28 40 52 36C64 14 136 14 148 36C172 40 192 72 182 120C196 150 176 168 160 176C174 196 150 222 120 214C108 226 92 226 80 214C50 222 26 196 40 176C24 168 4 150 18 120Z" />
        <path d="M40 90q16 18 8 36q18 10 6 32" fill="none" stroke={dark} strokeWidth="2" opacity="0.28" strokeLinecap="round" />
        <path d="M160 90q-16 18 -8 36q-18 10 -6 32" fill="none" stroke={dark} strokeWidth="2" opacity="0.28" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "shoulder" || style === "bangs") {
    return <path fill={fill} d="M34 112C22 68 44 40 70 42C78 28 122 28 130 42C156 40 178 68 166 112C178 148 160 186 132 188L68 188C40 186 22 148 34 112Z" />;
  }
  if (style === "bob") {
    return <path fill={fill} d="M36 108C24 66 48 42 78 46C84 34 116 34 122 46C152 42 176 66 164 108C172 136 156 162 132 164L68 164C44 162 28 136 36 108Z" />;
  }
  if (style === "lob") {
    return <path fill={fill} d="M32 110C18 64 46 38 74 44C82 28 118 28 126 44C154 38 182 64 168 110C180 150 158 178 130 176L70 176C42 178 20 150 32 110Z" />;
  }
  if (style === "curtain" || style === "halfup") {
    return <path fill={fill} d="M30 112C16 66 42 36 72 42C80 22 120 22 128 42C158 36 184 66 170 112C188 162 164 210 128 214L72 214C36 210 12 162 30 112Z" />;
  }
  if (style === "pony") {
    return (
      <g>
        <path fill={fill} d="M118 52C150 48 168 86 160 130C168 168 154 206 140 214L122 200C138 176 142 120 128 78C124 62 118 54 118 52Z" />
        <path d="M132 90C148 110 146 160 136 200" fill="none" stroke={dark} strokeWidth="2" opacity="0.3" />
      </g>
    );
  }
  if (style === "braid") {
    const bumps = Array.from({ length: 7 }, (_, i) => {
      const y = 86 + i * 16;
      const x = 158 + (i % 2 ? -8 : 8);
      return <ellipse key={i} cx={x} cy={y} rx="12" ry="9" fill={i % 2 ? hair : fill} />;
    });
    return <g>{bumps}<ellipse cx="150" cy="198" rx="7" ry="8" fill={dark} /></g>;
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
  if (style === "bald") {
    return <ellipse cx="100" cy={h.top + 18} rx="34" ry="16" fill="#fff" opacity="0.28" />;
  }
  if (h.stage === "baby") {
    return (
      <g fill={hair}>
        <path d="M64 108C58 70 76 46 100 44C124 46 142 70 136 108C124 88 112 80 100 80C88 80 76 88 64 108Z" />
        <path d="M90 46q5 -12 10 1" fill="none" stroke={hair} strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "buzz") {
    return (
      <g>
        <path fill={fill} d="M46 108C44 74 62 52 100 50C138 52 156 74 154 108C140 86 122 78 100 78C78 78 60 86 46 108Z" />
        <path d="M52 96C78 84 122 84 148 96" fill="none" stroke={dark} strokeWidth="1.2" opacity="0.45" />
      </g>
    );
  }
  if (style === "crop") {
    return (
      <g fill={fill}>
        <path d="M48 112C46 72 64 46 100 44C136 46 154 72 152 112C138 90 120 82 100 80C80 82 62 90 48 112Z" />
        <path d="M70 70l6 -14 8 12z" />
        <path d="M96 64l6 -16 8 14z" />
        <path d="M120 68l8 -12 6 12z" />
      </g>
    );
  }
  if (style === "short") {
    return (
      <g fill={fill}>
        <path d="M44 116C40 70 62 42 96 40C128 36 160 64 156 112C142 88 124 78 100 78C76 78 58 90 44 116Z" />
        <path d="M58 86C78 70 96 78 108 70C96 92 74 96 58 86Z" />
      </g>
    );
  }
  if (style === "fade") {
    return (
      <g>
        <path fill={fill} d="M58 78C70 40 130 38 144 76C132 60 112 54 100 56C84 54 70 64 58 78Z" />
        <path d="M48 108C52 88 70 82 84 88" fill="none" stroke={dark} strokeWidth="3" opacity="0.35" strokeLinecap="round" />
        <path d="M152 108C148 88 130 82 116 88" fill="none" stroke={dark} strokeWidth="3" opacity="0.35" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "crew") {
    return (
      <path fill={fill} d="M50 100C52 70 68 52 78 50L122 50C132 52 148 70 150 100C138 78 122 70 100 70C78 70 62 78 50 100Z" />
    );
  }
  if (style === "caesar") {
    return (
      <g fill={fill}>
        <path d="M48 112C46 74 64 50 100 48C136 50 154 74 152 112C136 92 118 86 100 86C82 86 64 92 48 112Z" />
        <path d="M58 96C78 108 122 108 142 96L140 108C120 118 80 118 60 108Z" />
      </g>
    );
  }
  if (style === "quiff") {
    return (
      <g fill={fill}>
        <path d="M52 112C48 78 66 58 100 56C134 58 152 78 148 112C134 90 116 84 100 84C84 84 66 90 52 112Z" />
        <path d="M72 70C78 22 132 16 146 64C124 36 90 34 72 70Z" />
        <path d="M96 28C110 18 128 24 134 40" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </g>
    );
  }
  if (style === "slick") {
    return (
      <g>
        <path fill={fill} d="M46 108C40 64 64 40 100 42C140 38 164 62 154 108C140 78 120 68 100 70C78 68 58 80 46 108Z" />
        <path d="M70 64C96 48 130 46 154 70" fill="none" stroke={light} strokeWidth="3.4" strokeLinecap="round" opacity="0.75" />
        <path d="M62 82C90 66 130 64 150 84" fill="none" stroke={light} strokeWidth="1.6" strokeLinecap="round" opacity="0.4" />
      </g>
    );
  }
  if (style === "side") {
    return (
      <g fill={fill}>
        <path d="M46 116C42 74 64 48 108 46C140 50 158 76 154 114C138 90 118 80 96 82C74 80 58 94 46 116Z" />
        <path d="M70 78C96 48 140 52 158 86C136 62 100 58 70 78Z" />
      </g>
    );
  }
  if (style === "part") {
    return (
      <g fill={fill}>
        <path d="M48 114C44 74 66 50 100 48C136 46 156 74 152 114C138 90 118 82 100 82C80 82 62 92 48 114Z" />
        <path d="M108 46C124 34 150 48 156 78L140 70C132 52 118 44 108 46Z" />
        <path d="M86 42C100 28 112 36 116 58" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "undercut") {
    return (
      <g fill={fill}>
        <path d="M70 108C74 62 96 42 124 46C150 50 160 78 154 112C140 86 122 76 104 78C90 80 78 92 70 108Z" />
        <path d="M86 70C104 36 146 34 156 72C136 48 108 46 86 70Z" />
        <path d="M48 100C52 84 64 80 72 88" fill="none" stroke={dark} strokeWidth="4" opacity="0.35" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "textured") {
    return (
      <g fill={fill}>
        <path d="M50 110C48 76 66 56 100 54C134 56 152 76 150 110C136 90 118 84 100 84C82 84 64 90 50 110Z" />
        <path d="M64 78l10 -22 8 16z" />
        <path d="M90 68l8 -26 10 18z" />
        <path d="M116 70l12 -20 6 18z" />
        <path d="M136 80l8 -14 8 16z" />
      </g>
    );
  }
  if (style === "curls") {
    return (
      <g fill={hair}>
        <circle cx="70" cy="62" r="11" />
        <circle cx="90" cy="46" r="12" />
        <circle cx="112" cy="42" r="13" />
        <circle cx="134" cy="50" r="12" />
        <circle cx="148" cy="68" r="10" />
        <circle cx="78" cy="78" r="9" />
        <circle cx="126" cy="74" r="9" />
        <circle cx="102" cy="64" r="10" fill={fill} />
      </g>
    );
  }
  if (style === "recede") {
    return (
      <g fill={fill}>
        <path d="M40 118C36 84 54 66 74 72C64 98 58 114 66 126C52 122 44 120 40 118Z" />
        <path d="M160 118C164 84 146 66 126 72C136 98 142 114 134 126C148 122 156 120 160 118Z" />
        <path d="M72 78C88 62 112 62 128 78C116 86 84 86 72 78Z" />
        <ellipse cx="100" cy="58" rx="22" ry="12" fill="#fff" opacity="0.16" />
      </g>
    );
  }
  if (style === "long") {
    return (
      <g fill={fill}>
        <path d="M42 112C36 66 58 36 100 34C142 36 164 66 158 112C144 82 124 70 100 70C76 70 56 82 42 112Z" />
        <path d="M48 96C40 130 46 168 62 188L78 176C62 150 58 118 48 96Z" />
        <path d="M152 96C160 130 154 168 138 188L122 176C138 150 142 118 152 96Z" />
      </g>
    );
  }
  if (style === "waves") {
    return (
      <g fill={fill}>
        <path d="M40 108C34 64 60 34 100 32C140 34 166 64 160 108C146 80 124 68 100 68C76 68 54 80 40 108Z" />
        <path d="M36 100C28 128 46 146 40 170C52 150 58 124 50 104Z" />
        <path d="M164 100C172 128 154 146 160 170C148 150 142 124 150 104Z" />
        <path d="M58 78q14 16 10 -4" fill="none" stroke={dark} strokeWidth="2" opacity="0.35" />
      </g>
    );
  }
  if (style === "bob") {
    return (
      <g fill={fill}>
        <path d="M40 120C32 68 56 40 100 38C144 40 168 68 160 120C168 146 150 164 128 162L72 162C50 164 32 146 40 120Z" />
        <path d="M56 92C72 108 128 108 144 92" fill="none" stroke={light} strokeWidth="2" opacity="0.4" />
      </g>
    );
  }
  if (style === "bangs") {
    return (
      <g fill={fill}>
        <path d="M40 116C32 66 56 38 100 36C144 38 168 66 160 116C146 86 124 74 100 74C76 74 54 86 40 116Z" />
        <path d="M52 78C70 108 130 108 148 78C132 70 112 66 100 68C88 66 68 70 52 78Z" />
      </g>
    );
  }
  if (style === "shoulder") {
    return (
      <g fill={fill}>
        <path d="M42 114C34 66 58 38 100 36C142 38 166 66 158 114C144 84 122 72 100 72C78 72 56 84 42 114Z" />
        <path d="M46 108L58 176L76 164L62 108Z" />
        <path d="M154 108L142 176L124 164L138 108Z" />
      </g>
    );
  }
  if (style === "lob") {
    return (
      <g fill={fill}>
        <path d="M42 116C34 68 58 40 100 38C142 40 166 68 158 116C148 96 124 86 100 86C76 86 52 96 42 116Z" />
        <path d="M48 112C58 150 78 162 92 150L78 118Z" />
        <path d="M152 112C142 150 122 162 108 150L122 118Z" />
      </g>
    );
  }
  if (style === "layers") {
    return (
      <g fill={fill}>
        <path d="M42 112C34 64 58 36 100 34C142 36 166 64 158 112C144 82 122 70 100 70C78 70 56 82 42 112Z" />
        <path d="M50 100C42 140 64 176 84 168L72 120Z" />
        <path d="M150 100C158 140 136 176 116 168L128 120Z" />
        <path d="M60 108C72 128 88 132 100 124" fill="none" stroke={dark} strokeWidth="1.5" opacity="0.35" />
        <path d="M140 108C128 128 112 132 100 124" fill="none" stroke={dark} strokeWidth="1.5" opacity="0.35" />
      </g>
    );
  }
  if (style === "curtain") {
    return (
      <g fill={fill}>
        <path d="M44 110C38 68 60 40 100 42C140 40 162 68 156 110C142 84 122 74 100 76C78 74 58 84 44 110Z" />
        <path d="M62 58C74 96 90 112 98 118L100 78C86 66 72 54 62 58Z" />
        <path d="M138 58C126 96 110 112 102 118L100 78C114 66 128 54 138 58Z" />
        <path d="M96 40V70" stroke={light} strokeWidth="2" opacity="0.55" />
      </g>
    );
  }
  if (style === "halfup") {
    return (
      <g>
        <path fill={fill} d="M42 112C34 66 58 38 100 36C142 38 166 66 158 112C144 84 122 72 100 72C78 72 56 84 42 112Z" />
        <ellipse cx="100" cy="30" rx="18" ry="12" fill={fill} />
        <path d="M88 32h24" stroke={dark} strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="100" cy="26" rx="8" ry="4" fill={light} opacity="0.4" />
      </g>
    );
  }
  if (style === "pony") {
    return (
      <g>
        <path fill={fill} d="M48 108C46 70 64 48 100 46C136 48 154 70 152 108C138 82 120 74 100 74C80 74 62 82 48 108Z" />
        <ellipse cx="128" cy="36" rx="16" ry="10" fill={fill} />
        <path d="M118 34h18" stroke={dark} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (style === "braid") {
    return (
      <g fill={fill}>
        <path d="M50 104C48 68 66 46 100 44C134 46 152 68 150 104C136 80 118 72 100 72C82 72 64 80 50 104Z" />
        <path d="M118 48C138 36 156 52 148 66C134 54 122 50 118 48Z" />
      </g>
    );
  }
  if (style === "bun") {
    return (
      <g>
        <path fill={fill} d="M52 108C50 72 68 52 100 50C132 52 150 72 148 108C134 86 118 78 100 78C82 78 66 86 52 108Z" />
        <ellipse cx="100" cy="22" rx="26" ry="16" fill={fill} />
        <ellipse cx="100" cy="16" rx="12" ry="6" fill={light} opacity="0.45" />
      </g>
    );
  }
  if (style === "updo") {
    return (
      <g fill={fill}>
        <path d="M52 106C50 72 68 52 100 50C132 52 150 72 148 106C134 84 118 76 100 76C82 76 66 84 52 106Z" />
        <ellipse cx="72" cy="28" rx="20" ry="14" />
        <ellipse cx="128" cy="26" rx="20" ry="14" fill={hair} />
        <ellipse cx="100" cy="14" rx="18" ry="12" />
        <ellipse cx="96" cy="10" rx="7" ry="4" fill={light} opacity="0.4" />
      </g>
    );
  }
  if (style === "pixie") {
    return (
      <g fill={fill}>
        <path d="M48 112C44 74 64 50 100 52C132 48 154 74 148 108C134 86 116 78 100 80C80 78 62 90 48 112Z" />
        <path d="M46 86C36 62 58 46 80 56C62 70 52 82 60 96C50 96 44 92 46 86Z" />
        <path d="M118 58C136 46 156 62 150 82C136 68 122 62 118 58Z" />
      </g>
    );
  }
  if (style === "crown") {
    return (
      <g>
        <path fill={fill} d="M50 108C48 72 66 52 100 50C134 52 152 72 150 108C136 86 118 78 100 78C82 78 64 86 50 108Z" />
        <path fill={hair} d="M58 62C74 42 126 42 142 62C126 52 74 52 58 62Z" />
        <path d="M64 56C82 46 118 46 136 56" fill="none" stroke={dark} strokeWidth="2" opacity="0.35" />
        <path d="M70 64C86 54 114 54 130 64" fill="none" stroke={light} strokeWidth="1.4" opacity="0.45" />
      </g>
    );
  }
  return <path fill={fill} d="M48 112C44 72 64 48 100 46C136 48 156 72 152 112C138 88 120 80 100 80C80 80 62 88 48 112Z" />;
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
