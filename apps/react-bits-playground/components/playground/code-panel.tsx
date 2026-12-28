"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buildCopyPayload, buildInstallCommand, buildUsageSnippet, type EffectDefinition, type EffectParams } from "@/lib/effects";

type CodePanelProps = {
  effect: EffectDefinition;
  params: EffectParams;
};

export function CodePanel({ effect, params }: CodePanelProps) {
  const install = buildInstallCommand(effect);
  const usage = buildUsageSnippet(effect, params);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(buildCopyPayload(effect, params));
      toast.success("已复制代码");
    } catch {
      toast.error("复制失败，请手动选择代码");
    }
  }

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-foreground">代码片段</h2>
        <Button type="button" size="sm" onClick={copyCode}>
          复制代码
        </Button>
      </div>
      <div className="rounded-xl border border-border bg-black/40 p-3">
        <p className="mb-2 text-[11px] tracking-wide text-muted-foreground uppercase">安装</p>
        <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-5 text-emerald-200/90">{install}</pre>
      </div>
      <div className="min-h-0 flex-1 rounded-xl border border-border bg-black/40 p-3">
        <p className="mb-2 text-[11px] tracking-wide text-muted-foreground uppercase">当前用法</p>
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all font-mono text-[11px] leading-5 text-zinc-200">{usage}</pre>
      </div>
    </div>
  );
}
