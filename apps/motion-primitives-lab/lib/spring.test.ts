import { describe, expect, test } from "bun:test";
import {
  DEFAULT_SPRING,
  PARAM_BOUNDS,
  SPRING_PRESETS,
  applyPreset,
  clampParam,
  clampSpring,
  getPreset,
  isSpringPresetId,
  matchPresetId,
  validatePreset,
} from "./spring";

describe("spring preset validation", () => {
  test("ships the four curated presets", () => {
    expect(SPRING_PRESETS.map((preset) => preset.id)).toEqual([
      "apple",
      "snappy",
      "soft",
      "css",
    ]);
    expect(SPRING_PRESETS.map((preset) => preset.label)).toEqual([
      "Apple 丝滑",
      "清脆回弹",
      "柔和阻尼",
      "普通 CSS 对比",
    ]);
  });

  test("every preset stays inside the allowed physics bounds", () => {
    for (const preset of SPRING_PRESETS) {
      expect(validatePreset(preset)).toBe(true);
    }
  });

  test("rejects unknown preset ids", () => {
    expect(isSpringPresetId("apple")).toBe(true);
    expect(isSpringPresetId("bounce")).toBe(false);
    expect(getPreset("nope")).toBeNull();
  });

  test("css preset switches feel mode without inventing new physics", () => {
    const applied = applyPreset("css");
    expect(applied.mode).toBe("css");
    expect(applied.presetId).toBe("css");
    expect(applied.spring).toEqual(DEFAULT_SPRING);
  });

  test("unknown preset falls back to Apple 丝滑", () => {
    expect(applyPreset("mystery")).toEqual(applyPreset("apple"));
  });

  test("matchPresetId recognizes exact spring values", () => {
    const snappy = getPreset("snappy");
    expect(snappy).not.toBeNull();
    expect(matchPresetId("spring", snappy!.spring)).toBe("snappy");
    expect(matchPresetId("css", DEFAULT_SPRING)).toBe("css");
    expect(
      matchPresetId("spring", { stiffness: 333, damping: 22, mass: 1.1 }),
    ).toBeNull();
  });
});

describe("parameter clamping", () => {
  test("clamps stiffness, damping, and mass to bounds", () => {
    expect(clampParam("stiffness", 12)).toBe(PARAM_BOUNDS.stiffness.min);
    expect(clampParam("stiffness", 1200)).toBe(PARAM_BOUNDS.stiffness.max);
    expect(clampParam("damping", 1)).toBe(PARAM_BOUNDS.damping.min);
    expect(clampParam("damping", 99)).toBe(PARAM_BOUNDS.damping.max);
    expect(clampParam("mass", 0)).toBe(PARAM_BOUNDS.mass.min);
    expect(clampParam("mass", 9)).toBe(PARAM_BOUNDS.mass.max);
  });

  test("falls back to defaults for non-numeric input", () => {
    expect(clampParam("stiffness", Number.NaN)).toBe(DEFAULT_SPRING.stiffness);
    expect(clampParam("damping", "fast")).toBe(DEFAULT_SPRING.damping);
    expect(clampSpring(null)).toEqual(DEFAULT_SPRING);
  });

  test("snaps values to slider steps", () => {
    expect(clampParam("stiffness", 323)).toBe(320);
    expect(clampParam("mass", 1.24)).toBe(1.2);
    expect(clampSpring({ stiffness: 518, damping: 16.4, mass: 0.56 })).toEqual({
      stiffness: 520,
      damping: 16,
      mass: 0.6,
    });
  });
});
