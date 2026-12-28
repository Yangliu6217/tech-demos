import { defaultNodeData } from "./catalog";
import type { WorkflowDocument, WorkflowNodeKind } from "./types";

function node(
  id: string,
  type: WorkflowNodeKind,
  x: number,
  y: number,
  patch: Partial<ReturnType<typeof defaultNodeData>>,
) {
  const defaults = defaultNodeData(type);
  return {
    id,
    type,
    position: { x, y },
    data: {
      kind: type,
      label: patch.label ?? defaults.label,
      inputText: patch.inputText ?? defaults.inputText,
      prompt: patch.prompt ?? defaults.prompt,
      model: patch.model ?? defaults.model,
      temperature: patch.temperature ?? defaults.temperature,
      tool: patch.tool ?? defaults.tool,
      condition: patch.condition ?? defaults.condition,
      outputFormat: patch.outputFormat ?? defaults.outputFormat,
    },
  };
}

export const TEMPLATES: { id: string; name: string; document: WorkflowDocument }[] =
  [
    {
      id: "support-routing",
      name: "客服分流",
      document: {
        version: 1,
        name: "客服分流",
        nodes: [
          node("cs-input", "input", 0, 160, {
            label: "用户问题",
            inputText: "我想投诉快递延误三天了",
          }),
          node("cs-prompt", "prompt", 230, 160, {
            label: "客服提示词",
            prompt:
              "你是客服助手。判断是否需要人工介入，并给出回复草稿。\n用户说：{{input}}",
          }),
          node("cs-model", "model", 460, 160, {
            label: "分流模型",
            model: "模拟 · 均衡",
            temperature: 0.2,
          }),
          node("cs-condition", "condition", 690, 160, {
            label: "是否投诉",
            condition: "contains:投诉",
          }),
          node("cs-tool", "tool", 930, 40, {
            label: "创建工单",
            tool: "工单系统",
          }),
          node("cs-output-yes", "output", 1160, 40, {
            label: "转人工",
            outputFormat: "text",
          }),
          node("cs-output-no", "output", 930, 280, {
            label: "自动回复",
            outputFormat: "json",
          }),
        ],
        edges: [
          { id: "e-cs-1", source: "cs-input", target: "cs-prompt" },
          { id: "e-cs-2", source: "cs-prompt", target: "cs-model" },
          { id: "e-cs-3", source: "cs-model", target: "cs-condition" },
          {
            id: "e-cs-yes",
            source: "cs-condition",
            target: "cs-tool",
            sourceHandle: "yes",
          },
          { id: "e-cs-tool", source: "cs-tool", target: "cs-output-yes" },
          {
            id: "e-cs-no",
            source: "cs-condition",
            target: "cs-output-no",
            sourceHandle: "no",
          },
        ],
      },
    },
    {
      id: "content-moderation",
      name: "内容审核",
      document: {
        version: 1,
        name: "内容审核",
        nodes: [
          node("md-input", "input", 0, 160, {
            label: "待审内容",
            inputText: "这篇笔记分享周末咖啡店的手冲配方。",
          }),
          node("md-prompt", "prompt", 230, 160, {
            label: "审核提示词",
            prompt: "请审核以下内容是否适合公开发布：{{input}}",
          }),
          node("md-model", "model", 460, 160, {
            label: "审核模型",
            model: "模拟 · 高质量",
            temperature: 0.1,
          }),
          node("md-condition", "condition", 690, 160, {
            label: "是否违规",
            condition: "contains:违规",
          }),
          node("md-tool", "tool", 930, 40, {
            label: "拦截发布",
            tool: "内容拦截",
          }),
          node("md-output-block", "output", 1160, 40, {
            label: "已拦截",
            outputFormat: "text",
          }),
          node("md-output-pass", "output", 930, 280, {
            label: "允许发布",
            outputFormat: "text",
          }),
        ],
        edges: [
          { id: "e-md-1", source: "md-input", target: "md-prompt" },
          { id: "e-md-2", source: "md-prompt", target: "md-model" },
          { id: "e-md-3", source: "md-model", target: "md-condition" },
          {
            id: "e-md-yes",
            source: "md-condition",
            target: "md-tool",
            sourceHandle: "yes",
          },
          { id: "e-md-tool", source: "md-tool", target: "md-output-block" },
          {
            id: "e-md-no",
            source: "md-condition",
            target: "md-output-pass",
            sourceHandle: "no",
          },
        ],
      },
    },
  ];

export function getTemplate(id: string) {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}
