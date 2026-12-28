import { describe, expect, test } from "bun:test";
import {
  parseInfographic,
  parseItemLine,
  splitTitleAndDescription,
  stripBullet,
} from "./parse";
import { SAMPLE_TEXTS } from "./samples";
import { MAX_ITEMS } from "./types";

describe("stripBullet", () => {
  test("removes markdown, numbered, and Chinese list prefixes", () => {
    expect(stripBullet("- 收集素材")).toBe("收集素材");
    expect(stripBullet("1. 对齐目标")).toBe("对齐目标");
    expect(stripBullet("2、做出原型")).toBe("做出原型");
    expect(stripBullet("3）公开发布")).toBe("公开发布");
    expect(stripBullet("（4）回顾")).toBe("回顾");
  });
});

describe("splitTitleAndDescription", () => {
  test("splits on pipe, fullwidth colon, dash, and colon-space", () => {
    expect(splitTitleAndDescription("对齐目标 | 确认用户")).toEqual({
      title: "对齐目标",
      description: "确认用户",
    });
    expect(splitTitleAndDescription("对齐目标｜确认用户")).toEqual({
      title: "对齐目标",
      description: "确认用户",
    });
    expect(splitTitleAndDescription("对齐目标：确认用户")).toEqual({
      title: "对齐目标",
      description: "确认用户",
    });
    expect(splitTitleAndDescription("对齐目标 — 确认用户")).toEqual({
      title: "对齐目标",
      description: "确认用户",
    });
    expect(splitTitleAndDescription("对齐目标: 确认用户")).toEqual({
      title: "对齐目标",
      description: "确认用户",
    });
  });

  test("keeps a bare title when no description is present", () => {
    expect(splitTitleAndDescription("只写标题")).toEqual({
      title: "只写标题",
      description: "",
    });
  });

  test("does not split a clock time that uses a colon without space", () => {
    expect(splitTitleAndDescription("09:00 站会")).toEqual({
      title: "09:00 站会",
      description: "",
    });
  });
});

describe("parseInfographic", () => {
  test("parses title and optional descriptions, skipping empty lines", () => {
    const parsed = parseInfographic({
      title: "  产品上线  ",
      body: "对齐目标 | 确认用户\n\n做出原型\n- 小范围试用：收集反馈\n",
    });

    expect(parsed.title).toBe("产品上线");
    expect(parsed.truncated).toBe(false);
    expect(parsed.items).toEqual([
      { id: "item-1", title: "对齐目标", description: "确认用户" },
      { id: "item-2", title: "做出原型", description: "" },
      { id: "item-3", title: "小范围试用", description: "收集反馈" },
    ]);
  });

  test("falls back to a default title and truncates past the item cap", () => {
    const body = Array.from({ length: MAX_ITEMS + 2 }, (_, i) => `步骤 ${i + 1}`).join(
      "\n",
    );
    const parsed = parseInfographic({ title: "   ", body });
    expect(parsed.title).toBe("未命名信息图");
    expect(parsed.items).toHaveLength(MAX_ITEMS);
    expect(parsed.truncated).toBe(true);
    expect(parsed.items[0]?.title).toBe("步骤 1");
  });

  test("parses every sample text into at least three items", () => {
    expect(SAMPLE_TEXTS.length).toBeGreaterThanOrEqual(2);
    for (const sample of SAMPLE_TEXTS) {
      const parsed = parseInfographic({ title: sample.title, body: sample.body });
      expect(parsed.items.length).toBeGreaterThanOrEqual(3);
      expect(parsed.items.every((item) => item.title.length > 0)).toBe(true);
    }
  });
});

describe("parseItemLine", () => {
  test("returns null for blank lines", () => {
    expect(parseItemLine("   ", 0)).toBeNull();
  });
});
