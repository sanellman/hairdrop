export type Length = "short" | "medium" | "long";

/**
 * A way to wear the model's hair. The cut itself (black hair, blunt ぱっつん bangs, face-framing side locks)
 * never changes: only how it is tied or styled.
 */
export type Hairstyle = {
  id: string;
  th: string;
  ja: string;
  /** Hair lengths this style can be done with. */
  lengths: Length[];
  desc: string;
  /**
   * Optional real reference photo. Put the file in public/hair/ and set e.g. photo: "/hair/twintail.jpg".
   * When set, it is shown next to the drawn cheki as "รูปตัวอย่างจริง".
   */
  photo?: string;
};

export const LENGTH_LABEL: Record<Length, string> = {
  short: "สั้น",
  medium: "กลาง",
  long: "ยาว",
};

const ALL: Length[] = ["short", "medium", "long"];
const ML: Length[] = ["medium", "long"];
const SM: Length[] = ["short", "medium"];
const L: Length[] = ["long"];

export const HAIRSTYLES: Hairstyle[] = [
  { id: "down", th: "ปล่อยผม", ja: "おろしヘア", lengths: ALL, desc: "ปล่อยผมตรงสลวย โชว์หน้าม้าบล็อกเต็ม ๆ ลุคตุ๊กตา" },
  { id: "twintail", th: "ทวินเทล", ja: "ツインテール", lengths: ALL, desc: "มัดสูงสองข้าง ทรงไอดอลตัวแม่บนเวที" },
  { id: "lowtwin", th: "ทวินเทลต่ำ", ja: "おさげツイン", lengths: ML, desc: "มัดต่ำสองข้างใต้หู ดูอ่อนโยนแบบเด็กดี" },
  { id: "ponytail", th: "หางม้า", ja: "ポニーテール", lengths: ALL, desc: "รวบตึงสูง กระฉับกระเฉง พร้อมเต้น" },
  { id: "sidepony", th: "หางม้าข้าง", ja: "サイドポニー", lengths: ML, desc: "รวบหางม้าไว้ข้างเดียว ขี้เล่นนิด ๆ" },
  { id: "halfup", th: "ฮาล์ฟอัพ", ja: "ハーフアップ", lengths: ALL, desc: "รวบครึ่งบนเป็นจุกเล็ก ที่เหลือปล่อยยาว" },
  { id: "buns", th: "ดังโงะคู่", ja: "ツインお団子", lengths: ALL, desc: "มวยกลมสองข้าง สดใสเหมือนหูหมีน้อย" },
  { id: "bun", th: "มวยสูง", ja: "お団子ヘア", lengths: ML, desc: "มวยกลมบนหัว เผยลำคอ ดูสะอาดตา" },
  { id: "braids", th: "เปียคู่", ja: "三つ編み", lengths: ML, desc: "ถักเปียสองข้าง ลุคคุณหนูอ่อนโยน" },
  { id: "wavy", th: "ม้วนลอน", ja: "巻き髪", lengths: ML, desc: "ม้วนปลายเป็นลอนคลื่น ดูหวานและมีมิติ" },
  { id: "innercurl", th: "งุ้มปลายเข้า", ja: "内巻き", lengths: SM, desc: "ไดร์ปลายงุ้มเข้าหาคอ กลมมนน่ารักแบบสาวออฟฟิศ" },
  { id: "outflip", th: "ปลายงอนออก", ja: "外ハネ", lengths: SM, desc: "ปลายผมดีดออกด้านนอก ดูสดใสซน ๆ" },
  { id: "tuck", th: "ทัดหู", ja: "耳かけ", lengths: ALL, desc: "ทัดผมข้างหนึ่งไว้หลังหู ติดกิ๊บดำ ดูเรียบร้อย" },
  { id: "halftwin", th: "ฮาล์ฟทวิน", ja: "ハーフツイン", lengths: ALL, desc: "มัดจุกเล็กสองข้างด้านบน ที่เหลือปล่อย" },
  { id: "halfbuns", th: "ดังโงะครึ่งหัว", ja: "ハーフお団子", lengths: ALL, desc: "มวยจิ๋วสองข้างแบบหูแมว ผมด้านล่างปล่อยสบาย ๆ" },
  { id: "sidebun", th: "มวยข้าง", ja: "サイドお団子", lengths: ALL, desc: "มวยกลมข้างเดียว เก๋ไม่ซ้ำใคร" },
  { id: "crownbraid", th: "เปียคาดผม", ja: "編み込みカチューシャ", lengths: ALL, desc: "ถักเปียคาดเหนือหน้าม้าเหมือนที่คาดผม" },
  { id: "lowbun", th: "มวยต่ำ", ja: "シニヨン", lengths: ML, desc: "เก็บมวยต่ำที่ท้ายทอย ลุคคุณหนูออกงาน" },
  { id: "lowpony", th: "หางม้าต่ำพาดไหล่", ja: "ローポニー", lengths: ML, desc: "รวบต่ำแล้วปัดมาไว้ด้านหน้าไหล่ ดูละมุน" },
  { id: "sideswept", th: "ปัดผมข้างเดียว", ja: "片側寄せ", lengths: ML, desc: "ปัดผมทั้งหมดไปไว้ไหล่ข้างเดียว ติดโบว์อีกฝั่ง" },
  { id: "bubbletwin", th: "ทวินเทลบับเบิ้ล", ja: "バブルツイン", lengths: ML, desc: "ทวินเทลรัดเป็นช่วง ๆ เหมือนลูกโป่ง" },
  { id: "curltwin", th: "ทวินเทลม้วนลอน", ja: "巻きツインテ", lengths: L, desc: "ทวินเทลสูงม้วนปลายเป็นเกลียว ตัวแม่สายหวาน" },
  { id: "bubblepony", th: "หางม้าบับเบิ้ล", ja: "バブルポニー", lengths: L, desc: "หางม้ารัดเป็นช่วง ๆ ยาวพลิ้ว เวลาเต้นเด้งดึ๋ง" },
  { id: "sidebraid", th: "เปียข้างเดียว", ja: "サイド三つ編み", lengths: L, desc: "ถักเปียเดียวพาดไหล่ ลุคสาวชนบทน่ารัก" },
];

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
  length: Length;
  bg: [string, string];
  date: string;
};

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function randomLook(
  no: number,
  lengthFilter: Length | "all",
  prev: Look | null,
  forceStyle?: Hairstyle,
): Look {
  let style: Hairstyle;
  let length: Length;
  if (forceStyle) {
    style = forceStyle;
    length =
      lengthFilter !== "all" && style.lengths.includes(lengthFilter) ? lengthFilter : pick(style.lengths);
  } else {
    // Every (style, length) pair the filter allows, so each combination is equally likely.
    const combos = HAIRSTYLES.flatMap((s) =>
      s.lengths.filter((l) => lengthFilter === "all" || l === lengthFilter).map((l) => ({ s, l })),
    );
    // Avoid repeating the same hairstyle twice in a row when possible.
    const fresh = prev ? combos.filter((c) => c.s.id !== prev.style.id) : combos;
    const c = pick(fresh.length ? fresh : combos);
    style = c.s;
    length = c.l;
  }

  const d = new Date();
  return {
    no,
    style,
    length,
    bg: pick(BACKGROUNDS),
    date: `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`,
  };
}

/** A fixed look used for the gallery thumbnails (deterministic, so it renders the same on server and client). */
export function sampleLook(style: Hairstyle, i: number, length?: Length): Look {
  return {
    no: 0,
    style,
    length: length ?? (style.lengths.includes("medium") ? "medium" : style.lengths[0]),
    bg: BACKGROUNDS[i % BACKGROUNDS.length],
    date: "",
  };
}
