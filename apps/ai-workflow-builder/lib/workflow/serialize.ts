import { defaultNodeData } from "./catalog";
import {
  flowNodeType,
  type SerializedEdge,
  type SerializedNode,
  type SerializedNodeData,
  type WorkflowDocument,
  type WorkflowEdge,
  type WorkflowNode,
  type WorkflowNodeData,
} from "./types";
import { isWorkflowNodeKind } from "./validate";

export class WorkflowParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkflowParseError";
  }
}

function stripRunStatus(data: WorkflowNodeData): SerializedNodeData {
  return {
    kind: data.kind,
    label: data.label,
    inputText: data.inputText,
    prompt: data.prompt,
    model: data.model,
    temperature: data.temperature,
    tool: data.tool,
    condition: data.condition,
    outputFormat: data.outputFormat,
  };
}

export function toDocument(
  name: string,
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): WorkflowDocument {
  return {
    version: 1,
    name,
    nodes: nodes.map((node) => ({
      id: node.id,
      type: node.data.kind,
      position: { x: node.position.x, y: node.position.y },
      data: stripRunStatus(node.data),
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle ?? null,
      targetHandle: edge.targetHandle ?? null,
    })),
  };
}

export function serializeWorkflow(
  name: string,
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): string {
  return `${JSON.stringify(toDocument(name, nodes, edges), null, 2)}\n`;
}

function asRecord(value: unknown, message: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new WorkflowParseError(message);
  }
  return value as Record<string, unknown>;
}

function readString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function readNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function parseNode(raw: unknown, index: number): SerializedNode {
  const node = asRecord(raw, `第 ${index + 1} 个节点格式无效。`);
  if (typeof node.id !== "string" || !node.id) {
    throw new WorkflowParseError(`第 ${index + 1} 个节点缺少 id。`);
  }
  if (!isWorkflowNodeKind(node.type)) {
    throw new WorkflowParseError(`节点「${node.id}」的类型无效。`);
  }
  const position = asRecord(node.position, `节点「${node.id}」缺少坐标。`);
  if (typeof position.x !== "number" || typeof position.y !== "number") {
    throw new WorkflowParseError(`节点「${node.id}」的坐标无效。`);
  }

  const defaults = defaultNodeData(node.type);
  const dataRaw =
    node.data && typeof node.data === "object" && !Array.isArray(node.data)
      ? (node.data as Record<string, unknown>)
      : {};

  const outputFormat = dataRaw.outputFormat === "json" ? "json" : "text";

  return {
    id: node.id,
    type: node.type,
    position: { x: position.x, y: position.y },
    data: {
      kind: node.type,
      label: readString(dataRaw.label, defaults.label),
      inputText: readString(dataRaw.inputText, defaults.inputText),
      prompt: readString(dataRaw.prompt, defaults.prompt),
      model: readString(dataRaw.model, defaults.model),
      temperature: readNumber(dataRaw.temperature, defaults.temperature),
      tool: readString(dataRaw.tool, defaults.tool),
      condition: readString(dataRaw.condition, defaults.condition),
      outputFormat,
    },
  };
}

function parseEdge(raw: unknown, index: number): SerializedEdge {
  const edge = asRecord(raw, `第 ${index + 1} 条连线格式无效。`);
  if (typeof edge.id !== "string" || !edge.id) {
    throw new WorkflowParseError(`第 ${index + 1} 条连线缺少 id。`);
  }
  if (typeof edge.source !== "string" || typeof edge.target !== "string") {
    throw new WorkflowParseError(`连线「${edge.id}」缺少起点或终点。`);
  }
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle:
      typeof edge.sourceHandle === "string" ? edge.sourceHandle : null,
    targetHandle:
      typeof edge.targetHandle === "string" ? edge.targetHandle : null,
  };
}

export function parseWorkflow(json: string): WorkflowDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new WorkflowParseError("JSON 无法解析，请检查文件内容。");
  }

  const doc = asRecord(parsed, "工作流文件必须是一个 JSON 对象。");
  if (doc.version !== 1) {
    throw new WorkflowParseError("只支持 version 为 1 的工作流文件。");
  }
  if (!Array.isArray(doc.nodes) || !Array.isArray(doc.edges)) {
    throw new WorkflowParseError("工作流文件缺少 nodes 或 edges 数组。");
  }

  return {
    version: 1,
    name: readString(doc.name, "未命名工作流"),
    nodes: doc.nodes.map(parseNode),
    edges: doc.edges.map(parseEdge),
  };
}

export function documentToFlow(doc: WorkflowDocument): {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
} {
  return {
    nodes: doc.nodes.map((node) => ({
      id: node.id,
      type: flowNodeType(node.type),
      position: node.position,
      data: {
        kind: node.data.kind,
        label: node.data.label,
        inputText: node.data.inputText,
        prompt: node.data.prompt,
        model: node.data.model,
        temperature: node.data.temperature,
        tool: node.data.tool,
        condition: node.data.condition,
        outputFormat: node.data.outputFormat,
        runStatus: "idle",
      },
    })),
    edges: doc.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle,
      targetHandle: edge.targetHandle,
    })),
  };
}
