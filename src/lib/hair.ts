export type Length = "short" | "medium" | "long";

export type Option = { id: string; th: string; ja: string };

export type Hairstyle = Option & {
  length: Length;
  desc: string;
  /**
   * Optional real reference photo. Put the file in public/hair/ and set e.g. photo: "/hair/bob.jpg".
   * When set, it is shown next to the drawn cheki as "รูปตัวอย่างจริง".
   */
  photo?: string;
};

export type HairColor = Option & { hex: string };

export const LENGTH_LABEL: Record<Length, string> = {
  short: "สั้น",
  medium: "กลาง",
  long: "ยาว",
};

export const HAIRSTYLES: Hairstyle[] = [
  { id: "pixie", th: "พิกซี่คัท", ja: "ベリーショート", length: "short", desc: "สั้นกระชับ เปรี้ยว มั่นใจ ดูแลง่ายสุด ๆ" },
  { id: "bob", th: "บ็อบ", ja: "ボブ", length: "short", desc: "บ็อบระดับคาง ทรงกลมน่ารัก ใส่ได้ทุกลุค" },
  { id: "buns", th: "ดังโงะคู่", ja: "ツインお団子", length: "short", desc: "มวยกลมสองข้าง สดใสแบบไอดอลบนเวที" },
  { id: "bun", th: "มวยผมสูง", ja: "お団子ヘア", length: "medium", desc: "มวยกลมบนหัว เผยลำคอ ดูสะอาดตา" },
  { id: "medium", th: "ผมประบ่า", ja: "ミディアム", length: "medium", desc: "ยาวประบ่า ปลายงุ้มนิด ๆ ละมุนตา" },
  { id: "wolf", th: "วูล์ฟคัท", ja: "ウルフカット", length: "medium", desc: "ซอยเป็นชั้นปลายแตก ลุคเท่ ๆ แบบร็อก" },
  { id: "sidepony", th: "หางม้าข้าง", ja: "サイドポニー", length: "medium", desc: "รวบหางม้าไว้ข้างเดียว ขี้เล่นนิด ๆ" },
  { id: "long", th: "ผมยาวตรง", ja: "ロングストレート", length: "long", desc: "ยาวตรงสลวย เรียบหรูแบบคลาสสิก" },
  { id: "wavy", th: "ผมยาวลอนคลื่น", ja: "ロングウェーブ", length: "long", desc: "ลอนคลื่นพลิ้ว ๆ ดูหวานและมีมิติ" },
  { id: "hime", th: "ฮิเมะคัท", ja: "姫カット", length: "long", desc: "ปอยข้างตัดระดับแก้ม ลุคเจ้าหญิงญี่ปุ่น" },
  { id: "ponytail", th: "หางม้าสูง", ja: "ポニーテール", length: "long", desc: "รวบตึงสูง กระฉับกระเฉง พร้อมเต้น" },
  { id: "twintail", th: "ทวินเทล", ja: "ツインテール", length: "long", desc: "มัดสองข้างสูง ทรงไอดอลตัวแม่" },
  { id: "braids", th: "เปียคู่", ja: "三つ編み", length: "long", desc: "ถักเปียสองข้าง ลุคคุณหนูอ่อนโยน" },
  { id: "halfup", th: "ครึ่งหัว", ja: "ハーフアップ", length: "long", desc: "รวบครึ่งบนเป็นมวยเล็ก ที่เหลือปล่อยยาว" },
];

export const BANGS: Option[] = [
  { id: "patsun", th: "หน้าม้าตรง", ja: "ぱっつん前髪" },
  { id: "seethrough", th: "หน้าม้าซีทรู", ja: "シースルー前髪" },
  { id: "side", th: "หน้าม้าปัดข้าง", ja: "流し前髪" },
  { id: "center", th: "แสกกลาง", ja: "センター分け" },
  { id: "allback", th: "เปิดหน้าผาก", ja: "オールバック" },
];

export const HAIR_COLORS: HairColor[] = [
  { id: "black", th: "ดำ", ja: "黒髪", hex: "#2b2326" },
  { id: "darkbrown", th: "น้ำตาลเข้ม", ja: "ダークブラウン", hex: "#4a3128" },
  { id: "choco", th: "ช็อกโกแลต", ja: "チョコブラウン", hex: "#6b4433" },
  { id: "milktea", th: "ชานม", ja: "ミルクティー", hex: "#c9a27e" },
  { id: "blonde", th: "บลอนด์", ja: "ブロンド", hex: "#ecc978" },
  { id: "ash", th: "เทาแอช", ja: "アッシュグレー", hex: "#8e8a92" },
  { id: "silver", th: "เงิน", ja: "シルバー", hex: "#dcdce6" },
  { id: "pink", th: "ชมพูพาสเทล", ja: "パステルピンク", hex: "#f4a6c0" },
  { id: "lavender", th: "ลาเวนเดอร์", ja: "ラベンダー", hex: "#b8a2e0" },
  { id: "sky", th: "ฟ้า", ja: "スカイブルー", hex: "#8ec5f0" },
  { id: "mint", th: "มิ้นต์", ja: "ミント", hex: "#9fdcc8" },
  { id: "wine", th: "แดงไวน์", ja: "ワインレッド", hex: "#8a2b3d" },
];

export const ACCESSORIES: Option[] = [
  { id: "none", th: "ไม่มี", ja: "なし" },
  { id: "ribbon", th: "โบว์", ja: "リボン" },
  { id: "headband", th: "ที่คาดผม", ja: "カチューシャ" },
  { id: "pins", th: "กิ๊บติดผม", ja: "ヘアピン" },
  { id: "flower", th: "ดอกไม้", ja: "花飾り" },
  { id: "star", th: "กิ๊บดาว", ja: "星ピン" },
  { id: "catears", th: "หูแมว", ja: "ネコミミ" },
];

export const ACCENT_COLORS = ["#ff6b9a", "#ff9ecb", "#7ec8ff", "#ffd166", "#b28dff", "#ff8a65", "#6fdcb4", "#ffffff"];

export const BACKGROUNDS: [string, string][] = [
  ["#ffd6e7", "#fff1f7"],
  ["#d9ecff", "#f3f9ff"],
  ["#e8dcff", "#f8f3ff"],
  ["#d7f5ea", "#f2fffa"],
  ["#fff0c9", "#fffaf0"],
  ["#ffe0d4", "#fff6f2"],
];

export type Look = {
  no: number;
  style: Hairstyle;
  bangs: Option;
  color: HairColor;
  accessory: Option;
  accent: string;
  bg: [string, string];
  date: string;
};

export type LockKey = "style" | "bangs" | "color" | "accessory";

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function randomLook(
  no: number,
  lengthFilter: Length | "all",
  prev: Look | null,
  locks: Record<LockKey, boolean>,
  forceStyle?: Hairstyle,
): Look {
  const pool = lengthFilter === "all" ? HAIRSTYLES : HAIRSTYLES.filter((h) => h.length === lengthFilter);
  // Avoid repeating the same hairstyle twice in a row when possible.
  const fresh = pool.length > 1 && prev ? pool.filter((h) => h.id !== prev.style.id) : pool;

  const d = new Date();
  return {
    no,
    style: forceStyle ?? (locks.style && prev ? prev.style : pick(fresh)),
    bangs: locks.bangs && prev ? prev.bangs : pick(BANGS),
    color: locks.color && prev ? prev.color : pick(HAIR_COLORS),
    accessory: locks.accessory && prev ? prev.accessory : pick(ACCESSORIES),
    accent: locks.accessory && prev ? prev.accent : pick(ACCENT_COLORS),
    bg: pick(BACKGROUNDS),
    date: `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`,
  };
}

/** A fixed, plain look used for the gallery thumbnails (deterministic, so it renders the same on server and client). */
export function sampleLook(style: Hairstyle, i: number): Look {
  return {
    no: 0,
    style,
    bangs: BANGS[0],
    color: HAIR_COLORS[2],
    accessory: ACCESSORIES[0],
    accent: ACCENT_COLORS[0],
    bg: BACKGROUNDS[i % BACKGROUNDS.length],
    date: "",
  };
}

export function shade(hex: string, factor = 0.7): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
