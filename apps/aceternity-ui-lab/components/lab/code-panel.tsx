"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type CodePanelProps = {
  install: string;
  usage: string;
  payload: string;
};

export function CodePanel({ install, usage, payload }: CodePanelProps) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(payload);
      toast.success("已复制代码");
    } catch {
      toast.error("复制失败，请手动选择代码");
    }
  }

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-foreground">用法片段</h2>
        <Button type="button" size="sm" onClick={copy}>
          复制代码
        </Button>
      </div>
      <pre className="overflow-auto whitespace-pre-wrap break-all rounded-xl border border-white/8 bg-black/40 p-3 font-mono text-[11px] leading-5 text-zinc-300">
        <code>{`${install}\n\n${usage}`}</code>
      </pre>
    </div>
  );
}
