/**
 * Pieces for the "ดรอปกิ๊บ" drop-and-merge game: round photos of the model's face, one per tier.
 * Every piece is a circle (for physics). The photo is drawn inside it; until the photo has loaded,
 * the hand-drawn accessory picture (centered on (0, 0)) is shown instead.
 */

type Ctx = CanvasRenderingContext2D;

export type DropTier = {
  th: string;
  /** Square face crop in public/, shown clipped to the circle. */
  photo: string;
  r: number;
  bg: string;
  edge: string;
  draw: (c: Ctx, r: number) => void;
};

const HAIR = "#2a2228";
const PINK = "#ff6b9a";

function heart(c: Ctx, s: number, x = 0, y = 0) {
  c.beginPath();
  c.moveTo(x, y + s * 0.4);
  c.bezierCurveTo(x - s * 1.1, y - s * 0.25, x - s * 0.5, y - s * 1.05, x, y - s * 0.45);
  c.bezierCurveTo(x + s * 0.5, y - s * 1.05, x + s * 1.1, y - s * 0.25, x, y + s * 0.4);
  c.fill();
}

function star(c: Ctx, outer: number, inner: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  c.closePath();
  c.fill();
}

function bow(c: Ctx, s: number, x = 0, y = 0, color = PINK) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x - s, y - s * 0.65);
  c.lineTo(x - s * 0.92, y + s * 0.65);
  c.closePath();
  c.moveTo(x, y);
  c.lineTo(x + s, y - s * 0.65);
  c.lineTo(x + s * 0.92, y + s * 0.65);
  c.closePath();
  c.fill();
  c.beginPath();
  c.arc(x, y, s * 0.27, 0, Math.PI * 2);
  c.fill();
}

function shine(c: Ctx, r: number) {
  c.strokeStyle = "rgba(255,255,255,0.55)";
  c.lineWidth = Math.max(1.5, r * 0.09);
  c.lineCap = "round";
  c.beginPath();
  c.arc(0, 0, r * 0.72, Math.PI * 1.15, Math.PI * 1.45);
  c.stroke();
}

export const DROP_TIERS: DropTier[] = [
  {
    th: "โบว์หนังดำ",
    photo: "/drop/1.jpg",
    r: 13,
    bg: "#fbf8ff",
    edge: "#d9cfe6",
    draw: (c, r) => {
      const g = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#e6dcf0");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r * 0.95, 0, Math.PI * 2);
      c.fill();
    },
  },
  {
    th: "หมวกเบเร่ต์ขาว",
    photo: "/drop/2.jpg",
    r: 17,
    bg: "#fff1b8",
    edge: "#f2cf5b",
    draw: (c, r) => {
      c.fillStyle = "#f7b500";
      star(c, r * 0.68, r * 0.3);
    },
  },
  {
    th: "ที่คาดลูกไม้ขาว",
    photo: "/drop/3.jpg",
    r: 22,
    bg: "#ffd3e2",
    edge: "#ff9ebd",
    draw: (c, r) => {
      c.fillStyle = PINK;
      heart(c, r * 0.62, 0, r * 0.1);
    },
  },
  {
    th: "กิ๊บติดข้าง",
    photo: "/drop/4.jpg",
    r: 28,
    bg: "#ece2fb",
    edge: "#c2aee6",
    draw: (c, r) => {
      c.fillStyle = "#b28dff";
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        c.beginPath();
        c.arc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.2, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#ece2fb";
      c.beginPath();
      c.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      c.fill();
    },
  },
  {
    th: "ผมดำชุดม่วง",
    photo: "/drop/5.jpg",
    r: 34,
    bg: "#ffe0eb",
    edge: "#ffadc8",
    draw: (c, r) => bow(c, r * 0.62),
  },
  {
    th: "แกละโบว์ฟ้า",
    photo: "/drop/6.jpg",
    r: 41,
    bg: "#d3f3e6",
    edge: "#94d9bd",
    draw: (c, r) => {
      c.fillStyle = "#ffffff";
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        c.beginPath();
        c.arc(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.27, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#ffd34d";
      c.beginPath();
      c.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      c.fill();
    },
  },
  {
    th: "หมวกลายสก็อต",
    photo: "/drop/7.jpg",
    r: 49,
    bg: HAIR,
    edge: "#140e12",
    draw: (c, r) => {
      c.strokeStyle = "rgba(255,255,255,0.18)";
      c.lineWidth = r * 0.05;
      for (const k of [0.35, 0.6]) {
        c.beginPath();
        c.arc(0, 0, r * k, Math.PI * 0.9, Math.PI * 1.9);
        c.stroke();
      }
      bow(c, r * 0.3, 0, r * 0.68);
    },
  },
  {
    th: "โบว์ดำกับกล้อง",
    photo: "/drop/8.jpg",
    r: 58,
    bg: "#d8ecff",
    edge: "#8ec5f0",
    draw: (c, r) => {
      const g = c.createLinearGradient(-r * 0.6, -r * 0.6, r * 0.6, r * 0.6);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#cfe2f5");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r * 0.66, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#ffffff";
      c.lineWidth = r * 0.07;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-r * 0.3, -r * 0.05);
      c.lineTo(-r * 0.05, -r * 0.3);
      c.moveTo(-r * 0.25, r * 0.15);
      c.lineTo(r * 0.15, -r * 0.25);
      c.stroke();
      c.fillStyle = PINK;
      heart(c, r * 0.12, 0, -r * 0.78);
    },
  },
  {
    th: "ที่คาดผมริมสระ",
    photo: "/drop/9.jpg",
    r: 68,
    bg: "#f6f0fd",
    edge: "#cdbfe3",
    draw: (c, r) => {
      const p: [number, number][] = [
        [-0.72, 0.32],
        [-0.74, -0.18],
        [-0.38, 0.04],
        [0, -0.5],
        [0.38, 0.04],
        [0.74, -0.18],
        [0.72, 0.32],
      ];
      c.fillStyle = "#e6e6f0";
      c.strokeStyle = "#a9a9bd";
      c.lineWidth = r * 0.035;
      c.lineJoin = "round";
      c.beginPath();
      p.forEach(([x, y]) => c.lineTo(x * r, y * r));
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#ffb3cd";
      for (const [x, y] of [p[1], p[3], p[5]]) {
        c.beginPath();
        c.arc(x * r, y * r, r * 0.07, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = PINK;
      heart(c, r * 0.2, 0, r * 0.1);
    },
  },
  {
    th: "มงกุฎเจ้าหญิง",
    photo: "/drop/10.jpg",
    r: 80,
    bg: HAIR,
    edge: "#140e12",
    draw: (c, r) => {
      // round face
      c.fillStyle = "#ffe8dc";
      c.beginPath();
      c.ellipse(0, r * 0.2, r * 0.68, r * 0.62, 0, 0, Math.PI * 2);
      c.fill();
      // blunt bangs with a soft wavy edge
      c.fillStyle = HAIR;
      c.beginPath();
      c.ellipse(0, -r * 0.02, r * 0.76, r * 0.7, 0, Math.PI, 0);
      const n = 8;
      for (let i = 0; i <= n; i++) {
        const x = r * 0.76 - (i * r * 1.52) / n;
        c.lineTo(x, -r * 0.02 + (i % 2 ? r * 0.07 : 0));
      }
      c.closePath();
      c.fill();
      // eyes
      c.fillStyle = "#2b1c22";
      for (const sx of [-1, 1]) {
        c.beginPath();
        c.ellipse(sx * r * 0.27, r * 0.22, r * 0.1, r * 0.13, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#ffffff";
      for (const sx of [-1, 1]) {
        c.beginPath();
        c.arc(sx * r * 0.27 + r * 0.04, r * 0.17, r * 0.04, 0, Math.PI * 2);
        c.fill();
      }
      // blush + smile
      c.fillStyle = "rgba(255,143,176,0.75)";
      for (const sx of [-1, 1]) {
        c.beginPath();
        c.ellipse(sx * r * 0.43, r * 0.4, r * 0.12, r * 0.07, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = "#d9647d";
      c.lineWidth = r * 0.035;
      c.lineCap = "round";
      c.beginPath();
      c.arc(0, r * 0.4, r * 0.08, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
      // pink bows
      for (const sx of [-1, 1]) bow(c, r * 0.2, sx * r * 0.6, -r * 0.55);
    },
  },
];

const photoCache = new Map<string, HTMLImageElement>();

/** Starts loading every tier photo; resolves when all have loaded (or failed). Browser only. */
export function loadPhotos(): Promise<void> {
  return Promise.all(
    DROP_TIERS.map((t) => {
      let img = photoCache.get(t.photo);
      if (!img) {
        img = new Image();
        img.decoding = "async";
        img.src = t.photo;
        photoCache.set(t.photo, img);
      }
      const el = img;
      return el.complete
        ? Promise.resolve()
        : new Promise<void>((res) => {
            el.addEventListener("load", () => res(), { once: true });
            el.addEventListener("error", () => res(), { once: true });
          });
    }),
  ).then(() => undefined);
}

/** Points for creating a piece of each tier by merging. */
export const MERGE_SCORE = DROP_TIERS.map((_, i) => ((i + 1) * (i + 2)) / 2);
/** Bonus for merging two of the biggest piece (they vanish). */
export const MAX_MERGE_BONUS = 100;

/** Draws one piece (background circle, outline, picture, shine) centered at (x, y), the picture turned by angle. */
export function drawPiece(c: Ctx, tier: number, x: number, y: number, scale = 1, angle = 0) {
  const t = DROP_TIERS[tier];
  const r = t.r * scale;
  c.save();
  c.translate(x, y);
  c.fillStyle = t.bg;
  c.strokeStyle = t.edge;
  c.lineWidth = Math.max(2.5, r * 0.09);
  c.beginPath();
  c.arc(0, 0, r - c.lineWidth / 2, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.save();
  c.beginPath();
  c.arc(0, 0, r - c.lineWidth, 0, Math.PI * 2);
  c.clip();
  c.rotate(angle);
  const img = photoCache.get(t.photo);
  if (img?.complete && img.naturalWidth > 0) {
    const inner = r - c.lineWidth;
    c.drawImage(img, -inner, -inner, inner * 2, inner * 2);
  } else {
    t.draw(c, r);
  }
  c.restore();
  shine(c, r);
  c.restore();
}
