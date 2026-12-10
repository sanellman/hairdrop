"use client";

import Image from "next/image";
import { useState } from "react";
import ChekiCard from "./ChekiCard";
import HairAvatar from "./HairAvatar";
import {
  HAIRSTYLES,
  LENGTH_LABEL,
  randomLook,
  sampleLook,
  type Hairstyle,
  type Length,
  type LockKey,
  type Look,
} from "@/lib/hair";

const FILTERS: (Length | "all")[] = ["all", "short", "medium", "long"];
const HISTORY_MAX = 10;

export default function Generator() {
  const [look, setLook] = useState<Look | null>(null);
  const [tilt, setTilt] = useState(0);
  const [count, setCount] = useState(0);
  const [history, setHistory] = useState<Look[]>([]);
  const [filter, setFilter] = useState<Length | "all">("all");
  const [locks, setLocks] = useState<Record<LockKey, boolean>>({
    style: false,
    bangs: false,
    color: false,
    accessory: false,
  });

  const shoot = (forceStyle?: Hairstyle) => {
    const no = count + 1;
    const next = randomLook(no, filter, look, locks, forceStyle);
    setCount(no);
    setLook(next);
    setTilt(Math.round((Math.random() * 6 - 3) * 10) / 10);
    setHistory((h) => [next, ...h].slice(0, HISTORY_MAX));
  };

  const toggleLock = (k: LockKey) => setLocks((l) => ({ ...l, [k]: !l[k] }));

  const rows: { key: LockKey; label: string; value?: string; sub?: string; swatch?: string }[] = [
    { key: "style", label: "ทรงผม", value: look?.style.th, sub: look?.style.ja },
    { key: "bangs", label: "หน้าม้า", value: look?.bangs.th, sub: look?.bangs.ja },
    { key: "color", label: "สีผม", value: look?.color.th, sub: look?.color.ja, swatch: look?.color.hex },
    {
      key: "accessory",
      label: "เครื่องประดับ",
      value: look?.accessory.th,
      sub: look?.accessory.ja,
      swatch: look && look.accessory.id !== "none" ? look.accent : undefined,
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-10">
      <header className="mb-8 text-center">
        <p className="font-jp text-sm tracking-[0.3em] text-[#e46f9b]">ランダムヘア・チェキ</p>
        <h1 className="mt-1 text-3xl font-semibold text-[#5b3a4b] sm:text-4xl">สุ่มทรงผมผู้หญิง</h1>
        <p className="mt-2 text-[#a17f8f]">กดถ่ายเชกิ แล้วดูว่าวันนี้จะได้ทรงไหน ♡</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="flex min-w-0 justify-center">
          <ChekiCard look={look} tilt={tilt} />
        </div>

        <section className="flex min-w-0 flex-col gap-6">
          <button
            onClick={() => shoot()}
            className="group flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff6b9a] to-[#ff9a8b] py-4 text-lg font-semibold text-white shadow-[0_8px_20px_-6px_rgba(255,107,154,0.7)] transition active:scale-[0.97] hover:brightness-105"
          >
            <span className="transition group-hover:rotate-12">📸</span>
            {look ? "สุ่มอีกครั้ง" : "สุ่มทรงผม!"}
          </button>
          <div>
            <h2 className="mb-2 text-sm text-[#a17f8f]">ความยาวผม</h2>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full border px-4 py-1.5 text-sm transition ${
                    filter === f
                      ? "border-[#ff6b9a] bg-[#ff6b9a] text-white"
                      : "border-[#f5c4d6] bg-white text-[#8a6577] hover:border-[#ff9ebd]"
                  }`}
                >
                  {f === "all" ? "ทั้งหมด" : LENGTH_LABEL[f]}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-[#f7d6e2]">
            <ul className="divide-y divide-[#fbe6ee]">
              {rows.map((r) => (
                <li key={r.key} className="flex items-center gap-3 py-2.5">
                  <span className="w-24 shrink-0 text-sm text-[#a17f8f]">{r.label}</span>
                  <span className="flex min-w-0 flex-1 items-center gap-2">
                    {r.swatch && (
                      <span
                        className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/10"
                        style={{ background: r.swatch }}
                      />
                    )}
                    <span className="truncate text-[#5b3a4b]">{r.value ?? "—"}</span>
                    {r.sub && <span className="font-jp truncate text-xs text-[#c9a3b5]">{r.sub}</span>}
                  </span>
                  <button
                    onClick={() => toggleLock(r.key)}
                    disabled={!look}
                    title={locks[r.key] ? "ปลดล็อก" : "ล็อกค่านี้ไว้ตอนสุ่มครั้งต่อไป"}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs transition disabled:opacity-40 ${
                      locks[r.key] ? "bg-[#5b3a4b] text-white" : "bg-[#fdeef4] text-[#b07a93] hover:bg-[#fbdde9]"
                    }`}
                  >
                    {locks[r.key] ? "🔒 ล็อก" : "🔓 สุ่ม"}
                  </button>
                </li>
              ))}
            </ul>
            {look && <p className="mt-3 text-sm text-[#8a6577]">💬 {look.style.desc}</p>}
            {look?.style.photo && (
              <div className="mt-4">
                <p className="mb-2 text-sm text-[#a17f8f]">รูปตัวอย่างจริง</p>
                <div className="relative aspect-[3/4] w-40 overflow-hidden rounded-xl ring-1 ring-[#f3dbe5]">
                  <Image src={look.style.photo} alt={look.style.th} fill sizes="160px" className="object-cover" />
                </div>
              </div>
            )}
          </div>

        </section>
      </div>

      {history.length > 1 && (
        <section className="mt-12">
          <h2 className="mb-3 text-sm text-[#a17f8f]">เชกิที่ถ่ายไปแล้ว</h2>
          <div className="flex gap-3 overflow-x-auto pb-3">
            {history.slice(1).map((h) => (
              <button
                key={h.no}
                onClick={() => setLook(h)}
                className="w-[92px] shrink-0 rounded-[4px] bg-white p-1.5 pb-2 shadow-sm ring-1 ring-[#f3dbe5] transition hover:-translate-y-1"
                title={h.style.th}
              >
                <div className="aspect-[200/240] overflow-hidden rounded-[2px]">
                  <HairAvatar look={h} />
                </div>
                <p className="font-hand mt-1 truncate text-xs text-[#6d5060]">{h.style.th}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="mb-1 text-lg font-medium text-[#5b3a4b]">ตัวอย่างทรงผมทั้งหมด ({HAIRSTYLES.length} แบบ)</h2>
        <p className="mb-4 text-sm text-[#a17f8f]">กดที่ทรงไหนก็ได้ เพื่อถ่ายเชกิทรงนั้น (หน้าม้า สีผม และเครื่องประดับยังสุ่มเหมือนเดิม)</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
          {HAIRSTYLES.map((h, i) => (
            <button
              key={h.id}
              onClick={() => {
                shoot(h);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`rounded-md bg-white p-2 pb-3 text-left shadow-sm ring-1 transition hover:-translate-y-1 hover:shadow-md ${
                look?.style.id === h.id ? "ring-2 ring-[#ff6b9a]" : "ring-[#f3dbe5]"
              }`}
            >
              <div className="relative aspect-[200/240] overflow-hidden rounded-[3px]">
                {h.photo ? (
                  <Image src={h.photo} alt={h.th} fill sizes="200px" className="object-cover" />
                ) : (
                  <HairAvatar look={sampleLook(h, i)} />
                )}
                <span className="absolute top-1.5 left-1.5 rounded-full bg-white/85 px-2 py-0.5 text-[11px] text-[#b07a93]">
                  {LENGTH_LABEL[h.length]}
                </span>
              </div>
              <p className="font-hand mt-2 text-[15px] leading-tight text-[#5b3a4b]">{h.th}</p>
              <p className="font-jp text-xs text-[#c9a3b5]">{h.ja}</p>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
