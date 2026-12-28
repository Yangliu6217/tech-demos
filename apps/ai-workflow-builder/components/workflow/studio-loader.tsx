"use client";

import dynamic from "next/dynamic";

const WorkflowStudio = dynamic(
  () => import("./studio").then((mod) => mod.WorkflowStudio),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-dvh items-center justify-center bg-[#f5f5f7] text-sm text-neutral-400">
        正在打开画布…
      </div>
    ),
  },
);

export function WorkflowStudioLoader() {
  return <WorkflowStudio />;
}
