import { describe, expect, test } from "bun:test";
import {
  DEFAULT_PALETTE_ID,
  PALETTES,
  getPalette,
  isPaletteId,
  pickPaletteColor,
} from "./palettes";

describe("palette definitions", () => {
  test("ships the four curated Chinese presets", () => {
    expect(PALETTES.map((palette) => palette.name)).toEqual([
      "欧泊流光",
      "极光夜幕",
      "东方水墨",
      "液态霓虹",
    ]);
    expect(PALETTES.map((palette) => palette.id)).toEqual([
      "opal",
      "aurora",
      "ink",
      "neon",
    ]);
  });

  test("each palette has a background, at least three colors, and a blend mode", () => {
    for (const palette of PALETTES) {
      expect(palette.background).toHaveLength(3);
      expect(palette.colors.length).toBeGreaterThanOrEqual(3);
      expect(["glow", "ink"]).toContain(palette.blend);
      for (const channel of palette.background) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(1);
      }
      for (const color of palette.colors) {
        expect(color).toHaveLength(3);
      }
    }
  });

  test("ink wash uses paper blend while the others glow", () => {
    expect(getPalette("ink").blend).toBe("ink");
    expect(getPalette("opal").blend).toBe("glow");
    expect(getPalette("aurora").blend).toBe("glow");
    expect(getPalette("neon").blend).toBe("glow");
  });

  test("default palette is opal and lookup helpers reject unknown ids", () => {
    expect(DEFAULT_PALETTE_ID).toBe("opal");
    expect(isPaletteId("opal")).toBe(true);
    expect(isPaletteId("sunset")).toBe(false);
    expect(() => getPalette("sunset" as never)).toThrow("Unknown palette");
  });

  test("pickPaletteColor wraps indices", () => {
    const palette = getPalette("neon");
    expect(pickPaletteColor(palette, 0)).toEqual(palette.colors[0]);
    expect(pickPaletteColor(palette, palette.colors.length)).toEqual(
      palette.colors[0],
    );
    expect(pickPaletteColor(palette, -1)).toEqual(
      palette.colors[palette.colors.length - 1],
    );
  });
});
