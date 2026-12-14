import type { Metadata } from "next";
import HairDropGame from "@/components/HairDropGame";

export const metadata: Metadata = {
  title: "ดรอปกิ๊บ ♡ เกมรวมรูปน้อง",
  description: "ปล่อยรูปน้องลงโหล รูปเดียวกันชนกันจะรวมร่าง รวมให้ถึงรูปใหญ่สุด",
};

export default function GamePage() {
  return <HairDropGame />;
}
