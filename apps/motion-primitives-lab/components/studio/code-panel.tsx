"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DEMO_IDS,
  DEMO_LABELS,
  generateSnippet,
} from "@/lib/code-snippet";
import { useSpringFeel } from "@/components/studio/spring-provider";

export function CodePanel() {
  const { spring, mode, activeDemo, setActiveDemo } = useSpringFeel();
  const snippet = generateSnippet(activeDemo, spring, mode);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(snippet);
      toast.success("已复制代码");
    } catch {
      toast.error("复制失败，请手动选择代码");
    }
  }

  return (
    <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            一键代码面板
          </p>
          <h2 className="text-base font-semibold">当前 JSX + 弹簧配置</h2>
        </div>
        <Button data-testid="copy-code" size="sm" onClick={copyCode}>
          复制代码
        </Button>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {DEMO_IDS.map((id) => (
          <Button
            key={id}
            size="xs"
            variant={activeDemo === id ? "default" : "outline"}
            data-testid={`code-demo-${id}`}
            onClick={() => setActiveDemo(id)}
          >
            {DEMO_LABELS[id]}
          </Button>
        ))}
      </div>

      <pre
        data-testid="code-snippet"
        className="max-h-72 max-w-full overflow-auto rounded-xl bg-neutral-950 p-3 text-[11px] leading-5 text-neutral-100"
      >
        <code>{snippet}</code>
      </pre>
    </section>
  );
}
