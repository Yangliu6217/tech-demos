import { parseWorkflow, serializeWorkflow, WorkflowParseError } from "./serialize";
import type { WorkflowDocument, WorkflowEdge, WorkflowNode } from "./types";
import { STORAGE_KEY } from "./types";

export function saveWorkflowLocal(
  name: string,
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, serializeWorkflow(name, nodes, edges));
}

export function loadWorkflowLocal(): WorkflowDocument | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return parseWorkflow(raw);
  } catch (error) {
    if (error instanceof WorkflowParseError) return null;
    return null;
  }
}

export function clearWorkflowLocal(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
