import type { WorkflowEdge, WorkflowNode } from "./types";

export function outgoingEdges(
  nodeId: string,
  edges: WorkflowEdge[],
  sourceHandle?: string | null,
): WorkflowEdge[] {
  return edges.filter((edge) => {
    if (edge.source !== nodeId) return false;
    if (sourceHandle === undefined) return true;
    return (edge.sourceHandle ?? null) === sourceHandle;
  });
}

export function incomingEdges(nodeId: string, edges: WorkflowEdge[]): WorkflowEdge[] {
  return edges.filter((edge) => edge.target === nodeId);
}

export function hasCycle(nodes: WorkflowNode[], edges: WorkflowEdge[]): boolean {
  const ids = new Set(nodes.map((node) => node.id));
  const indegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const id of ids) {
    indegree.set(id, 0);
    adj.set(id, []);
  }

  for (const edge of edges) {
    if (!ids.has(edge.source) || !ids.has(edge.target)) continue;
    adj.get(edge.source)?.push(edge.target);
    indegree.set(edge.target, (indegree.get(edge.target) ?? 0) + 1);
  }

  const queue = [...ids].filter((id) => (indegree.get(id) ?? 0) === 0);
  let seen = 0;

  while (queue.length > 0) {
    const id = queue.shift();
    if (!id) break;
    seen += 1;
    for (const next of adj.get(id) ?? []) {
      const nextDegree = (indegree.get(next) ?? 0) - 1;
      indegree.set(next, nextDegree);
      if (nextDegree === 0) queue.push(next);
    }
  }

  return seen !== ids.size;
}

export function reachableFrom(
  startIds: string[],
  edges: WorkflowEdge[],
): Set<string> {
  const adj = new Map<string, string[]>();
  for (const edge of edges) {
    const list = adj.get(edge.source) ?? [];
    list.push(edge.target);
    adj.set(edge.source, list);
  }

  const seen = new Set<string>();
  const stack = [...startIds];
  while (stack.length > 0) {
    const id = stack.pop();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    for (const next of adj.get(id) ?? []) stack.push(next);
  }
  return seen;
}
