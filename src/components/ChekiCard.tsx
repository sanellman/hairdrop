"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import HairAvatar from "./HairAvatar";
import { LENGTH_LABEL, type Look } from "@/lib/hair";

export type Particle = { id: number; char: string; color: string; dx: number; dy: number; rot: number; size: number; delay: number };

type Props = {
  look: Look | null;
  tilt?: number;
  /** True while the slot-machine shuffle is running: the card shakes and the picture flickers through looks. */
  rolling?: boolean;
  /** Hearts and stars that burst out when the final photo lands. */
  burst?: Particle[];
};

export default function ChekiCard({ look, tilt = 0, rolling = false, burst = [] }: Props) {
  const wrap = useRef<HTMLDivElement>(null);

  // 3D tilt + glare that follow the pointer, like holding a real cheki in your hand.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = wrap.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 22}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 22}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
    el.style.setProperty("--glare", "1");
  };
  const onLeave = () => {
    const el = wrap.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--glare", "0");
  };

  const cardKey = rolling ? "rolling" : (look?.no ?? "empty");

  return (
    <div ref={wrap} className="cheki-stage relative" onPointerMove={onMove} onPointerLeave={onLeave}>
      {rolling && (
        <p className="cheki-cheese font-jp pointer-events-none absolute -top-9 left-1/2 z-20 whitespace-nowrap rounded-full bg-white px-4 py-1 text-sm text-[#e46f9b] shadow-md">
          はい、チーズ！📸
        </p>
      )}

      <div className="cheki-hover">
        <div
          key={cardKey}
          className={`relative w-[300px] max-w-full rounded-[6px] bg-white px-[18px] pt-[20px] pb-4 shadow-[0_12px_30px_-8px_rgba(214,76,128,0.35),0_2px_6px_rgba(0,0,0,0.08)] ${
            rolling ? "cheki-shake" : look ? "cheki-eject" : "cheki-idle"
          }`}
          style={{ "--tilt": `${tilt}deg` } as CSSProperties}
        >
          <div className="relative aspect-[200/240] w-full overflow-hidden rounded-[2px] bg-[#f3efe6]">
            {look ? (
              <>
                <HairAvatar look={look} />
                {rolling ? (
                  <div className="cheki-scan pointer-events-none absolute inset-0" />
                ) : (
                  <div className="cheki-develop pointer-events-none absolute inset-0 bg-[#efe9dc]" />
                )}
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-[#c9b9a6]">
                <span className="text-5xl">📷</span>
                <span className="font-hand text-lg">กดปุ่มเพื่อถ่ายเชกิ!</span>
              </div>
            )}
          </div>

          <div className="font-hand mt-3 min-h-[64px] text-center text-[#5b4450]">
            {look && !rolling ? (
              <>
                <p className="text-[22px] leading-tight">{look.style.th}</p>
                <p className="font-jp text-[13px] text-[#c2869f]">
                  {look.style.ja} · ผม{LENGTH_LABEL[look.length]}
                </p>
                <div className="mt-1 flex justify-between text-[11px] text-[#b9a2ad]">
                  <span>No.{String(look.no).padStart(4, "0")}</span>
                  <span>{look.date}</span>
                </div>
              </>
            ) : rolling ? (
              <p className="cheki-dots pt-4 text-[#d2a3b9]">กำลังสุ่ม</p>
            ) : (
              <p className="pt-4 text-[#d2c3cb]">♡ Hair Cheki ♡</p>
            )}
          </div>

          {/* Shiny glare that follows the pointer. */}
          <div className="cheki-glare pointer-events-none absolute inset-0 rounded-[6px]" />
        </div>
      </div>

      {!rolling && burst.length > 0 && (
        <div key={look?.no} className="pointer-events-none absolute inset-0 z-10">
          {burst.map((p) => (
            <span
              key={p.id}
              className="cheki-particle absolute top-1/2 left-1/2"
              style={
                {
                  color: p.color,
                  fontSize: p.size,
                  "--dx": `${p.dx}px`,
                  "--dy": `${p.dy}px`,
                  "--rot": `${p.rot}deg`,
                  animationDelay: `${p.delay}ms`,
                } as CSSProperties
              }
            >
              {p.char}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
