import type { WorkflowNodeData, WorkflowNodeKind } from "./types";

export const NODE_KIND_LABELS: Record<WorkflowNodeKind, string> = {
  input: "输入",
  prompt: "提示词",
  model: "模型",
  tool: "工具",
  condition: "条件",
  output: "输出",
};

export const NODE_KIND_HINTS: Record<WorkflowNodeKind, string> = {
  input: "工作流的起点，提供用户文本",
  prompt: "把输入填进提示词模板",
  model: "本地模拟一次模型调用",
  tool: "本地模拟一次工具调用",
  condition: "按输入文本走「是」或「否」",
  output: "汇总并展示最终结果",
};

export const MODEL_OPTIONS = [
  "模拟 · 轻量",
  "模拟 · 均衡",
  "模拟 · 高质量",
] as const;

export const TOOL_OPTIONS = [
  "工单系统",
  "知识库检索",
  "内容拦截",
  "邮件通知",
] as const;

export function defaultNodeData(kind: WorkflowNodeKind): WorkflowNodeData {
  const base: WorkflowNodeData = {
    kind,
    label: NODE_KIND_LABELS[kind],
    inputText: "",
    prompt: "",
    model: MODEL_OPTIONS[0],
    temperature: 0.4,
    tool: TOOL_OPTIONS[0],
    condition: "contains:",
    outputFormat: "text",
    runStatus: "idle",
  };

  switch (kind) {
    case "input":
      return { ...base, label: "用户输入", inputText: "请描述你的问题" };
    case "prompt":
      return {
        ...base,
        label: "提示词",
        prompt: "请根据用户输入给出简洁回复。\n用户说：{{input}}",
      };
    case "model":
      return { ...base, label: "模型", model: MODEL_OPTIONS[1], temperature: 0.3 };
    case "tool":
      return { ...base, label: "工具", tool: TOOL_OPTIONS[0] };
    case "condition":
      return { ...base, label: "条件判断", condition: "contains:投诉" };
    case "output":
      return { ...base, label: "输出结果", outputFormat: "text" };
  }
}

export function previewText(data: WorkflowNodeData): string {
  switch (data.kind) {
    case "input":
      return data.inputText || "尚未填写输入";
    case "prompt":
      return data.prompt || "尚未填写提示词";
    case "model":
      return `${data.model} · T=${data.temperature.toFixed(1)}`;
    case "tool":
      return data.tool || "尚未选择工具";
    case "condition":
      return data.condition || "尚未填写条件";
    case "output":
      return data.outputFormat === "json" ? "JSON 格式" : "纯文本";
  }
}
