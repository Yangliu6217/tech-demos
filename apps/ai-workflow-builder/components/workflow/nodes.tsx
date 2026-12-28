"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import {
  ArrowRightLeft,
  Bot,
  FileInput,
  Flag,
  Split,
  Wrench,
} from "lucide-react";
import { NODE_KIND_LABELS, previewText } from "@/lib/workflow/catalog";
import type { WorkflowNode, WorkflowNodeKind } from "@/lib/workflow/types";
import { cn } from "@/lib/utils";

const ICONS: Record<WorkflowNodeKind, typeof FileInput> = {
  input: FileInput,
  prompt: ArrowRightLeft,
  model: Bot,
  tool: Wrench,
  condition: Split,
  output: Flag,
};

const ACCENTS: Record<WorkflowNodeKind, string> = {
  input: "bg-sky-500",
  prompt: "bg-violet-500",
  model: "bg-indigo-500",
  tool: "bg-amber-500",
  condition: "bg-rose-500",
  output: "bg-emerald-500",
};

function WorkflowNodeCard({ data, selected }: NodeProps<WorkflowNode>) {
  const Icon = ICONS[data.kind];
  const running = data.runStatus === "running";
  const done = data.runStatus === "done";
  const skipped = data.runStatus === "skipped";

  return (
    <div
      className={cn(
        "relative min-w-[196px] max-w-[220px] rounded-2xl border bg-white/95 px-3 py-2.5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] backdrop-blur-sm transition-all",
        selected ? "border-neutral-900 ring-2 ring-neutral-900/10" : "border-black/8",
        running && "border-sky-500 ring-2 ring-sky-400/40",
        done && "border-emerald-500/70",
        skipped && "opacity-60",
      )}
    >
      {data.kind !== "input" ? (
        <Handle
          type="target"
          position={Position.Left}
          className="!size-2.5 !border-2 !border-white !bg-neutral-400"
        />
      ) : null}

      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-xl text-white",
            ACCENTS[data.kind],
          )}
        >
          <Icon className="size-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] tracking-wide text-neutral-400">
            {NODE_KIND_LABELS[data.kind]}
          </p>
          <p className="truncate text-sm font-medium text-neutral-900">{data.label}</p>
          <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-neutral-500">
            {previewText(data)}
          </p>
        </div>
      </div>

      {data.kind === "condition" ? (
        <>
          <Handle
            id="yes"
            type="source"
            position={Position.Right}
            style={{ top: "32%" }}
            className="!size-2.5 !border-2 !border-white !bg-emerald-500"
          />
          <Handle
            id="no"
            type="source"
            position={Position.Right}
            style={{ top: "72%" }}
            className="!size-2.5 !border-2 !border-white !bg-rose-400"
          />
          <span className="absolute top-[26%] -right-6 text-[10px] text-emerald-600">
            是
          </span>
          <span className="absolute top-[66%] -right-6 text-[10px] text-rose-500">
            否
          </span>
        </>
      ) : data.kind !== "output" ? (
        <Handle
          type="source"
          position={Position.Right}
          className="!size-2.5 !border-2 !border-white !bg-neutral-400"
        />
      ) : null}
    </div>
  );
}

export const workflowNodeTypes = {
  "wf-input": memo(WorkflowNodeCard),
  "wf-prompt": memo(WorkflowNodeCard),
  "wf-model": memo(WorkflowNodeCard),
  "wf-tool": memo(WorkflowNodeCard),
  "wf-condition": memo(WorkflowNodeCard),
  "wf-output": memo(WorkflowNodeCard),
};
