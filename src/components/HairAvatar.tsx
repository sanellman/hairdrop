import { useId, type ReactNode } from "react";
import { LENGTH_LABEL, type Length, type Look } from "@/lib/hair";

/*
 * The model, drawn chibi-style like the app logo: black hair with blunt ぱっつん bangs and
 * face-framing side locks, big glossy eyes, round pink blush, a little smile, pink hair bows,
 * and a lavender lace dress with a thin black ribbon.
 * Only the way the hair is worn (and its length) changes between looks.
 */

const HAIR = "#2a2228";
const HAIR_STROKE = "#1c161a";

/** Where hair that hangs down ends, per length. */
const HANG_END: Record<Length, number> = { short: 160, medium: 202, long: 236 };
/** How long a tied tail is, per length. */
const TAIL_LEN: Record<Length, number> = { short: 48, medium: 100, long: 150 };

/** Draws its children, then a copy mirrored across the vertical center line (x = 100). */
function Mirror({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform="translate(200 0) scale(-1 1)">{children}</g>
    </>
  );
}

/** Mirrors its children to the right-hand side only. */
function Right({ children }: { children: ReactNode }) {
  return <g transform="translate(200 0) scale(-1 1)">{children}</g>;
}

const CAP = "M50,112 C46,62 70,46 100,46 C130,46 154,62 150,112 C146,104 140,96 136,92 L64,92 C60,96 54,104 50,112 Z";

/** Blunt full bangs that stop just above the lashes, with a few wispy ends. */
const BANGS =
  "M55,112 C50,58 74,50 100,50 C126,50 150,58 145,112 L137,106 L128,111 L119,106 L110,111 L100,106 L90,111 L81,106 L72,111 L63,106 Z";

/** A tail hanging from a tie at (tx, ty), bulging out to the left by b. Mirror it for the right side. */
function tail(tx: number, ty: number, len: number, b: number) {
  return (
    `M${tx + 4},${ty - 4} C${tx - b},${ty - 6} ${tx - b - 8},${ty + len * 0.4} ${tx - b * 0.7},${ty + len * 0.75} ` +
    `C${tx - b * 0.55},${ty + len * 0.9} ${tx - b * 0.4},${ty + len} ${tx - b * 0.15},${ty + len} ` +
    `C${tx + 2},${ty + len * 0.7} ${tx + 6},${ty + len * 0.35} ${tx + 6},${ty + 6} Z`
  );
}

/** Straight hair falling over the left shoulder down to y = e. */
function curtain(e: number) {
  if (e <= 170) {
    return `M49,92 L78,110 L80,${e} C70,${e + 5} 57,${e + 3} 47,${e - 3} C44,140 45,114 49,92 Z`;
  }
  return `M50,90 L80,110 L86,168 C83,${e - 30} 81,${e - 14} 79,${e} L71,${e - 5} L63,${e} L55,${e - 4} L45,${e} C45,${e - 40} 46,130 50,90 Z`;
}

const WAVY =
  "M50,90 L80,110 L88,170 C82,185 84,200 76,215 C72,225 76,232 74,236 L44,236 C38,220 48,210 42,195 C36,178 50,165 44,148 C40,130 50,115 50,90 Z";

/** A pink ribbon bow, like the ones in the app logo. */
function Bow({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="#ff6b9a"
      stroke="#e04f80"
      strokeWidth={0.9}
      strokeLinejoin="round"
    >
      <path d="M0,0 L-12,-8 L-11,8 Z" />
      <path d="M0,0 L12,-8 L11,8 Z" />
      <circle r={3.2} />
    </g>
  );
}

const BAND = "#b8a2e0";
const BAND_STROKE = "#8f78bd";

/** A tail tied with elastics at intervals, as a chain of puffs hanging to the left of (tx, ty). */
function bubbleChain(tx: number, ty: number, n: number) {
  const pts = Array.from({ length: n }, (_, i) => ({
    x: tx - 12 - Math.min(i, 3) * 2,
    y: ty + 18 + i * 24,
    r: 12 - i * 0.8,
  }));
  return (
    <>
      <path d={`M${tx},${ty - 4} L${tx + 6},${ty + 4} L${tx - 8},${ty + 16} L${tx - 14},${ty + 10} Z`} />
      {pts.map((p) => (
        <ellipse key={p.y} cx={p.x} cy={p.y} rx={p.r} ry={p.r * 1.1} />
      ))}
      {pts.slice(1).map((p, i) => (
        <ellipse
          key={`band-${p.y}`}
          cx={(p.x + pts[i].x) / 2}
          cy={(p.y + pts[i].y) / 2}
          rx={5}
          ry={2.4}
          fill={BAND}
          stroke={BAND_STROKE}
          strokeWidth={0.8}
        />
      ))}
    </>
  );
}

type Layers = {
  behind: ReactNode;
  back: ReactNode;
  front: ReactNode;
  /** The right side lock is tucked behind the ear, so the ear shows. */
  tucked?: boolean;
};

/** Hair layers: behind the head/body, over the shoulders, and in front of the face. */
function hairLayers(id: string, length: Length): Layers {
  const e = HANG_END[length];
  const tl = TAIL_LEN[length];

  let behind: ReactNode = null;
  let back: ReactNode = null;
  let front: ReactNode = null;
  let tucked = false;

  switch (id) {
    case "down":
      back = (
        <Mirror>
          <path d={curtain(e)} />
        </Mirror>
      );
      break;
    case "halfup":
      behind = <circle cx={100} cy={40} r={length === "short" ? 11 : 13} />;
      back = (
        <Mirror>
          <path d={curtain(e)} />
        </Mirror>
      );
      front = <Bow x={100} y={50} s={0.9} />;
      break;
    case "twintail":
      behind = (
        <Mirror>
          <path d={tail(56, 66, tl, length === "short" ? 18 : 26)} />
        </Mirror>
      );
      front = (
        <Mirror>
          <Bow x={56} y={66} />
        </Mirror>
      );
      break;
    case "lowtwin":
      back = (
        <Mirror>
          <path d="M50,90 L74,108 L70,158 L54,160 C48,140 47,112 50,90 Z" />
          <path d={tail(60, 160, e - 150, 12)} />
        </Mirror>
      );
      front = (
        <Mirror>
          <Bow x={61} y={160} s={0.9} />
        </Mirror>
      );
      break;
    case "ponytail":
      behind = (
        <Right>
          <path d={tail(62, 62, tl + 10, length === "short" ? 22 : 34)} />
        </Right>
      );
      front = <Bow x={138} y={62} />;
      break;
    case "sidepony":
      back = <path d={tail(60, 108, length === "long" ? 128 : 96, 22)} />;
      front = <Bow x={60} y={108} />;
      break;
    case "buns":
      behind = (
        <Mirror>
          <circle cx={64} cy={50} r={length === "short" ? 15 : 18} />
        </Mirror>
      );
      front = (
        <Mirror>
          <Bow x={74} y={62} s={0.7} />
        </Mirror>
      );
      break;
    case "bun":
      behind = <circle cx={100} cy={34} r={20} />;
      front = <Bow x={100} y={50} s={0.8} />;
      break;
    case "braids": {
      const ys: number[] = [];
      for (let y = 136; y <= e - 28; y += 18) ys.push(y);
      const tip = ys[ys.length - 1] + 9;
      back = (
        <Mirror>
          <path d="M50,92 L66,104 L62,130 L48,130 Z" />
          {ys.map((y, i) => (
            <ellipse key={y} cx={55 - i} cy={y} rx={9} ry={10.5} />
          ))}
          <path d={`M${45 - ys.length},${tip} L${51 - ys.length},${tip + 18} L${58 - ys.length},${tip} Z`} />
        </Mirror>
      );
      front = (
        <Mirror>
          <Bow x={52 - ys.length} y={tip + 1} s={0.85} />
        </Mirror>
      );
      break;
    }
    case "wavy": {
      const sy = (e - 90) / (236 - 90);
      back = (
        <Mirror>
          <path d={WAVY} transform={`translate(0 90) scale(1 ${sy}) translate(0 -90)`} />
        </Mirror>
      );
      break;
    }
    case "innercurl":
      back = (
        <Mirror>
          <path d={`M50,90 L80,110 L84,${e - 14} C86,${e - 2} 78,${e + 6} 66,${e + 4} C54,${e + 3} 46,${e - 2} 44,${e - 12} C44,${e - 50} 46,130 50,90 Z`} />
          <path d={`M50,${e - 6} Q66,${e + 1} 80,${e - 8}`} fill="none" strokeWidth={1} />
        </Mirror>
      );
      break;
    case "outflip":
      back = (
        <Mirror>
          <path d={`M50,90 L80,110 L82,${e - 16} C82,${e - 8} 76,${e - 6} 70,${e - 6} C60,${e - 6} 46,${e - 4} 32,${e + 6} C40,${e - 6} 44,${e - 14} 46,${e - 30} C45,140 46,114 50,90 Z`} />
        </Mirror>
      );
      break;
    case "tuck":
      tucked = true;
      behind = (
        <Right>
          <path d={curtain(e)} transform="translate(-6 0)" />
        </Right>
      );
      back = <path d={curtain(e)} />;
      front = (
        <g stroke="#1f171b" strokeWidth={2.4} strokeLinecap="round">
          <path d="M131,98 L145,92" />
          <path d="M132,104 L146,98" />
        </g>
      );
      break;
    case "halftwin":
      behind = (
        <Mirror>
          <path d={tail(62, 58, Math.round(tl * 0.55), 16)} />
        </Mirror>
      );
      back = (
        <Mirror>
          <path d={curtain(e)} />
        </Mirror>
      );
      front = (
        <Mirror>
          <Bow x={62} y={58} s={0.75} />
        </Mirror>
      );
      break;
    case "halfbuns":
      behind = (
        <Mirror>
          <circle cx={66} cy={50} r={length === "short" ? 11 : 13} />
        </Mirror>
      );
      back = (
        <Mirror>
          <path d={curtain(e)} />
        </Mirror>
      );
      break;
    case "sidebun":
      behind = <circle cx={146} cy={58} r={length === "short" ? 15 : 18} />;
      front = <Bow x={134} y={66} s={0.75} />;
      break;
    case "crownbraid":
      back = (
        <Mirror>
          <path d={curtain(e)} />
        </Mirror>
      );
      front = (
        <g fill={HAIR} stroke="#4a3b44" strokeWidth={1}>
          {Array.from({ length: 11 }, (_, k) => {
            const t = ((200 + k * 14) * Math.PI) / 180;
            const x = 100 + 47 * Math.cos(t);
            const y = 98 + 46 * Math.sin(t);
            const rot = 200 + k * 14 + 90 + (k % 2 ? 28 : -28);
            return <ellipse key={k} cx={x} cy={y} rx={7.5} ry={4.8} transform={`rotate(${rot} ${x} ${y})`} />;
          })}
        </g>
      );
      break;
    case "lowbun":
      behind = <ellipse cx={100} cy={160} rx={44} ry={20} />;
      break;
    case "lowpony":
      back = (
        <Right>
          <path d="M50,90 L74,108 L72,156 L56,160 C48,140 47,112 50,90 Z" />
          <path d={tail(66, 160, e - 150, 14)} />
        </Right>
      );
      front = <Bow x={134} y={160} s={0.9} />;
      break;
    case "sideswept":
      behind = (
        <Right>
          <path d="M53,96 C51,114 54,128 60,138 L66,104 Z" />
        </Right>
      );
      back = (
        <>
          <path d={curtain(e)} />
          <path d={curtain(e)} transform="translate(9 3)" />
        </>
      );
      front = <Bow x={140} y={94} s={0.8} />;
      break;
    case "bubbletwin":
      behind = <Mirror>{bubbleChain(56, 66, length === "long" ? 6 : 4)}</Mirror>;
      front = (
        <Mirror>
          <Bow x={56} y={66} />
        </Mirror>
      );
      break;
    case "bubblepony":
      behind = <Right>{bubbleChain(62, 62, 7)}</Right>;
      front = <Bow x={138} y={62} />;
      break;
    case "curltwin": {
      const ringlets: [number, number, number][] = [
        [38, 150, 12],
        [40, 168, 11.5],
        [42, 185, 10.5],
        [44, 201, 9],
        [46, 214, 7],
      ];
      behind = (
        <Mirror>
          <path d={tail(56, 66, 96, 26)} />
          {ringlets.map(([x, y, r]) => (
            <g key={y}>
              <ellipse cx={x} cy={y} rx={r} ry={r * 0.8} />
              <path d={`M${x - r + 2},${y} Q${x},${y + r * 0.7} ${x + r - 2},${y - 2}`} fill="none" stroke="#4a3b44" strokeWidth={1} />
            </g>
          ))}
        </Mirror>
      );
      front = (
        <Mirror>
          <Bow x={56} y={66} />
        </Mirror>
      );
      break;
    }
    case "sidebraid": {
      const ys: number[] = [];
      for (let y = 136; y <= e - 28; y += 18) ys.push(y);
      const tip = ys[ys.length - 1] + 9;
      back = (
        <>
          <path d="M50,92 L76,108 L72,130 L52,130 Z" />
          {ys.map((y, i) => (
            <ellipse key={y} cx={62 + i * 1.5} cy={y} rx={10.5} ry={11} />
          ))}
          <path d={`M${56 + ys.length * 1.5},${tip} L${63 + ys.length * 1.5},${tip + 18} L${70 + ys.length * 1.5},${tip} Z`} />
        </>
      );
      front = <Bow x={63 + ys.length * 1.5} y={tip + 1} s={0.9} />;
      break;
    }
  }

  return { behind, back, front, tucked };
}

/** Face-framing side locks: part of her cut, so they stay whatever the style. */
function sideLock(length: Length) {
  const s = length === "short" ? 150 : 158;
  return `M54,96 C58,104 62,116 64,128 C65,140 64,150 62,${s} C58,${s - 8} 55,${s - 20} 54,${s - 30} C52,130 52,110 54,96 Z`;
}

/**
 * Try-out switch: true draws a full-body chibi (big head, tiny body with dress, legs and shoes);
 * false goes back to the head-and-shoulders bust.
 */
const FULL_BODY = true;

/** Shrinks the head (drawn in bust coordinates) so a whole little body fits under it. */
const HEAD_TRANSFORM = FULL_BODY ? "translate(100 30) scale(0.8) translate(-100 -46)" : undefined;

/** Head-and-shoulders: lavender lace dress tucked right under the chin. */
function Bust() {
  return (
    <>
        {/* lavender lace dress: small chibi body tucked right under the chin */}
        <path d="M44,240 C46,200 70,178 100,176 C130,178 154,200 156,240 Z" fill="#cfbbe4" stroke="#b7a1d2" strokeWidth={1.2} />
        <Mirror>
          <path d="M40,240 C36,214 46,192 66,190 C76,198 78,222 72,240 Z" fill="#dacaee" stroke="#b7a1d2" strokeWidth={1.2} />
        </Mirror>
        <g fill="#ffffff" opacity={0.85}>
          <circle cx={52} cy={226} r={1.6} />
          <circle cx={62} cy={206} r={1.4} />
          <circle cx={148} cy={222} r={1.6} />
          <circle cx={138} cy={204} r={1.4} />
          <circle cx={128} cy={234} r={1.5} />
          <circle cx={74} cy={234} r={1.5} />
        </g>
        <path d="M84,176 C83,194 90,206 100,208 C110,206 117,194 116,176 Z" fill="#fffafd" stroke="#eadcef" strokeWidth={1} />
        <path
          d="M84,178 C83,196 90,208 100,210 C110,208 117,196 116,178"
          fill="none"
          stroke="#ffffff"
          strokeWidth={3.6}
          strokeDasharray="0.1 4.6"
          strokeLinecap="round"
        />
        <g fill="#1f171b">
          <path d="M100,182 L90,177 L91,188 Z" />
          <path d="M100,182 L110,177 L109,188 Z" />
          <path d="M99,183 L95,204 L97.5,205 L100,186 Z M101,183 L105,204 L102.5,205 L100,186 Z" />
          <circle cx={100} cy={182} r={2.4} />
        </g>
      <path d="M90,156 L90,178 C95,182 105,182 110,178 L110,156 Z" fill="#fbd9c8" />
    </>
  );
}

/** Full-body chibi: tiny lavender lace dress, stubby arms, white socks and black strap shoes. */
function FullBody() {
  return (
    <>
      <ellipse cx={100} cy={229} rx={28} ry={3.5} fill="#000" opacity={0.08} />
      {/* legs, socks, shoes */}
      <Mirror>
        <path d="M88,204 L88,224 L96,224 L96,204 Z" fill="#ffe8dc" />
        <path d="M88,214 L96,214 L96,224 L88,224 Z" fill="#ffffff" stroke="#eadcef" strokeWidth={0.8} />
        <ellipse cx={91} cy={226} rx={7} ry={3.8} fill="#2a2026" />
        <path d="M88,222 L95,222" stroke="#2a2026" strokeWidth={1.4} strokeLinecap="round" />
      </Mirror>
      {/* arms */}
      <Mirror>
        <path d="M86,134 C78,140 72,154 72,166 C72,172 79,173 80,167 C81,156 86,146 90,140 Z" fill="#dacaee" stroke="#b7a1d2" strokeWidth={1} />
        <circle cx={76} cy={170} r={4.6} fill="#ffe8dc" stroke="#f0cbb8" strokeWidth={0.8} />
        <ellipse cx={85} cy={137} rx={8} ry={6.5} fill="#dacaee" stroke="#b7a1d2" strokeWidth={1} />
      </Mirror>
      {/* neck + dress */}
      <path d="M95,118 L95,132 L105,132 L105,118 Z" fill="#fbd9c8" />
      <path
        d="M88,130 C81,132 79,140 79,150 C75,170 65,190 60,204 C80,211 120,211 140,204 C135,190 125,170 121,150 C121,140 119,132 112,130 Z"
        fill="#cfbbe4"
        stroke="#b7a1d2"
        strokeWidth={1.1}
      />
      <path d="M70,182 Q100,190 130,182" fill="none" stroke="#ffffff" strokeWidth={2.6} strokeDasharray="0.1 4" strokeLinecap="round" />
      <path d="M61,205 C80,212 120,212 139,205" fill="none" stroke="#ffffff" strokeWidth={3.4} strokeDasharray="0.1 4.4" strokeLinecap="round" />
      <g fill="#ffffff" opacity={0.85}>
        <circle cx={84} cy={166} r={1.3} />
        <circle cx={116} cy={170} r={1.3} />
        <circle cx={76} cy={194} r={1.3} />
        <circle cx={124} cy={196} r={1.3} />
        <circle cx={100} cy={196} r={1.3} />
      </g>
      <path d="M90,130 C90,142 94,150 100,152 C106,150 110,142 110,130 Z" fill="#fffafd" stroke="#eadcef" strokeWidth={0.9} />
      <g fill="#1f171b">
        <path d="M100,135 L93,131 L93.5,139 Z" />
        <path d="M100,135 L107,131 L106.5,139 Z" />
        <path d="M99.3,136 L96.5,150 L98.2,150.6 L100,138 Z M100.7,136 L103.5,150 L101.8,150.6 L100,138 Z" />
        <circle cx={100} cy={135} r={1.8} />
      </g>
    </>
  );
}

export default function HairAvatar({ look }: { look: Look }) {
  const gid = useId();
  const { behind, back, front, tucked } = hairLayers(look.style.id, look.length);
  const hairProps = { fill: HAIR, stroke: HAIR_STROKE, strokeWidth: 1.2, strokeLinejoin: "round" as const };

  return (
    <svg
      viewBox="0 0 200 240"
      className="block h-full w-full"
      role="img"
      aria-label={`${look.style.th} ผม${LENGTH_LABEL[look.length]}`}
    >
      <defs>
        <linearGradient id={`${gid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.bg[0]} />
          <stop offset="1" stopColor={look.bg[1]} />
        </linearGradient>
      </defs>
      <rect width="200" height="240" fill={`url(#${gid}-bg)`} />
      {/* sparkles */}
      <g fill="#ffffff" opacity={0.8}>
        <circle cx={22} cy={30} r={2.5} />
        <circle cx={178} cy={44} r={2} />
        <circle cx={170} cy={120} r={1.6} />
        <circle cx={30} cy={110} r={1.8} />
      </g>

      <g {...hairProps} transform={HEAD_TRANSFORM}>
        {behind}
        <path d={CAP} />
      </g>

      {FULL_BODY ? <FullBody /> : <Bust />}

      <g transform={HEAD_TRANSFORM}>
        <g {...hairProps}>{back}</g>

        {/* round chibi face (same proportions as the app logo) */}
        <ellipse cx={100} cy={124} rx={42} ry={40} fill="#ffe8dc" />

        {/* chibi face, same style as the app logo: big glossy eyes, round blush, little smile */}
        <g fill="#2b1c22">
          <ellipse cx={83} cy={126} rx={7.5} ry={9.5} />
          <ellipse cx={117} cy={126} rx={7.5} ry={9.5} />
        </g>
        <g fill="#ffffff">
          <circle cx={85.8} cy={122} r={3} />
          <circle cx={119.8} cy={122} r={3} />
          <circle cx={80.5} cy={130.5} r={1.2} />
          <circle cx={114.5} cy={130.5} r={1.2} />
        </g>
        <g fill="#ff8fb0" opacity={0.75}>
          <ellipse cx={73} cy={140} rx={8.5} ry={4.8} />
          <ellipse cx={127} cy={140} rx={8.5} ry={4.8} />
        </g>
        <path d="M95,145 Q100,150.5 105,145" fill="none" stroke="#d9647d" strokeWidth={2.2} strokeLinecap="round" />

        {tucked && (
          <g fill="#ffe8dc" stroke="#ebbfa8" strokeWidth={1.2}>
            <path d="M139,114 C146,110 150,120 147,128 C145,134 141,136 138,134" />
            <path d="M141,119 C144,121 144,126 141,129" fill="none" />
          </g>
        )}

        <g {...hairProps}>
          <path d={sideLock(look.length)} />
          {!tucked && (
            <Right>
              <path d={sideLock(look.length)} />
            </Right>
          )}
          <path d={BANGS} />
        </g>
        {/* hair shine, like the logo */}
        <path d="M68,66 Q100,54 132,66" fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />

        {front}
      </g>
    </svg>
  );
}
