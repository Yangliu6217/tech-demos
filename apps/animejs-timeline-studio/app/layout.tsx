import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_SC } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Anime.js 波浪与时间轴编排沙盒",
  description:
    "单用户 Anime.js 演示：网格交错波浪、SVG 描边时间轴、实时参数与一键复制代码。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`dark ${geistSans.variable} ${geistMono.variable} ${notoSansSC.variable} h-full min-w-0 antialiased`}
    >
      <body className="flex min-h-full min-w-0 flex-col overflow-x-clip bg-background font-sans">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
