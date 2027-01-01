import { describe, expect, test } from "bun:test";
import { clamp, clampToStep, isHexColor, normalizeHexColor, resetParams } from "./params";
import { clampComponentParams, getComponent, resetComponentParams } from "./catalog";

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
    const defaults = { speed: 1, fill: "#ffffff" };
    const reset = resetParams(defaults);
    expect(reset).toEqual(defaults);
    expect(reset).not.toBe(defaults);
  });

  test("normalizeHexColor accepts short and long hex values", () => {
    expect(isHexColor("#fff")).toBe(true);
    expect(normalizeHexColor("#FFF", "#000000")).toBe("#ffffff");
    expect(normalizeHexColor("nope", "#7cff67")).toBe("#7cff67");
  });
});

describe("component parameter defaults and clamping", () => {
  test("spotlight defaults match the catalog", () => {
    const component = getComponent("spotlight");
    expect(component.defaults).toEqual({
      fill: "#ffffff",
      intensity: 0.28,
      duration: 2,
    });
  });

  test("numeric controls clamp to their ranges", () => {
    const beams = getComponent("background-beams");
    const clamped = clampComponentParams(beams, {
      ...beams.defaults,
      speed: 9,
      intensity: -1,
    });
    expect(clamped.speed).toBe(2.4);
    expect(clamped.intensity).toBe(0.2);

    const card = getComponent("3d-card");
    const cardClamped = clampComponentParams(card, {
      ...card.defaults,
      tilt: 99,
      scale: 0.2,
      lift: 8,
    });
    expect(cardClamped.tilt).toBe(28);
    expect(cardClamped.scale).toBe(1);
    expect(cardClamped.lift).toBe(20);
  });

  test("text controls truncate to maxLength", () => {
    const component = getComponent("text-generate");
    const clamped = clampComponentParams(component, {
      ...component.defaults,
      words: "这是一段明显超过四十八个字的试玩文案用来确认会被截断处理掉多余内容并且继续写下去直到超出上限为止再补几个字",
    });
    expect(String(clamped.words).length).toBe(48);
  });

  test("unknown select values fall back to the default option", () => {
    const component = getComponent("background-beams");
    const clamped = clampComponentParams(component, {
      ...component.defaults,
      theme: "neon",
    });
    expect(clamped.theme).toBe("aurora");
  });

  test("resetComponentParams restores the catalog defaults", () => {
    const component = getComponent("glowing-border");
    const reset = resetComponentParams(component);
    expect(reset).toEqual(component.defaults);
    expect(reset).not.toBe(component.defaults);
  });
});
