import type { Edge, Node } from "@xyflow/react";

export const WORKFLOW_NODE_KINDS = [
  "input",
  "prompt",
  "model",
  "tool",
  "condition",
  "output",
] as const;

export type WorkflowNodeKind = (typeof WORKFLOW_NODE_KINDS)[number];

export const FLOW_NODE_TYPE_PREFIX = "wf-";

export type FlowNodeType = `wf-${WorkflowNodeKind}`;

export function flowNodeType(kind: WorkflowNodeKind): FlowNodeType {
  return `${FLOW_NODE_TYPE_PREFIX}${kind}`;
}

export type RunStatus = "idle" | "running" | "done" | "skipped";

export type OutputFormat = "text" | "json";

export type WorkflowNodeFields = {
  kind: WorkflowNodeKind;
  label: string;
  inputText: string;
  prompt: string;
  model: string;
  temperature: number;
  tool: string;
  condition: string;
  outputFormat: OutputFormat;
  runStatus: RunStatus;
};

export type WorkflowNodeData = WorkflowNodeFields & Record<string, unknown>;

export type SerializedNodeData = Omit<WorkflowNodeFields, "runStatus">;

export type WorkflowNode = Node<WorkflowNodeData, FlowNodeType>;

export type WorkflowEdge = Edge;

export type SerializedNode = {
  id: string;
  type: WorkflowNodeKind;
  position: { x: number; y: number };
  data: SerializedNodeData;
};

export type SerializedEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
};

export type WorkflowDocument = {
  version: 1;
  name: string;
  nodes: SerializedNode[];
  edges: SerializedEdge[];
};

export type ValidationIssue = {
  code: string;
  message: string;
  nodeId?: string;
};

export type RunStep = {
  nodeId: string;
  kind: WorkflowNodeKind;
  label: string;
  status: "done" | "skipped";
  message: string;
  payload: string;
};

export type ExecutionPlan =
  | { ok: true; steps: RunStep[]; result: string; inputText: string }
  | { ok: false; errors: ValidationIssue[] };

export const STORAGE_KEY = "ai-workflow-builder:document:v1";
