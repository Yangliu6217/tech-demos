export type CatalogItem = {
  id: string;
  name: string;
  usedFor: string;
  availability: "free" | "pro";
  installed: boolean;
  command: string;
};

export const AFFECTUI_CATALOG: CatalogItem[] = [
  {
    id: "tool-call-card-clean",
    name: "Tool Call Card",
    usedFor: "工具调用：状态、参数、结果与耗时",
    availability: "free",
    installed: true,
    command:
      "bunx shadcn@latest add https://www.affectui.com/r/tool-call-card-clean.json",
  },
  {
    id: "decision-inbox-clean",
    name: "Decision Inbox",
    usedFor: "人工审批：批准或拒绝后运行才继续",
    availability: "free",
    installed: true,
    command:
      "bunx shadcn@latest add https://www.affectui.com/r/decision-inbox-clean.json",
  },
  {
    id: "tree-view-clean",
    name: "Tree View",
    usedFor: "智能体树与计划层级",
    availability: "free",
    installed: true,
    command:
      "bunx shadcn@latest add https://www.affectui.com/r/tree-view-clean.json",
  },
  {
    id: "thinking-loader-clean",
    name: "Thinking Loader",
    usedFor: "运行中的阶段提示",
    availability: "free",
    installed: true,
    command:
      "bunx shadcn@latest add https://www.affectui.com/r/thinking-loader-clean.json",
  },
  {
    id: "badge-clean",
    name: "Badge",
    usedFor: "运行、等待、完成等状态标签",
    availability: "free",
    installed: true,
    command: "bunx shadcn@latest add https://www.affectui.com/r/badge-clean.json",
  },
  {
    id: "segmented-control-clean",
    name: "Segmented Control",
    usedFor: "场景切换与播放倍速",
    availability: "free",
    installed: true,
    command:
      "bunx shadcn@latest add https://www.affectui.com/r/segmented-control-clean.json",
  },
  {
    id: "code-block-clean",
    name: "Code Block",
    usedFor: "安装命令展示与复制",
    availability: "free",
    installed: true,
    command:
      "bunx shadcn@latest add https://www.affectui.com/r/code-block-clean.json",
  },
  {
    id: "spinner-clean",
    name: "Spinner",
    usedFor: "工具调用进行中的指示",
    availability: "free",
    installed: true,
    command:
      "bunx shadcn@latest add https://www.affectui.com/r/spinner-clean.json",
  },
  {
    id: "agent-tree",
    name: "Agent Tree",
    usedFor: "带状态与成本的官方智能体树（Pro）",
    availability: "pro",
    installed: false,
    command: "bunx shadcn@latest add @affectui/agent-tree",
  },
  {
    id: "trace-waterfall",
    name: "Trace Waterfall",
    usedFor: "官方执行轨迹瀑布图（Pro）",
    availability: "pro",
    installed: false,
    command: "bunx shadcn@latest add @affectui/trace-waterfall",
  },
  {
    id: "agent-handoff",
    name: "Agent Handoff",
    usedFor: "官方智能体交接视图（Pro）",
    availability: "pro",
    installed: false,
    command: "bunx shadcn@latest add @affectui/agent-handoff",
  },
  {
    id: "approval-card",
    name: "Approval Card",
    usedFor: "官方审批卡片（Pro）",
    availability: "pro",
    installed: false,
    command: "bunx shadcn@latest add @affectui/approval-card",
  },
];
