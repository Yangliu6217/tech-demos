import { describe, expect, test } from "bun:test";
import { STYLE_CATALOG, STYLE_BY_ID, getStyle } from "./catalog";
import { STYLE_IDS } from "@/lib/storyboard/types";

describe("style catalog", () => {
  test("contains exactly the eight required styles", () => {
    expect(STYLE_CATALOG).toHaveLength(8);
    expect(STYLE_CATALOG.map((style) => style.id)).toEqual([...STYLE_IDS]);
  });

  test("each style has a distinct Chinese name and procedural notes", () => {
    const names = new Set(STYLE_CATALOG.map((style) => style.name));
    expect(names.size).toBe(8);
    for (const style of STYLE_CATALOG) {
      expect(style.essence.length).toBeGreaterThan(20);
      expect(style.materials.length).toBeGreaterThanOrEqual(3);
      expect(style.palette.length).toBeGreaterThanOrEqual(4);
      expect(getStyle(style.id).nameEn).toBe(style.nameEn);
      expect(STYLE_BY_ID[style.id].id).toBe(style.id);
    }
  });
});
