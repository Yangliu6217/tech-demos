"use client";

import {
  ArrowRightLeft,
  Bot,
  FileInput,
  Flag,
  Split,
  Wrench,
} from "lucide-react";
import { NODE_KIND_HINTS, NODE_KIND_LABELS } from "@/lib/workflow/catalog";
import { WORKFLOW_NODE_KINDS, type WorkflowNodeKind } from "@/lib/workflow/types";

const ICONS: Record<WorkflowNodeKind, typeof FileInput> = {
  input: FileInput,
  prompt: ArrowRightLeft,
  model: Bot,
  tool: Wrench,
  condition: Split,
  output: Flag,
};

export function NodePalette({
  onAdd,
  disabled,
}: {
  onAdd: (kind: WorkflowNodeKind) => void;
  disabled?: boolean;
}) {
  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-black/6 bg-white/80">
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs font-medium tracking-wide text-neutral-400">节点</p>
        <p className="mt-1 text-sm text-neutral-600">点一下添加到画布</p>
      </div>
      <div className="flex flex-col gap-1.5 px-3 pb-4">
        {WORKFLOW_NODE_KINDS.map((kind) => {
          const Icon = ICONS[kind];
          return (
            <button
              key={kind}
              type="button"
              data-testid={`add-node-${kind}`}
              disabled={disabled}
              onClick={() => onAdd(kind)}
              className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-neutral-100 disabled:opacity-50"
            >
              <span className="mt-0.5 flex size-7 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
                <Icon className="size-3.5" />
              </span>
              <span>
                <span className="block text-sm font-medium text-neutral-900">
                  {NODE_KIND_LABELS[kind]}
                </span>
                <span className="block text-[11px] leading-4 text-neutral-500">
                  {NODE_KIND_HINTS[kind]}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
