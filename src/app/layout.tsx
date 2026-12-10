import type { Metadata } from "next";
import { Itim, Mitr, Yomogi } from "next/font/google";
import "./globals.css";

const mitr = Mitr({ variable: "--font-mitr", subsets: ["thai", "latin"], weight: ["300", "400", "500"] });
const itim = Itim({ variable: "--font-itim", subsets: ["thai", "latin"], weight: "400" });
const yomogi = Yomogi({ variable: "--font-yomogi", subsets: ["latin"], weight: "400", preload: false });

export const metadata: Metadata = {
  title: "สุ่มทรงผมผู้หญิง | Hair Cheki",
  description: "สุ่มทรงผมผู้หญิงแบบเชกิ: ทรงผม หน้าม้า สีผม และเครื่องประดับ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${mitr.variable} ${itim.variable} ${yomogi.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
