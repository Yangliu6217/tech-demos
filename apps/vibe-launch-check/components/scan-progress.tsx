"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

const STAGES = [
  "正在抓取页面 HTML…",
  "扫描 API 密钥与敏感信息…",
  "检查 SEO 标签与分享卡片…",
  "验证 robots.txt / sitemap / favicon…",
  "抽查链接可用性与 404 页面…",
  "汇总评分,生成报告…",
];

/**
 * 检测是单个服务端请求,这里用阶段文案 + 渐近进度条
 * 给用户明确的等待反馈(最高推进到 92%,完成时组件整体卸载)。
 */
export function ScanProgress() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setElapsed((v) => v + 200), 200);
    return () => clearInterval(timer);
  }, []);

  const value = Math.min(92, Math.round(100 * (1 - Math.exp(-elapsed / 7000))));
  const stage = STAGES[Math.min(STAGES.length - 1, Math.floor(elapsed / 2500))];

  return (
    <section className="mx-auto mt-12 max-w-xl" aria-live="polite">
      <Progress value={value} aria-label="检测进度" />
      <p className="mt-3 text-center text-sm text-muted-foreground">{stage}</p>
      <div className="mt-8 space-y-3">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    </section>
  );
}
