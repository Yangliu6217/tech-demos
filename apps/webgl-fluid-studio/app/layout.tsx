import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "流体流光画布 — WebGL Fluid Studio",
  description:
    "单用户 WebGL 流体画布：拖动泼墨、切换欧泊 / 极光 / 水墨 / 霓虹色盘，并导出 PNG 壁纸。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full overflow-hidden bg-[#07060c] font-sans text-white">
        {children}
      </body>
    </html>
  );
}
