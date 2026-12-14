"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "สุ่มทรงผม", icon: "📸" },
  { href: "/game", label: "เกม", icon: "🎀" },
];

export default function NavMenu() {
  const pathname = usePathname();
  return (
    <nav className="sticky top-0 z-40 flex justify-center px-4 pt-3">
      <div className="flex gap-1 rounded-full bg-white/85 p-1 shadow-sm ring-1 ring-[#f7d6e2] backdrop-blur">
        {ITEMS.map((it) => {
          const active = pathname === it.href;
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm transition ${
                active ? "bg-[#ff6b9a] text-white shadow-sm" : "text-[#8a6577] hover:bg-[#fdeef4]"
              }`}
            >
              <span>{it.icon}</span>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
