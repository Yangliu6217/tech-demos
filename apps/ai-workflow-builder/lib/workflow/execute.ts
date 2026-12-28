import { evaluateCondition } from "./condition";
import { outgoingEdges } from "./graph";
import type {
  ExecutionPlan,
  RunStep,
  WorkflowEdge,
  WorkflowNode,
} from "./types";
import { validateWorkflow } from "./validate";

function truncate(text: string, max = 48): string {
  const compact = text.replace(/\s+/g, " ").trim();
  return compact.length > max ? `${compact.slice(0, max)}…` : compact;
}

function collectInputText(nodes: WorkflowNode[]): string {
  return nodes
    .filter((node) => node.data.kind === "input")
    .map((node) => node.data.inputText.trim())
    .filter(Boolean)
    .join("\n");
}

function applyPrompt(template: string, inputText: string, payload: string): string {
  if (template.includes("{{input}}")) {
    return template.replaceAll("{{input}}", inputText);
  }
  return `${template}\n\n输入：${payload || inputText}`;
}

function mockModel(node: WorkflowNode, payload: string): string {
  return `[${node.data.model} · T=${node.data.temperature.toFixed(1)}] 本地模拟回复：已处理「${truncate(payload)}」。未调用外部模型。`;
}

function mockTool(node: WorkflowNode, payload: string): string {
  return `工具「${node.data.tool}」已完成模拟调用。上下文：${truncate(payload, 64)}`;
}

function formatOutput(node: WorkflowNode, payload: string): string {
  if (node.data.outputFormat === "json") {
    return JSON.stringify(
      {
        title: node.data.label,
        result: payload,
        simulated: true,
      },
      null,
      2,
    );
  }
  return payload;
}

function nextNodes(
  node: WorkflowNode,
  edges: WorkflowEdge[],
  branch: "yes" | "no" | null,
): string[] {
  if (node.data.kind === "condition") {
    const handle = branch ?? "yes";
    const matched = outgoingEdges(node.id, edges, handle);
    if (matched.length > 0) return matched.map((edge) => edge.target);
    return outgoingEdges(node.id, edges)
      .filter((edge) => !edge.sourceHandle)
      .map((edge) => edge.target);
  }
  return outgoingEdges(node.id, edges).map((edge) => edge.target);
}

export function planExecution(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): ExecutionPlan {
  const errors = validateWorkflow(nodes, edges);
  if (errors.length > 0) return { ok: false, errors };

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const inputText = collectInputText(nodes);
  const starts = nodes.filter((node) => node.data.kind === "input");
  const queue = starts.map((node) => node.id);
  const visited = new Set<string>();
  const steps: RunStep[] = [];
  let payload = inputText;
  let lastOutput = "";

  while (queue.length > 0) {
    const id = queue.shift();
    if (!id || visited.has(id)) continue;
    const node = byId.get(id);
    if (!node) continue;
    visited.add(id);

    let message = "";
    let branch: "yes" | "no" | null = null;

    switch (node.data.kind) {
      case "input":
        payload = node.data.inputText.trim();
        message = `读取输入：${truncate(payload, 64)}`;
        break;
      case "prompt":
        payload = applyPrompt(node.data.prompt, inputText, payload);
        message = `生成提示词：${truncate(payload, 64)}`;
        break;
      case "model":
        payload = mockModel(node, payload);
        message = payload;
        break;
      case "tool":
        payload = mockTool(node, payload);
        message = payload;
        break;
      case "condition": {
        const passed = evaluateCondition(node.data.condition, inputText);
        branch = passed ? "yes" : "no";
        message = `条件「${node.data.condition}」判定为${passed ? "是" : "否"}`;
        break;
      }
      case "output":
        payload = formatOutput(node, payload);
        lastOutput = payload;
        message = `输出结果：${truncate(payload, 80)}`;
        break;
    }

    steps.push({
      nodeId: node.id,
      kind: node.data.kind,
      label: node.data.label,
      status: "done",
      message,
      payload,
    });

    for (const nextId of nextNodes(node, edges, branch)) {
      if (!visited.has(nextId)) queue.push(nextId);
    }
  }

  for (const node of nodes) {
    if (visited.has(node.id)) continue;
    steps.push({
      nodeId: node.id,
      kind: node.data.kind,
      label: node.data.label,
      status: "skipped",
      message: `未走到「${node.data.label}」`,
      payload: "",
    });
  }

  return {
    ok: true,
    steps,
    result: lastOutput || payload,
    inputText,
  };
}

export function executionOrder(plan: ExecutionPlan): string[] {
  if (!plan.ok) return [];
  return plan.steps.filter((step) => step.status === "done").map((step) => step.nodeId);
}
