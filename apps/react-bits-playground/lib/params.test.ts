import { describe, expect, test } from "bun:test";
import { clamp, clampToStep, isHexColor, normalizeHexColor, resetParams } from "./params";
import { clampEffectParams, getEffect, resetEffectParams } from "./effects";

describe("clamp helpers", () => {
  test("clamp keeps values inside the inclusive range", () => {
    expect(clamp(4, 0, 10)).toBe(4);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });

  test("clamp falls back to min for non-finite numbers", () => {
    expect(clamp(Number.NaN, 3, 9)).toBe(3);
    expect(clamp(Number.POSITIVE_INFINITY, 3, 9)).toBe(3);
  });

  test("clampToStep snaps to the nearest step after bounding", () => {
    expect(clampToStep(1.24, 0.8, 6, 0.1)).toBe(1.2);
    expect(clampToStep(12.6, 10, 36, 1)).toBe(13);
    expect(clampToStep(-4, 10, 36, 1)).toBe(10);
  });

  test("resetParams returns a deep copy of defaults", () => {
    const defaults = { speed: 1, palette: ["#5227FF", "#7cff67"] };
    const reset = resetParams(defaults);
    expect(reset).toEqual(defaults);
    expect(reset).not.toBe(defaults);
    expect(reset.palette).not.toBe(defaults.palette);
  });

  test("normalizeHexColor accepts short and long hex values", () => {
    expect(isHexColor("#fff")).toBe(true);
    expect(normalizeHexColor("#FFF", "#000000")).toBe("#ffffff");
    expect(normalizeHexColor("nope", "#7cff67")).toBe("#7cff67");
  });
});

describe("effect parameter clamping and reset", () => {
  test("BlurText delay and blur are clamped to control ranges", () => {
    const effect = getEffect("blur-text");
    const clamped = clampEffectParams(effect, {
      ...effect.defaults,
      delay: 999,
      blur: -8,
      text: "这是一段明显超过三十二个字的试玩文案用来确认会被截断处理掉多余内容",
    });
    expect(clamped.delay).toBe(280);
    expect(clamped.blur).toBe(2);
    expect(String(clamped.text).length).toBe(32);
  });

  test("resetEffectParams restores the catalog defaults", () => {
    const effect = getEffect("aurora");
    const reset = resetEffectParams(effect);
    expect(reset).toEqual(effect.defaults);
    expect(reset).not.toBe(effect.defaults);
  });

  test("unknown select values fall back to the default option", () => {
    const effect = getEffect("blur-text");
    const clamped = clampEffectParams(effect, {
      ...effect.defaults,
      direction: "diagonal",
    });
    expect(clamped.direction).toBe("top");
  });
});
