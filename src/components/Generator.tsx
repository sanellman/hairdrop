"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ChekiCard, { type Particle } from "./ChekiCard";
import HairAvatar from "./HairAvatar";
import {
  HAIRSTYLES,
  LENGTH_LABEL,
  randomLook,
  sampleLook,
  type Hairstyle,
  type Length,
  type Look,
} from "@/lib/hair";

const FILTERS: (Length | "all")[] = ["all", "short", "medium", "long"];
const HISTORY_MAX = 10;
/** The "all hairstyles" gallery at the bottom of the page; hidden for now. */
const SHOW_GALLERY = false;
const ROLL_MS = 1100;
const PARTICLE_CHARS = ["♡", "♥", "★", "✦", "✿", "♪"];
const PARTICLE_COLORS = ["#ff6b9a", "#ff9ecb", "#ffd166", "#b28dff", "#7ec8ff", "#ff8a65"];

function makeBurst(): Particle[] {
  return Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 150 + Math.random() * 90;
    return {
      id: i,
      char: PARTICLE_CHARS[i % PARTICLE_CHARS.length],
      color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      rot: Math.random() * 360 - 180,
      size: 14 + Math.random() * 14,
      delay: Math.random() * 120,
    };
  });
}

export default function Generator() {
  const [look, setLook] = useState<Look | null>(null);
  const [tilt, setTilt] = useState(0);
  const [count, setCount] = useState(0);
  const [history, setHistory] = useState<Look[]>([]);
  const [filter, setFilter] = useState<Length | "all">("all");

  const [rolling, setRolling] = useState(false);
  const [preview, setPreview] = useState<Look | null>(null);
  const [burst, setBurst] = useState<Particle[]>([]);
  const [flash, setFlash] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  const shoot = (forceStyle?: Hairstyle) => {
    if (rolling) return;
    const no = count + 1;
    const next = randomLook(no, filter, look, forceStyle);
    setCount(no);

    const finish = () => {
      setRolling(false);
      setPreview(null);
      setLook(next);
      setTilt(Math.round((Math.random() * 6 - 3) * 10) / 10);
      setHistory((h) => [next, ...h].slice(0, HISTORY_MAX));
      setBurst(makeBurst());
      setFlash((f) => f + 1);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    // Slot-machine shuffle: flicker through random looks, slowing down before the shutter fires.
    setRolling(true);
    let t = 0;
    let step = 60;
    while (t + step < ROLL_MS) {
      t += step;
      timers.current.push(window.setTimeout(() => setPreview(randomLook(no, filter, look, forceStyle)), t));
      step = Math.round(step * 1.13);
    }
    timers.current.push(window.setTimeout(finish, ROLL_MS));
  };

  const rows: { label: string; value?: string; sub?: string }[] = [
    { label: "ทรงผม", value: look?.style.th, sub: look?.style.ja },
    { label: "ความยาวผม", value: look ? LENGTH_LABEL[look.length] : undefined },
  ];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-10">
      {flash > 0 && <div key={flash} className="cheki-flash pointer-events-none fixed inset-0 z-50 bg-white" />}
      <header className="mb-8 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG logo */}
        <img src="/logo.svg" alt="" width={72} height={72} className="logo-bounce mx-auto mb-3 drop-shadow-[0_6px_12px_rgba(255,107,154,0.35)]" />
        <p className="font-jp text-sm tracking-[0.3em] text-[#e46f9b]">今日はどの髪型？</p>
        <h1 className="mt-1 text-3xl font-semibold text-[#5b3a4b] sm:text-4xl">ทรงไหนดีน้า~ ♡</h1>
        <p className="mt-2 text-[#a17f8f]">กดถ่ายเชกิ แล้วดูว่าวันนี้น้องจะได้ทำผมทรงไหน</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="flex min-w-0 justify-center">
          <ChekiCard look={rolling ? (preview ?? look) : look} tilt={tilt} rolling={rolling} burst={burst} />
        </div>

        <section className="flex min-w-0 flex-col gap-6">
          <button
            onClick={() => shoot()}
            disabled={rolling}
            className="group disabled:cursor-wait disabled:opacity-80 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff6b9a] to-[#ff9a8b] py-4 text-lg font-semibold text-white shadow-[0_8px_20px_-6px_rgba(255,107,154,0.7)] transition active:scale-[0.97] hover:brightness-105"
          >
            <span className={`transition group-hover:rotate-12 ${rolling ? "cheki-wiggle" : ""}`}>📸</span>
            {rolling ? "กำลังสุ่ม..." : look ? "สุ่มอีกครั้ง" : "สุ่มทรงผม!"}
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
                <li key={r.label} className="flex items-center gap-3 py-2.5">
                  <span className="w-24 shrink-0 text-sm text-[#a17f8f]">{r.label}</span>
                  <span className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="truncate text-[#5b3a4b]">{r.value ?? "—"}</span>
                    {r.sub && <span className="font-jp truncate text-xs text-[#c9a3b5]">{r.sub}</span>}
                  </span>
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

      {SHOW_GALLERY && (
        <section className="mt-12">
          <h2 className="mb-1 text-lg font-medium text-[#5b3a4b]">ตัวอย่างทรงผมทั้งหมด ({HAIRSTYLES.length} แบบ)</h2>
          <p className="mb-4 text-sm text-[#a17f8f]">กดที่ทรงไหนก็ได้ เพื่อถ่ายเชกิทรงนั้น (ความยาวผมจะเป็นตามที่เลือกไว้ ถ้าทรงนั้นทำได้)</p>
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
                  {h.lengths.map((l) => LENGTH_LABEL[l]).join(" · ")}
                </span>
              </div>
              <p className="font-hand mt-2 text-[15px] leading-tight text-[#5b3a4b]">{h.th}</p>
              <p className="font-jp text-xs text-[#c9a3b5]">{h.ja}</p>
            </button>
          ))}
        </div>
      </section>
      )}
    </main>
  );
}
