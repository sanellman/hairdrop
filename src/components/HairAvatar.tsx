import { useId, type ReactNode } from "react";
import { LENGTH_LABEL, type Length, type Look } from "@/lib/hair";

/*
 * The model: black hair with blunt ぱっつん bangs and face-framing side locks, big dark eyes,
 * strong pink blush, a small pout, and a lavender lace dress with a thin black ribbon.
 * Only the way the hair is worn (and its length) changes between looks.
 */

const HAIR = "#2a2228";
const HAIR_STROKE = "#140e12";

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
  "M54,112 C50,58 74,50 100,50 C126,50 150,58 146,112 L141,104 L135,110 L127,106 L119,111 L110,107 L100,111 L90,107 L81,111 L73,106 L65,110 L59,104 Z";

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

/** A small black ribbon, matching the one on her dress. */
function Bow({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      fill="#1f171b"
      stroke="#0c080a"
      strokeWidth={0.8}
      strokeLinejoin="round"
    >
      <path d="M0,0 L-10,-6 L-9,6 Z" />
      <path d="M0,0 L10,-6 L9,6 Z" />
      <path d="M-1,1 L-5,11 L-1,9 Z M1,1 L5,11 L1,9 Z" />
      <circle r={2.8} />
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
  const s = length === "short" ? 152 : 164;
  return `M55,92 C60,96 64,102 66,110 C67,128 67,146 68,${s} C64,${s - 3} 60,${s - 1} 56,${s + 2} C53,140 52,112 55,92 Z`;
}

export default function HairAvatar({ look }: { look: Look }) {
  const gid = useId();
  const { behind, back, front, tucked } = hairLayers(look.style.id, look.length);
  const hairProps = { fill: HAIR, stroke: HAIR_STROKE, strokeWidth: 1.6, strokeLinejoin: "round" as const };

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

      <g {...hairProps}>
        {behind}
        <path d={CAP} />
      </g>

      {/* lavender lace dress */}
      <path d="M30,240 C33,208 60,195 100,193 C140,195 167,208 170,240 Z" fill="#cfbbe4" stroke="#a991c6" strokeWidth={1.5} />
      <Mirror>
        <path d="M28,240 C24,220 34,200 58,198 C68,206 70,224 64,240 Z" fill="#dacaee" stroke="#a991c6" strokeWidth={1.4} />
        <path d="M33,216 Q48,210 64,218" fill="none" stroke="#b9a3d3" strokeWidth={1.2} />
      </Mirror>
      <g fill="#ffffff" opacity={0.85}>
        <circle cx={46} cy={232} r={1.6} />
        <circle cx={56} cy={214} r={1.4} />
        <circle cx={150} cy={226} r={1.6} />
        <circle cx={140} cy={210} r={1.4} />
        <circle cx={132} cy={236} r={1.5} />
        <circle cx={68} cy={236} r={1.5} />
      </g>
      <path d="M80,193 C79,214 88,230 100,232 C112,230 121,214 120,193 Z" fill="#fffafd" stroke="#e5d6ea" strokeWidth={1.2} />
      <path
        d="M80,196 C79,216 88,232 100,234 C112,232 121,216 120,196"
        fill="none"
        stroke="#ffffff"
        strokeWidth={4}
        strokeDasharray="0.1 5"
        strokeLinecap="round"
      />
      <path d="M85,192 Q92,198 100,195 Q108,198 115,192" fill="#fffafd" stroke="#e5d6ea" strokeWidth={1.2} />
      <g fill="#1f171b" stroke="#0c080a" strokeWidth={0.8} strokeLinejoin="round">
        <path d="M100,201 L89,195 L90,207 Z" />
        <path d="M100,201 L111,195 L110,207 Z" />
        <path d="M99,202 L93,232 L96,233 L100,205 Z M101,202 L107,232 L104,233 L100,205 Z" />
        <circle cx={100} cy={201} r={2.6} />
      </g>

      <g {...hairProps}>{back}</g>

      {/* neck + face */}
      <path d="M88,150 L88,192 C94,197 106,197 112,192 L112,150 Z" fill="#fbd9c8" stroke="#ebbfa8" strokeWidth={1.2} />
      <path
        d="M60,105 C60,152 80,168 100,168 C120,168 140,152 140,105 C140,75 122,62 100,62 C78,62 60,75 60,105 Z"
        fill="#ffe8dc"
        stroke="#ebbfa8"
        strokeWidth={1.2}
      />

      {/* eyes, blush */}
      <Mirror>
        <ellipse cx={75} cy={142} rx={9} ry={5} fill="#ff9fb6" opacity={0.6} />
        <path d="M70,143 l3,-3.5 M74,143.5 l3,-3.5 M78,143.5 l3,-3.5" stroke="#ff7f9e" strokeWidth={1} strokeLinecap="round" opacity={0.7} />
        <path d="M73,134 Q82,139 91,134" fill="none" stroke="#f1a5b6" strokeWidth={1.4} strokeLinecap="round" />
        <ellipse cx={82} cy={124} rx={8} ry={10} fill="#2b1c22" />
        <ellipse cx={82} cy={127.5} rx={6} ry={6} fill="#6a4446" />
        <ellipse cx={82} cy={125.5} rx={3.2} ry={3.8} fill="#170e12" />
        <path d="M72,118 Q81,110 92,116" fill="none" stroke="#1a1216" strokeWidth={2.8} strokeLinecap="round" />
        <path d="M73,118 L68,115.5" stroke="#1a1216" strokeWidth={1.8} strokeLinecap="round" />
        <path d="M76,133.5 L75,136 M80,134.5 L79.6,137" stroke="#3a2a30" strokeWidth={0.9} strokeLinecap="round" />
      </Mirror>
      <g fill="#ffffff">
        <circle cx={85} cy={119.5} r={2.8} />
        <circle cx={79.5} cy={129.5} r={1.3} />
        <circle cx={121} cy={119.5} r={2.8} />
        <circle cx={115.5} cy={129.5} r={1.3} />
      </g>
      {/* nose, beauty mark, small pout */}
      <path d="M99,139 Q100,140.5 101,139" fill="none" stroke="#e0a090" strokeWidth={1.2} strokeLinecap="round" />
      <circle cx={80} cy={148} r={0.9} fill="#6a4a4a" />
      <path d="M95,151 Q100,148 105,151 Q100,155.5 95,151 Z" fill="#ee7b92" stroke="#d9647d" strokeWidth={0.8} />
      <path d="M98,150.6 Q100,150 102,150.6" fill="none" stroke="#ffffff" strokeOpacity={0.7} strokeWidth={0.8} strokeLinecap="round" />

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
      {/* bang strands + shine */}
      <g fill="none" stroke="#4a3b44" strokeWidth={0.9} strokeLinecap="round" opacity={0.8}>
        <path d="M80,80 L81,108" />
        <path d="M92,78 L90,104" />
        <path d="M108,78 L110,104" />
        <path d="M120,80 L119,108" />
      </g>
      <path d="M68,66 Q100,54 132,66" fill="none" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />

      {front}
    </svg>
  );
}
