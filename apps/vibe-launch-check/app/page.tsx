"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReportView } from "@/components/report-view";
import { ScanProgress } from "@/components/scan-progress";
import type { CheckReport } from "@/lib/checks/types";

const SAMPLE_URLS = ["https://example.com", "https://nextjs.org"];

type Phase = "idle" | "loading" | "done";

export default function Home() {
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [report, setReport] = useState<CheckReport | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const runCheck = useCallback(async (target: string) => {
    const trimmed = target.trim();
    if (!trimmed) {
      toast.warning("请先输入要检测的网址");
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setPhase("loading");
    setReport(null);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
        signal: controller.signal,
      });
      const data = (await res.json()) as CheckReport & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "检测失败,请稍后重试");
      }
      setReport(data);
      setPhase("done");
    } catch (e) {
      if (controller.signal.aborted) return;
      setPhase("idle");
      toast.error(e instanceof Error ? e.message : "检测失败,请稍后重试");
    }
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  const loading = phase === "loading";

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-14 sm:px-6 sm:pt-20">
      <header className="text-center">
        <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary text-xl text-primary-foreground shadow-sm">
          ✓
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          上线前自检
        </h1>
        <p className="mx-auto mt-3 max-w-md text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
          Vibe coding 做完的网站,先别急着发。输入网址,30 秒跑完
          19 项上线前体检:安全、SEO、体验、转化,一个都不漏。
        </p>
      </header>

      <form
        className="mx-auto mt-8 flex max-w-xl gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          runCheck(url);
        }}
      >
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-site.com"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          disabled={loading}
          className="h-11 flex-1 text-base shadow-sm"
          aria-label="要检测的网址"
        />
        <Button type="submit" size="lg" className="h-11 px-5" disabled={loading}>
          {loading ? "体检中…" : "开始体检"}
        </Button>
      </form>

      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span>试试:</span>
        {SAMPLE_URLS.map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={loading}
            onClick={() => {
              setUrl(sample);
              runCheck(sample);
            }}
            className="rounded-full border border-border bg-card px-3 py-1 font-mono text-[11px] text-foreground/80 transition-colors hover:bg-muted disabled:opacity-50"
          >
            {sample.replace(/^https:\/\//, "")}
          </button>
        ))}
      </div>

      {phase === "loading" && <ScanProgress />}
      {phase === "done" && report && <ReportView report={report} />}

      {phase === "idle" && (
        <p className="mt-16 text-center text-xs leading-relaxed text-muted-foreground/70">
          纯服务端检测,不执行目标页面的 JS · 服务端不存储任何数据,人工清单仅保存在本机浏览器
          <br />
          灵感来自 vibe coding 社区的「上线前 20 条检查清单」
        </p>
      )}
    </main>
  );
}
