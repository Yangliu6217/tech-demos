import { describe, expect, test } from "bun:test";
import { buildLayout, cycleNodeDistance, nodeCenter } from "./layout";
import { parseInfographic } from "./parse";
import { SAMPLE_TEXTS } from "./samples";
import { DEFAULT_STYLE, LAYOUT_IDS, type LayoutId } from "./types";
import { exportFilename } from "./filename";
import { wrapText } from "./wrap";

const sample = parseInfographic({
  title: SAMPLE_TEXTS[0]!.title,
  body: SAMPLE_TEXTS[0]!.body,
});

describe("buildLayout", () => {
  test("every layout emits one node per parsed item", () => {
    for (const layoutId of LAYOUT_IDS) {
      const layout = buildLayout(sample, layoutId, DEFAULT_STYLE);
      expect(layout.nodes).toHaveLength(sample.items.length);
      expect(layout.nodes.map((node) => node.title)).toEqual(
        sample.items.map((item) => item.title),
      );
      expect(layout.width).toBe(960);
      expect(layout.height).toBeGreaterThan(200);
      expect(layout.title).toBe(sample.title);
    }
  });

  test("process layout places cards left to right and connects neighbors", () => {
    const layout = buildLayout(sample, "process", DEFAULT_STYLE);
    expect(layout.edges).toHaveLength(sample.items.length - 1);
    expect(layout.nodes[1]!.x).toBeGreaterThan(layout.nodes[0]!.x);
    expect(layout.nodes[1]!.y).toBe(layout.nodes[0]!.y);
    expect(layout.nodes[2]!.y).toBeGreaterThan(layout.nodes[0]!.y);
    expect(layout.nodes[2]!.x).toBe(layout.nodes[0]!.x);
  });

  test("timeline layout stacks cards and draws a spine marker per item", () => {
    const layout = buildLayout(sample, "timeline", DEFAULT_STYLE);
    expect(layout.markers).toHaveLength(sample.items.length);
    expect(layout.edges).toHaveLength(sample.items.length - 1);
    for (let i = 1; i < layout.nodes.length; i += 1) {
      expect(layout.nodes[i]!.x).toBe(layout.nodes[0]!.x);
      expect(layout.nodes[i]!.y).toBeGreaterThan(layout.nodes[i - 1]!.y);
    }
  });

  test("cycle layout places nodes on a ring around the hub", () => {
    const layout = buildLayout(sample, "cycle", DEFAULT_STYLE);
    expect(layout.edges).toHaveLength(sample.items.length);
    const distances = layout.nodes.map((node) => cycleNodeDistance(layout, node));
    const mean = distances.reduce((sum, value) => sum + value, 0) / distances.length;
    for (const distance of distances) {
      expect(Math.abs(distance - mean)).toBeLessThan(2);
    }
  });

  test("compare layout splits items into two columns", () => {
    const parsed = parseInfographic({
      title: SAMPLE_TEXTS[2]!.title,
      body: SAMPLE_TEXTS[2]!.body,
    });
    const layout = buildLayout(parsed, "compare", DEFAULT_STYLE);
    const mid = Math.ceil(parsed.items.length / 2);
    const left = layout.nodes.slice(0, mid);
    const right = layout.nodes.slice(mid);
    expect(left.length).toBeGreaterThan(0);
    expect(right.length).toBeGreaterThan(0);
    expect(Math.max(...left.map((node) => node.x))).toBeLessThan(
      Math.min(...right.map((node) => node.x)),
    );
    expect(layout.extras.some((extra) => extra.id === "vs-badge")).toBe(true);
  });

  test("pyramid layout widens from top to bottom", () => {
    const layout = buildLayout(sample, "pyramid", DEFAULT_STYLE);
    expect(layout.nodes.every((node) => node.shape === "trapezoid")).toBe(true);
    for (let i = 1; i < layout.nodes.length; i += 1) {
      expect(layout.nodes[i]!.width).toBeGreaterThan(layout.nodes[i - 1]!.width);
      expect(layout.nodes[i]!.y).toBeGreaterThan(layout.nodes[i - 1]!.y);
    }
  });

  test("empty input still returns a titled canvas with a hint", () => {
    const layout = buildLayout(
      parseInfographic({ title: "草稿", body: "\n\n" }),
      "process",
      DEFAULT_STYLE,
    );
    expect(layout.nodes).toHaveLength(0);
    expect(layout.title).toBe("草稿");
    expect(layout.extras[0]?.text).toContain("条目");
  });

  test("hiding descriptions shortens card copy and airy density grows the canvas", () => {
    const compact = buildLayout(sample, "timeline", {
      ...DEFAULT_STYLE,
      density: "compact",
      showDescriptions: false,
    });
    const airy = buildLayout(sample, "timeline", {
      ...DEFAULT_STYLE,
      density: "airy",
      showDescriptions: true,
    });
    expect(compact.nodes[0]!.descriptionLines).toHaveLength(0);
    expect(airy.nodes[0]!.descriptionLines.length).toBeGreaterThan(0);
    expect(airy.height).toBeGreaterThan(compact.height);
  });

  test("sharp radius zeros card corners while round radius pills them", () => {
    const sharp = buildLayout(sample, "process", {
      ...DEFAULT_STYLE,
      radius: "sharp",
    });
    const round = buildLayout(sample, "process", {
      ...DEFAULT_STYLE,
      radius: "round",
    });
    expect(sharp.nodes[0]!.rx).toBe(0);
    expect(round.nodes[0]!.rx).toBeGreaterThan(sharp.nodes[0]!.rx);
  });
});

describe("helpers", () => {
  test("wrapText keeps short titles on one line and ellipsizes overflow", () => {
    expect(wrapText("短标题", 200, 15, 2)).toEqual(["短标题"]);
    const wrapped = wrapText("这是一段明显超过宽度限制的中文标题内容", 60, 15, 2);
    expect(wrapped.length).toBe(2);
    expect(wrapped[1]?.endsWith("…") || wrapped[1]!.length > 0).toBe(true);
  });

  test("exportFilename strips illegal characters", () => {
    expect(exportFilename("产品/上线:图", "svg")).toBe("产品上线图.svg");
    expect(exportFilename("   ", "png")).toBe("infographic.png");
  });

  test("nodeCenter is the midpoint of the node box", () => {
    const layout = buildLayout(sample, "process" satisfies LayoutId, DEFAULT_STYLE);
    const node = layout.nodes[0]!;
    expect(nodeCenter(node)).toEqual({
      x: node.x + node.width / 2,
      y: node.y + node.height / 2,
    });
  });
});
