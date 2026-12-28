"use client";

import type { RunStep } from "@/lib/workflow/types";
import { cn } from "@/lib/utils";

export function RunLog({
  steps,
  result,
  running,
}: {
  steps: RunStep[];
  result: string;
  running: boolean;
}) {
  return (
    <section
      data-testid="run-log"
      className="flex h-[248px] shrink-0 flex-col border-t border-black/6 bg-white/90"
    >
      <div className="flex items-center justify-between px-4 py-2">
        <p className="text-xs font-medium tracking-wide text-neutral-400">运行日志</p>
        <p className="text-[11px] text-neutral-400">
          {running ? "正在模拟执行…" : steps.length > 0 ? "本地模拟，未调用外部模型" : "尚未运行"}
        </p>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.2fr)_minmax(240px,0.8fr)] gap-3 px-4 pb-3">
        <div className="min-h-0 overflow-y-auto">
          {steps.length === 0 ? (
            <p className="text-sm text-neutral-400">
              载入模板或连好节点后，点击「运行」查看模拟结果。
            </p>
          ) : (
            <ol className="space-y-1.5">
              {steps.map((step, index) => (
                <li
                  key={`${step.nodeId}-${index}`}
                  className={cn(
                    "rounded-lg px-2 py-1 text-[12px] leading-5",
                    step.status === "skipped"
                      ? "text-neutral-400"
                      : "bg-neutral-50 text-neutral-700",
                  )}
                >
                  <span className="mr-2 font-medium text-neutral-900">{step.label}</span>
                  {step.message}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="min-h-0 overflow-auto rounded-xl bg-neutral-950 px-3 py-2">
          <p className="mb-1 text-[10px] tracking-wide text-neutral-500">模拟结果</p>
          {result ? (
            <pre
              data-testid="run-result"
              className="font-mono text-[11px] leading-5 whitespace-pre-wrap text-neutral-100"
            >
              {result}
            </pre>
          ) : (
            <p className="text-[12px] text-neutral-500">运行完成后会显示在这里。</p>
          )}
        </div>
      </div>
    </section>
  );
}
