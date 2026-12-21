"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { MANUAL_ITEMS } from "@/lib/checks/manual-items";
import { calculateScore, scoreLevel } from "@/lib/checks/scoring";
import {
  CATEGORY_LABELS,
  type CategoryId,
  type CheckItem,
  type CheckReport,
  type CheckStatus,
} from "@/lib/checks/types";
import { buildMarkdownReport } from "@/lib/report-markdown";

const CATEGORY_ORDER: CategoryId[] = ["security", "seo", "experience", "conversion"];

function storageKey(finalUrl: string): string {
  try {
    const u = new URL(finalUrl);
    return `vlc-manual:${u.origin}${u.pathname.replace(/\/$/, "")}`;
  } catch {
    return `vlc-manual:${finalUrl}`;
  }
}

function loadChecked(key: string): Set<string> {
  try {
    const saved = localStorage.getItem(key);
    return saved ? new Set(JSON.parse(saved) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

// ReportView 仅在客户端拿到检测结果后挂载,每次新检测都会重新挂载,
// 因此可以在初始化时直接同步读取 localStorage。
function useManualChecklist(finalUrl: string) {
  const key = storageKey(finalUrl);
  const [checked, setChecked] = useState<Set<string>>(() => loadChecked(key));

  const toggle = (id: string, value: boolean) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (value) next.add(id);
      else next.delete(id);
      try {
        localStorage.setItem(key, JSON.stringify([...next]));
      } catch {
        // 隐私模式等场景下忽略存储失败
      }
      return next;
    });
  };

  return { checked, toggle };
}

const STATUS_META: Record<CheckStatus, { label: string; dot: string; text: string }> = {
  pass: { label: "通过", dot: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
  warn: { label: "警告", dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
  fail: { label: "失败", dot: "bg-red-500", text: "text-red-600 dark:text-red-400" },
};

function StatusIcon({ status }: { status: CheckStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`mt-1 inline-flex size-2.5 shrink-0 rounded-full ${meta.dot}`}
      aria-label={meta.label}
    />
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const level = scoreLevel(score);
  const stroke =
    level.tone === "good" ? "stroke-emerald-500" : level.tone === "mid" ? "stroke-amber-500" : "stroke-red-500";
  return (
    <div className="relative size-32 shrink-0">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="8" className="stroke-muted" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
          className={`${stroke} transition-[stroke-dashoffset] duration-700 ease-out`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold tabular-nums tracking-tight">{score}</span>
        <span className="text-[10px] text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

function AutoItemRow({ item }: { item: CheckItem }) {
  const meta = STATUS_META[item.status];
  return (
    <li className="flex gap-3 py-3">
      <StatusIcon status={item.status} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium leading-tight">{item.label}</span>
          <span className={`text-xs font-medium ${meta.text}`}>{meta.label}</span>
        </div>
        <p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">{item.evidence}</p>
        {item.tip && (
          <p className="mt-1.5 rounded-md bg-muted/60 px-2.5 py-1.5 text-xs leading-relaxed text-foreground/80">
            💡 {item.tip}
          </p>
        )}
      </div>
    </li>
  );
}

export function ReportView({ report }: { report: CheckReport }) {
  const { checked, toggle } = useManualChecklist(report.finalUrl);
  const summary = useMemo(() => calculateScore(report.items, checked), [report.items, checked]);
  const level = scoreLevel(summary.score);

  const copyMarkdown = async () => {
    const markdown = buildMarkdownReport(report, checked);
    try {
      await navigator.clipboard.writeText(markdown);
      toast.success("Markdown 体检报告已复制到剪贴板");
    } catch {
      toast.error("复制失败,请检查浏览器剪贴板权限");
    }
  };

  return (
    <section className="mt-10 space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <ScoreRing score={summary.score} />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="text-lg font-semibold">{level.label}</h2>
              <Badge variant="outline" className="font-mono text-[10px]">
                {new URL(report.finalUrl).host}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              检测耗时 {(report.durationMs / 1000).toFixed(1)}s ·{" "}
              {new Date(report.checkedAt).toLocaleString("zh-CN")}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs sm:justify-start">
              <span className="text-emerald-600 dark:text-emerald-400">✓ 通过 {summary.passCount}</span>
              <span className="text-amber-600 dark:text-amber-400">△ 警告 {summary.warnCount}</span>
              <span className="text-red-600 dark:text-red-400">✕ 失败 {summary.failCount}</span>
              <span className="text-muted-foreground">☐ 人工待办 {summary.manualTodoCount}</span>
            </div>
            <div className="mt-4 flex justify-center sm:justify-start">
              <Button size="sm" variant="outline" onClick={copyMarkdown}>
                复制 Markdown 体检报告
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {CATEGORY_ORDER.map((category) => {
        const autoItems = report.items.filter((i) => i.category === category);
        const manualItems = MANUAL_ITEMS.filter((i) => i.category === category);
        if (autoItems.length === 0 && manualItems.length === 0) return null;
        return (
          <Card key={category} size="sm">
            <CardContent>
              <h3 className="text-sm font-semibold tracking-tight">
                {CATEGORY_LABELS[category]}
              </h3>
              <ul className="mt-1 divide-y divide-border/60">
                {autoItems.map((item) => (
                  <AutoItemRow key={item.id} item={item} />
                ))}
                {manualItems.map((item) => {
                  const done = checked.has(item.id);
                  return (
                    <li key={item.id} className="py-3">
                      <label className="group/field flex cursor-pointer gap-3">
                        <Checkbox
                          checked={done}
                          onCheckedChange={(value) => toggle(item.id, value === true)}
                          className="mt-0.5"
                          aria-label={item.label}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm font-medium leading-tight ${done ? "text-muted-foreground line-through" : ""}`}
                            >
                              {item.label}
                            </span>
                            <span className="text-xs text-muted-foreground">人工确认</span>
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        );
      })}

      <p className="text-center text-[11px] leading-relaxed text-muted-foreground/70">
        自动检测仅基于初始 HTML 与抽样请求,不代表完整审计。勾选人工项会实时更新总分,
        勾选状态按网址保存在本机浏览器中。
      </p>
    </section>
  );
}
