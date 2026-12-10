import { useId, type ReactNode } from "react";
import { shade, type Look } from "@/lib/hair";

/** Draws its children, then a copy mirrored across the vertical center line (x = 100). */
function Mirror({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform="translate(200 0) scale(-1 1)">{children}</g>
    </>
  );
}

const CAP = "M50,112 C46,62 70,46 100,46 C130,46 154,62 150,112 C146,104 140,96 136,92 L64,92 C60,96 54,104 50,112 Z";

/** Hair layers for each style: behind the head, beside the face (over the shoulders), and in front of the face. */
function hairLayers(id: string, tie: string, tieStroke: string) {
  const Tie = ({ x, y }: { x: number; y: number }) => (
    <circle cx={x} cy={y} r={6} fill={tie} stroke={tieStroke} strokeWidth={1.5} />
  );

  let behind: ReactNode = null;
  let back: ReactNode = null;
  let front: ReactNode = null;

  const longCurtain = <path d="M50,90 L80,110 L88,170 C80,185 75,205 72,234 L42,234 C46,200 48,150 50,90 Z" />;

  switch (id) {
    case "pixie":
      back = (
        <Mirror>
          <path d="M53,96 C51,114 54,128 62,136 L66,104 Z" />
        </Mirror>
      );
      break;
    case "bob":
      back = (
        <Mirror>
          <path d="M48,92 L80,110 L80,160 C70,163 60,161 53,158 C47,148 45,132 46,118 Z" />
        </Mirror>
      );
      break;
    case "medium":
      back = (
        <Mirror>
          <path d="M49,90 L80,110 L86,170 C80,178 74,186 72,196 C62,190 52,192 40,200 C45,182 46,160 47,140 C47,120 48,100 49,90 Z" />
        </Mirror>
      );
      break;
    case "wolf":
      back = (
        <Mirror>
          <path d="M49,90 L80,110 L86,168 L78,184 L72,176 L66,200 L58,186 L50,206 L47,182 L40,192 C46,160 46,120 49,90 Z" />
        </Mirror>
      );
      break;
    case "long":
      back = <Mirror>{longCurtain}</Mirror>;
      break;
    case "wavy":
      back = (
        <Mirror>
          <path d="M50,90 L80,110 L88,170 C82,185 84,200 76,215 C72,225 76,232 74,236 L44,236 C38,220 48,210 42,195 C36,178 50,165 44,148 C40,130 50,115 50,90 Z" />
        </Mirror>
      );
      break;
    case "hime":
      back = <Mirror>{longCurtain}</Mirror>;
      front = (
        <Mirror>
          <path d="M55,88 C62,92 66,96 68,104 L69,148 L55,148 C53,128 53,108 55,88 Z" />
        </Mirror>
      );
      break;
    case "halfup":
      behind = <circle cx={100} cy={42} r={15} />;
      back = <Mirror>{longCurtain}</Mirror>;
      break;
    case "ponytail":
      behind = (
        <path d="M138,62 C178,62 186,108 176,150 C170,176 174,196 162,214 C160,190 152,172 151,150 C150,118 158,92 136,78 Z" />
      );
      back = (
        <Mirror>
          <path d="M53,96 C51,114 54,128 60,138 L66,104 Z" />
        </Mirror>
      );
      front = <Tie x={146} y={64} />;
      break;
    case "sidepony":
      back = (
        <>
          <path d="M58,104 C38,116 34,148 42,178 C47,198 40,214 50,230 C64,210 68,190 64,164 C61,144 66,124 66,108 Z" />
          <path transform="translate(200 0) scale(-1 1)" d="M53,96 C51,114 54,128 60,138 L66,104 Z" />
        </>
      );
      front = <Tie x={58} y={106} />;
      break;
    case "twintail":
      behind = (
        <Mirror>
          <path d="M60,66 C28,68 16,108 22,150 C26,180 18,200 28,224 C42,202 46,180 44,155 C42,122 50,98 64,84 Z" />
        </Mirror>
      );
      front = (
        <Mirror>
          <Tie x={55} y={68} />
        </Mirror>
      );
      break;
    case "braids":
      back = (
        <Mirror>
          <path d="M50,92 L66,104 L62,130 L48,130 Z" />
          {[136, 154, 172, 190, 207].map((y, i) => (
            <ellipse key={y} cx={55 - i} cy={y} rx={9} ry={10.5} />
          ))}
          <path d="M44,214 L52,236 L58,214 Z" />
        </Mirror>
      );
      front = (
        <Mirror>
          <Tie x={51} y={216} />
        </Mirror>
      );
      break;
    case "bun":
      behind = <circle cx={100} cy={36} r={20} />;
      back = (
        <Mirror>
          <path d="M57,96 C52,120 55,140 60,152 C63,136 63,114 65,100 Z" />
        </Mirror>
      );
      break;
    case "buns":
      behind = (
        <Mirror>
          <circle cx={62} cy={52} r={18} />
        </Mirror>
      );
      back = (
        <Mirror>
          <path d="M57,96 C52,120 55,140 60,152 C63,136 63,114 65,100 Z" />
        </Mirror>
      );
      break;
  }

  return { behind, back, front };
}

const BANG_PATHS: Record<string, string> = {
  patsun: "M54,104 C50,58 74,50 100,50 C126,50 150,58 146,104 C142,96 139,91 137,89 L63,89 C61,91 58,96 54,104 Z",
  seethrough:
    "M54,104 C50,58 74,50 100,50 C126,50 150,58 146,104 L140,88 L132,84 L126,93 L118,80 L110,91 L100,78 L92,91 L84,80 L76,93 L68,84 L60,90 Z",
  side: "M54,104 C50,58 74,50 100,50 C126,50 150,58 146,104 C142,88 134,78 122,74 C102,72 80,82 64,98 C60,100 57,102 54,104 Z",
  center: "M54,108 C50,58 74,50 100,50 C126,50 150,58 146,108 C140,84 118,70 102,64 L100,56 L98,64 C82,70 60,84 54,108 Z",
  allback: "M54,104 C50,58 74,50 100,50 C126,50 150,58 146,104 C142,80 124,66 100,66 C76,66 58,80 54,104 Z",
};

function Accessory({ id, color }: { id: string; color: string }) {
  const stroke = shade(color, 0.75);
  switch (id) {
    case "ribbon":
      return (
        <g transform="translate(134 60) rotate(18)" fill={color} stroke={stroke} strokeWidth={1.5} strokeLinejoin="round">
          <path d="M0,0 L-17,-10 L-15,10 Z" />
          <path d="M0,0 L17,-10 L15,10 Z" />
          <path d="M-2,2 L-8,18 L-2,15 Z M2,2 L8,18 L2,15 Z" />
          <circle r={4.5} />
        </g>
      );
    case "headband":
      return (
        <path d="M53,94 C52,48 148,48 147,94" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
      );
    case "pins":
      return (
        <g fill={color} stroke={stroke} strokeWidth={1}>
          <rect x={120} y={76} width={20} height={4} rx={2} transform="rotate(-25 130 78)" />
          <rect x={122} y={84} width={20} height={4} rx={2} transform="rotate(-25 132 86)" />
        </g>
      );
    case "flower":
      return (
        <g transform="translate(64 66)">
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={0} cy={-6.5} r={5.5} fill={color} stroke={stroke} strokeWidth={1} transform={`rotate(${a})`} />
          ))}
          <circle r={3.5} fill="#ffd34d" />
        </g>
      );
    case "star":
      return (
        <path
          transform="translate(134 68) scale(0.95)"
          d="M0,-11 L3.2,-3.5 L11,-3.4 L4.8,1.6 L7,9.5 L0,5 L-7,9.5 L-4.8,1.6 L-11,-3.4 L-3.2,-3.5 Z"
          fill={color}
          stroke={stroke}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      );
    default:
      return null;
  }
}

export default function HairAvatar({ look }: { look: Look }) {
  const gid = useId();
  const hair = look.color.hex;
  const hairStroke = shade(hair, 0.68);
  const { behind, back, front } = hairLayers(look.style.id, look.accent, shade(look.accent, 0.75));
  const hairProps = { fill: hair, stroke: hairStroke, strokeWidth: 1.6, strokeLinejoin: "round" as const };

  return (
    <svg viewBox="0 0 200 240" className="block h-full w-full" role="img" aria-label={`${look.style.th} สี${look.color.th}`}>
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

      {look.accessory.id === "catears" && (
        <Mirror>
          <path d="M58,70 L56,30 L86,52 Z" fill={hair} stroke={hairStroke} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M62,60 L61,40 L78,53 Z" fill="#ffc2d4" />
        </Mirror>
      )}

      <g {...hairProps}>
        {behind}
        <path d={CAP} />
      </g>

      {/* body */}
      <path d="M36,240 C40,204 62,192 100,190 C138,192 160,204 164,240 Z" fill="#fff8fb" stroke="#e9d3dc" strokeWidth={1.5} />
      <path d="M86,191 L100,212 L114,191" fill="none" stroke="#e9d3dc" strokeWidth={1.5} />
      <path d="M96,206 L100,214 L104,206 L100,220 Z" fill={look.accent} opacity={0.9} />

      <g {...hairProps}>{back}</g>

      {/* neck + face */}
      <path d="M88,150 L88,192 C94,197 106,197 112,192 L112,150 Z" fill="#fbd6c4" stroke="#e8b9a0" strokeWidth={1.2} />
      <path
        d="M60,105 C60,150 80,168 100,168 C120,168 140,150 140,105 C140,75 122,62 100,62 C78,62 60,75 60,105 Z"
        fill="#ffe4d6"
        stroke="#e8b9a0"
        strokeWidth={1.2}
      />

      {/* features */}
      <g stroke="#5a3d45" strokeWidth={1.8} strokeLinecap="round" fill="none">
        <path d="M75,104 Q82,100 89,104" />
        <path d="M111,104 Q118,100 125,104" />
      </g>
      <Mirror>
        <ellipse cx={82} cy={121} rx={7} ry={9} fill="#3a2a35" />
        <ellipse cx={82} cy={123} rx={5} ry={5.5} fill="#7b5466" />
        <path d="M73,114 Q82,107 91,114" fill="none" stroke="#3a2a35" strokeWidth={2.4} strokeLinecap="round" />
        <ellipse cx={74} cy={137} rx={7} ry={3.5} fill="#ffb3c4" opacity={0.75} />
      </Mirror>
      <circle cx={84.5} cy={117.5} r={2.6} fill="#fff" />
      <circle cx={120.5} cy={117.5} r={2.6} fill="#fff" />
      <path d="M95,145 Q100,149 105,145" fill="none" stroke="#c0686e" strokeWidth={1.8} strokeLinecap="round" />

      <g {...hairProps}>
        <path d={BANG_PATHS[look.bangs.id]} />
        {front}
      </g>
      <path d="M70,64 Q100,54 130,64" fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />

      <Accessory id={look.accessory.id} color={look.accent} />
    </svg>
  );
}
