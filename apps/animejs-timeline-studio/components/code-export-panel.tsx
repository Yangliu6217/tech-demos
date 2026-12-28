"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { generateAnimeSnippet } from "@/lib/codegen";
import type { ChoreographyParams, StudioMode } from "@/lib/constants";

type CodeExportPanelProps = {
  mode: StudioMode;
  params: ChoreographyParams;
  clickIndex: number;
};

export function CodeExportPanel({
  mode,
  params,
  clickIndex,
}: CodeExportPanelProps) {
  const [copied, setCopied] = useState(false);
  const code = useMemo(
    () => generateAnimeSnippet(mode, params, clickIndex),
    [mode, params, clickIndex],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("代码已复制到剪贴板");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("复制失败，请手动选择代码");
    }
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2" data-testid="code-panel">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">导出 Anime.js 代码</h2>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="copy-code"
          onClick={copy}
        >
          {copied ? <Check /> : <Copy />}
          复制代码
        </Button>
      </div>
      <pre className="min-h-40 w-full min-w-0 max-w-full flex-1 overflow-auto rounded-lg bg-black/40 p-3 font-mono text-[11px] leading-5 text-cyan-100/90 ring-1 ring-white/10">
        <code data-testid="exported-code">{code}</code>
      </pre>
    </div>
  );
}
