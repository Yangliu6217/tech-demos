import { describe, expect, test } from "bun:test";
import { defaultNodeData } from "./catalog";
import {
  documentToFlow,
  parseWorkflow,
  serializeWorkflow,
  WorkflowParseError,
} from "./serialize";
import { getTemplate } from "./templates";
import type { WorkflowNode } from "./types";

describe("serializeWorkflow", () => {
  test("roundtrips a template without runStatus", () => {
    const original = getTemplate("support-routing").document;
    const { nodes, edges } = documentToFlow(original);
    const dirty: WorkflowNode[] = nodes.map((node) => ({
      ...node,
      data: { ...node.data, runStatus: "done" },
    }));

    const json = serializeWorkflow(original.name, dirty, edges);
    expect(json).not.toContain("runStatus");

    const parsed = parseWorkflow(json);
    expect(parsed.version).toBe(1);
    expect(parsed.name).toBe("客服分流");
    expect(parsed.nodes).toHaveLength(original.nodes.length);
    expect(parsed.edges).toHaveLength(original.edges.length);
    expect(parsed.nodes[0]?.data.inputText).toBe(original.nodes[0]?.data.inputText);
    expect(parsed.edges.find((edge) => edge.id === "e-cs-yes")?.sourceHandle).toBe(
      "yes",
    );
  });

  test("rejects invalid JSON and unknown versions", () => {
    expect(() => parseWorkflow("{")).toThrow(WorkflowParseError);
    expect(() => parseWorkflow(JSON.stringify({ version: 2, nodes: [], edges: [] }))).toThrow(
      "只支持 version 为 1 的工作流文件。",
    );
    expect(() => parseWorkflow(JSON.stringify({ version: 1 }))).toThrow(
      "工作流文件缺少 nodes 或 edges 数组。",
    );
  });

  test("fills missing node fields from defaults", () => {
    const json = JSON.stringify({
      version: 1,
      name: "残缺",
      nodes: [
        {
          id: "n1",
          type: "input",
          position: { x: 1, y: 2 },
          data: { label: "入口" },
        },
      ],
      edges: [],
    });
    const parsed = parseWorkflow(json);
    expect(parsed.nodes[0]?.data.inputText).toBe(defaultNodeData("input").inputText);
    expect(parsed.nodes[0]?.data.label).toBe("入口");
  });
});
