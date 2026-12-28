import { NODE_KIND_LABELS } from "./catalog";
import { hasCycle, incomingEdges, outgoingEdges, reachableFrom } from "./graph";
import type {
  ValidationIssue,
  WorkflowEdge,
  WorkflowNode,
  WorkflowNodeKind,
} from "./types";
import { WORKFLOW_NODE_KINDS } from "./types";

export function isWorkflowNodeKind(value: unknown): value is WorkflowNodeKind {
  return (
    typeof value === "string" &&
    (WORKFLOW_NODE_KINDS as readonly string[]).includes(value)
  );
}

export function validateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ids = new Set(nodes.map((node) => node.id));

  if (nodes.length === 0) {
    issues.push({ code: "empty", message: "画布上还没有节点。" });
    return issues;
  }

  const inputs = nodes.filter((node) => node.data.kind === "input");
  const outputs = nodes.filter((node) => node.data.kind === "output");

  if (inputs.length === 0) {
    issues.push({ code: "missing-input", message: "至少需要一个输入节点。" });
  }
  if (outputs.length === 0) {
    issues.push({ code: "missing-output", message: "至少需要一个输出节点。" });
  }

  for (const node of nodes) {
    if (!node.data.label.trim()) {
      issues.push({
        code: "missing-label",
        message: `${NODE_KIND_LABELS[node.data.kind]}节点缺少名称。`,
        nodeId: node.id,
      });
    }

    if (node.data.kind === "input" && !node.data.inputText.trim()) {
      issues.push({
        code: "missing-input-text",
        message: `输入节点「${node.data.label}」还没有填写文本。`,
        nodeId: node.id,
      });
    }
    if (node.data.kind === "prompt" && !node.data.prompt.trim()) {
      issues.push({
        code: "missing-prompt",
        message: `提示词节点「${node.data.label}」还没有填写内容。`,
        nodeId: node.id,
      });
    }
    if (node.data.kind === "model" && !node.data.model.trim()) {
      issues.push({
        code: "missing-model",
        message: `模型节点「${node.data.label}」还没有选择模型。`,
        nodeId: node.id,
      });
    }
    if (node.data.kind === "tool" && !node.data.tool.trim()) {
      issues.push({
        code: "missing-tool",
        message: `工具节点「${node.data.label}」还没有选择工具。`,
        nodeId: node.id,
      });
    }
    if (node.data.kind === "condition" && !node.data.condition.trim()) {
      issues.push({
        code: "missing-condition",
        message: `条件节点「${node.data.label}」还没有填写判断式。`,
        nodeId: node.id,
      });
    }

    if (node.data.kind === "input" && incomingEdges(node.id, edges).length > 0) {
      issues.push({
        code: "input-has-in",
        message: `输入节点「${node.data.label}」不能有入边。`,
        nodeId: node.id,
      });
    }
    if (node.data.kind === "output" && outgoingEdges(node.id, edges).length > 0) {
      issues.push({
        code: "output-has-out",
        message: `输出节点「${node.data.label}」不能有出边。`,
        nodeId: node.id,
      });
    }
  }

  for (const edge of edges) {
    if (!ids.has(edge.source) || !ids.has(edge.target)) {
      issues.push({
        code: "dangling-edge",
        message: "存在指向已删除节点的连线。",
      });
    }
    if (edge.source === edge.target) {
      issues.push({
        code: "self-loop",
        message: "节点不能连接到自己。",
        nodeId: edge.source,
      });
    }
  }

  if (hasCycle(nodes, edges)) {
    issues.push({ code: "cycle", message: "工作流里存在循环，无法按顺序执行。" });
  }

  if (inputs.length > 0 && outputs.length > 0 && !hasCycle(nodes, edges)) {
    const reachable = reachableFrom(
      inputs.map((node) => node.id),
      edges,
    );
    const reachedOutput = outputs.some((node) => reachable.has(node.id));
    if (!reachedOutput) {
      issues.push({
        code: "no-path",
        message: "输入节点还没有连到任何输出节点。",
      });
    }
  }

  return issues;
}
