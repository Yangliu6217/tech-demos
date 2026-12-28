import { describe, expect, test } from "bun:test";
import {
  PARAM_LIMITS,
  applyParamPatch,
  clampNumber,
  clampParam,
  clampParams,
  formatParamValue,
  hueToCss,
  hueToRgb,
  isPresetId,
} from "./effect-config";
import { defaultsForPreset } from "./presets";

describe("effect parameter clamping", () => {
  test("clampNumber pins non-finite and out-of-range values", () => {
    expect(clampNumber(Number.NaN, 1, 4)).toBe(1);
    expect(clampNumber(Number.POSITIVE_INFINITY, 1, 4)).toBe(1);
    expect(clampNumber(-8, 1, 4)).toBe(1);
    expect(clampNumber(9, 1, 4)).toBe(4);
    expect(clampNumber(2.5, 1, 4)).toBe(2.5);
  });

  test("clampParam uses each slider's min and max", () => {
    expect(clampParam("emissionRate", -20)).toBe(PARAM_LIMITS.emissionRate.min);
    expect(clampParam("emissionRate", 999)).toBe(PARAM_LIMITS.emissionRate.max);
    expect(clampParam("particleSize", 0)).toBe(PARAM_LIMITS.particleSize.min);
    expect(clampParam("lifetime", 20)).toBe(PARAM_LIMITS.lifetime.max);
    expect(clampParam("gravity", -99)).toBe(PARAM_LIMITS.gravity.min);
    expect(clampParam("hue", 720)).toBe(PARAM_LIMITS.hue.max);
  });

  test("clampParams fills missing keys from the fallback preset", () => {
    const fallback = defaultsForPreset("fireflies");
    expect(clampParams({}, fallback)).toEqual(fallback);
    expect(clampParams({ speed: 100, hue: -4 }, fallback)).toEqual({
      ...fallback,
      speed: PARAM_LIMITS.speed.max,
      hue: PARAM_LIMITS.hue.min,
    });
  });

  test("applyParamPatch only changes provided keys and still clamps", () => {
    const current = defaultsForPreset("sparks");
    const next = applyParamPatch(current, { emissionRate: 400, gravity: 2 });
    expect(next.emissionRate).toBe(PARAM_LIMITS.emissionRate.max);
    expect(next.gravity).toBe(2);
    expect(next.particleSize).toBe(current.particleSize);
    expect(next.hue).toBe(current.hue);
  });

  test("hue helpers stay in a valid RGB / CSS range", () => {
    const orange = hueToRgb(28);
    expect(orange.r).toBeGreaterThan(orange.b);
    expect(hueToCss(188)).toMatch(/^#[0-9a-f]{6}$/);
    expect(isPresetId("trails")).toBe(true);
    expect(isPresetId("laser")).toBe(false);
    expect(formatParamValue("lifetime", 1.5)).toBe("1.50秒");
  });
});
