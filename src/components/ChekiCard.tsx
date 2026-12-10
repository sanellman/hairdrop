import type { CSSProperties } from "react";
import HairAvatar from "./HairAvatar";
import type { Look } from "@/lib/hair";

export default function ChekiCard({ look, tilt = 0 }: { look: Look | null; tilt?: number }) {
  return (
    <div
      key={look?.no ?? "empty"}
      className="cheki-eject w-[300px] max-w-full rounded-[6px] bg-white px-[18px] pt-[20px] pb-4 shadow-[0_12px_30px_-8px_rgba(214,76,128,0.35),0_2px_6px_rgba(0,0,0,0.08)]"
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
    >
      <div className="relative aspect-[200/240] w-full overflow-hidden rounded-[2px] bg-[#f3efe6]">
        {look ? (
          <>
            <HairAvatar look={look} />
            <div className="cheki-develop pointer-events-none absolute inset-0 bg-[#efe9dc]" />
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#c9b9a6]">
            <span className="text-5xl">📷</span>
            <span className="font-hand text-lg">กดปุ่มเพื่อถ่ายเชกิ!</span>
          </div>
        )}
      </div>

      <div className="font-hand mt-3 min-h-[64px] text-center text-[#5b4450]">
        {look ? (
          <>
            <p className="text-[22px] leading-tight">{look.style.th}</p>
            <p className="font-jp text-[13px] text-[#c2869f]">
              {look.style.ja} × {look.bangs.ja}
            </p>
            <div className="mt-1 flex justify-between text-[11px] text-[#b9a2ad]">
              <span>No.{String(look.no).padStart(4, "0")}</span>
              <span>{look.date}</span>
            </div>
          </>
        ) : (
          <p className="pt-4 text-[#d2c3cb]">♡ Hair Cheki ♡</p>
        )}
      </div>
    </div>
  );
}
