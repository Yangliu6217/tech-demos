import { describe, expect, test } from "bun:test";
import { defaultNodeData } from "./catalog";
import { documentToFlow } from "./serialize";
import { getTemplate } from "./templates";
import {
  flowNodeType,
  type WorkflowEdge,
  type WorkflowNode,
  type WorkflowNodeKind,
} from "./types";
import { validateWorkflow } from "./validate";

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

describe("validateWorkflow", () => {
  test("accepts both sample templates", () => {
    for (const id of ["support-routing", "content-moderation"]) {
      const { nodes, edges } = documentToFlow(getTemplate(id).document);
      expect(validateWorkflow(nodes, edges)).toEqual([]);
    }
  });

  test("requires input and output nodes", () => {
    const issues = validateWorkflow(
      [makeNode("p", "prompt")],
      [],
    );
    expect(issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining(["missing-input", "missing-output"]),
    );
  });

  test("rejects cycles", () => {
    const nodes = [
      makeNode("in", "input", { inputText: "x" }),
      makeNode("a", "prompt"),
      makeNode("b", "model"),
      makeNode("out", "output"),
    ];
    const edges: WorkflowEdge[] = [
      { id: "e1", source: "in", target: "a" },
      { id: "e2", source: "a", target: "b" },
      { id: "e3", source: "b", target: "a" },
      { id: "e4", source: "b", target: "out" },
    ];
    expect(validateWorkflow(nodes, edges).some((issue) => issue.code === "cycle")).toBe(
      true,
    );
  });

  test("rejects a graph with no path to output", () => {
    const nodes = [
      makeNode("in", "input", { inputText: "x" }),
      makeNode("out", "output"),
    ];
    const issues = validateWorkflow(nodes, []);
    expect(issues.some((issue) => issue.code === "no-path")).toBe(true);
  });

  test("rejects empty required fields", () => {
    const nodes = [
      makeNode("in", "input", { inputText: "  " }),
      makeNode("out", "output"),
    ];
    const edges: WorkflowEdge[] = [{ id: "e1", source: "in", target: "out" }];
    expect(
      validateWorkflow(nodes, edges).some(
        (issue) => issue.code === "missing-input-text",
      ),
    ).toBe(true);
  });
});
