import { describe, expect, test } from "bun:test";
import { defaultNodeData } from "./catalog";
import { evaluateCondition } from "./condition";
import { executionOrder, planExecution } from "./execute";
import { documentToFlow } from "./serialize";
import { getTemplate } from "./templates";
import {
  flowNodeType,
  type WorkflowEdge,
  type WorkflowNode,
  type WorkflowNodeKind,
} from "./types";

function makeNode(
  id: string,
  kind: WorkflowNodeKind,
  patch: Partial<WorkflowNode["data"]> = {},
): WorkflowNode {
  return {
    id,
    type: flowNodeType(kind),
    position: { x: 0, y: 0 },
    data: { ...defaultNodeData(kind), ...patch, kind },
  };
}

describe("evaluateCondition", () => {
  test("matches contains / equals / length", () => {
    expect(evaluateCondition("contains:投诉", "我想投诉快递")).toBe(true);
    expect(evaluateCondition("contains:投诉", "查询物流")).toBe(false);
    expect(evaluateCondition("equals:你好", "你好")).toBe(true);
    expect(evaluateCondition("length>4", "一二三四五")).toBe(true);
    expect(evaluateCondition("length>4", "短")).toBe(false);
  });
});

describe("planExecution ordering", () => {
  test("runs a linear chain from input to output", () => {
    const nodes = [
      makeNode("in", "input", { inputText: "你好" }),
      makeNode("prompt", "prompt", { prompt: "回复：{{input}}" }),
      makeNode("model", "model"),
      makeNode("out", "output"),
    ];
    const edges: WorkflowEdge[] = [
      { id: "e1", source: "in", target: "prompt" },
      { id: "e2", source: "prompt", target: "model" },
      { id: "e3", source: "model", target: "out" },
    ];

    const plan = planExecution(nodes, edges);
    expect(plan.ok).toBe(true);
    expect(executionOrder(plan)).toEqual(["in", "prompt", "model", "out"]);
    if (plan.ok) {
      expect(plan.result).toContain("本地模拟回复");
    }
  });

  test("follows the yes branch of the support template", () => {
    const { nodes, edges } = documentToFlow(getTemplate("support-routing").document);
    const plan = planExecution(nodes, edges);
    expect(plan.ok).toBe(true);
    expect(executionOrder(plan)).toEqual([
      "cs-input",
      "cs-prompt",
      "cs-model",
      "cs-condition",
      "cs-tool",
      "cs-output-yes",
    ]);
    if (plan.ok) {
      const skipped = plan.steps.filter((step) => step.status === "skipped");
      expect(skipped.map((step) => step.nodeId)).toEqual(["cs-output-no"]);
      expect(plan.steps.find((step) => step.nodeId === "cs-condition")?.message).toContain(
        "是",
      );
    }
  });

  test("follows the no branch when the keyword is absent", () => {
    const { nodes, edges } = documentToFlow(getTemplate("support-routing").document);
    const patched = nodes.map((node) =>
      node.id === "cs-input"
        ? { ...node, data: { ...node.data, inputText: "帮我查一下物流进度" } }
        : node,
    );
    const plan = planExecution(patched, edges);
    expect(plan.ok).toBe(true);
    expect(executionOrder(plan)).toEqual([
      "cs-input",
      "cs-prompt",
      "cs-model",
      "cs-condition",
      "cs-output-no",
    ]);
    if (plan.ok) {
      expect(plan.result).toContain("simulated");
    }
  });

  test("moderation template publishes clean content", () => {
    const { nodes, edges } = documentToFlow(
      getTemplate("content-moderation").document,
    );
    const plan = planExecution(nodes, edges);
    expect(executionOrder(plan)).toEqual([
      "md-input",
      "md-prompt",
      "md-model",
      "md-condition",
      "md-output-pass",
    ]);
  });
});
