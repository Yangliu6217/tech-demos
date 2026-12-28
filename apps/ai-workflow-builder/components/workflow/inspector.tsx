"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  MODEL_OPTIONS,
  NODE_KIND_LABELS,
  TOOL_OPTIONS,
} from "@/lib/workflow/catalog";
import type { WorkflowNode, WorkflowNodeData } from "@/lib/workflow/types";

type InspectorProps = {
  node: WorkflowNode | null;
  disabled?: boolean;
  onChange: (id: string, patch: Partial<WorkflowNodeData>) => void;
  onDelete: (id: string) => void;
};

export function NodeInspector({
  node,
  disabled,
  onChange,
  onDelete,
}: InspectorProps) {
  if (!node) {
    return (
      <aside
        data-testid="inspector"
        className="flex w-[280px] shrink-0 flex-col border-l border-black/6 bg-white/80 px-4 py-4"
      >
        <p className="text-xs font-medium tracking-wide text-neutral-400">检查器</p>
        <p className="mt-3 text-sm leading-6 text-neutral-500">
          选中一个节点后，可以在这里改名称和设置。拖动画布上的圆点即可连线。
        </p>
      </aside>
    );
  }

  const data = node.data;
  const patch = (next: Partial<WorkflowNodeData>) => onChange(node.id, next);

  return (
    <aside
      data-testid="inspector"
      className="flex w-[280px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-black/6 bg-white/80 px-4 py-4"
    >
      <div>
        <p className="text-xs font-medium tracking-wide text-neutral-400">检查器</p>
        <p className="mt-1 text-sm font-medium text-neutral-900">
          {NODE_KIND_LABELS[data.kind]}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="node-label">名称</Label>
        <Input
          id="node-label"
          data-testid="inspector-label"
          value={data.label}
          disabled={disabled}
          onChange={(event) => patch({ label: event.target.value })}
        />
      </div>

      {data.kind === "input" ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="node-input">输入文本</Label>
          <Textarea
            id="node-input"
            data-testid="inspector-input-text"
            value={data.inputText}
            disabled={disabled}
            onChange={(event) => patch({ inputText: event.target.value })}
          />
        </div>
      ) : null}

      {data.kind === "prompt" ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="node-prompt">提示词</Label>
          <Textarea
            id="node-prompt"
            value={data.prompt}
            disabled={disabled}
            onChange={(event) => patch({ prompt: event.target.value })}
          />
          <p className="text-[11px] text-neutral-400">可用 {"{{input}}"} 插入输入文本。</p>
        </div>
      ) : null}

      {data.kind === "model" ? (
        <>
          <div className="flex flex-col gap-1.5">
            <Label>模型</Label>
            <Select
              value={data.model}
              disabled={disabled}
              onValueChange={(value) => {
                if (typeof value === "string") patch({ model: value });
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODEL_OPTIONS.map((model) => (
                  <SelectItem key={model} value={model}>
                    {model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="node-temp">温度 {data.temperature.toFixed(1)}</Label>
            <input
              id="node-temp"
              type="range"
              min={0}
              max={1}
              step={0.1}
              disabled={disabled}
              value={data.temperature}
              onChange={(event) =>
                patch({ temperature: Number(event.target.value) })
              }
              className="w-full accent-neutral-900"
            />
          </div>
        </>
      ) : null}

      {data.kind === "tool" ? (
        <div className="flex flex-col gap-1.5">
          <Label>工具</Label>
          <Select
            value={data.tool}
            disabled={disabled}
            onValueChange={(value) => {
              if (typeof value === "string") patch({ tool: value });
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TOOL_OPTIONS.map((tool) => (
                <SelectItem key={tool} value={tool}>
                  {tool}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {data.kind === "condition" ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="node-condition">判断式</Label>
          <Input
            id="node-condition"
            data-testid="inspector-condition"
            value={data.condition}
            disabled={disabled}
            onChange={(event) => patch({ condition: event.target.value })}
          />
          <p className="text-[11px] leading-4 text-neutral-400">
            支持 contains:关键词、equals:全文、length&gt;数字。根据输入节点的文本判断。
          </p>
        </div>
      ) : null}

      {data.kind === "output" ? (
        <div className="flex flex-col gap-1.5">
          <Label>输出格式</Label>
          <Select
            value={data.outputFormat}
            disabled={disabled}
            onValueChange={(value) => {
              if (value === "text" || value === "json") {
                patch({ outputFormat: value });
              }
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">纯文本</SelectItem>
              <SelectItem value="json">JSON</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <Button
        variant="destructive"
        disabled={disabled}
        data-testid="delete-node"
        onClick={() => onDelete(node.id)}
      >
        删除节点
      </Button>
    </aside>
  );
}
