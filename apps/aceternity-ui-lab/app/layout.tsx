import type { Metadata } from "next";
import { Geist_Mono, Noto_Sans_SC } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const notoSans = Noto_Sans_SC({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aceternity UI 动效组件试玩台",
  description:
    "单用户试玩台：切换聚光灯、3D 卡片、光束背景、文字生成、浮动导航与发光边框，实时调参并复制用法。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${notoSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-dvh flex-col bg-background text-foreground lg:h-dvh lg:overflow-hidden">
        {children}
        <Toaster position="top-center" theme="dark" />
      </body>
    </html>
  );
}
