import { describe, expect, test } from "bun:test";
import {
  DEFAULT_FEEL,
  DEFAULT_PRESET_ID,
  FEEL_BOUNDS,
  FEEL_PRESETS,
  PRESET_IDS,
  applyPreset,
  clampNumber,
  feelEqual,
  getPreset,
  glowShadow,
  isDarkCanvas,
  isFeelPresetId,
  matchPresetId,
  normalizeFeel,
  normalizeHexColor,
  normalizeTransition,
  toMotionTransition,
  validatePreset,
} from "./feel";

describe("feel presets", () => {
  test("ships four curated presets with Chinese labels", () => {
    expect(FEEL_PRESETS.map((preset) => preset.id)).toEqual([...PRESET_IDS]);
    expect(FEEL_PRESETS.map((preset) => preset.label)).toEqual([
      "Apple 克制",
      "清脆回弹",
      "厚重阻尼",
      "霓虹实验",
    ]);
  });

  test("every preset stays inside bounds after normalization", () => {
    for (const preset of FEEL_PRESETS) {
      expect(validatePreset(preset)).toBe(true);
    }
  });

  test("rejects unknown preset ids and falls back to Apple", () => {
    expect(isFeelPresetId("apple")).toBe(true);
    expect(isFeelPresetId("css")).toBe(false);
    expect(getPreset("nope")).toBeNull();
    expect(applyPreset("nope").presetId).toBe(DEFAULT_PRESET_ID);
    expect(feelEqual(applyPreset("neon").values, FEEL_PRESETS[3]!.values)).toBe(
      true,
    );
  });

  test("matches a preset only when the full feel is identical", () => {
    expect(matchPresetId(DEFAULT_FEEL)).toBe("apple");
    expect(
      matchPresetId({
        ...DEFAULT_FEEL,
        cards: { ...DEFAULT_FEEL.cards, radius: 40 },
      }),
    ).toBeNull();
  });
});

describe("feel normalization", () => {
  test("clamps numbers to bounds and step", () => {
    expect(clampNumber(999, FEEL_BOUNDS.cards.radius, 28)).toBe(56);
    expect(clampNumber(-4, FEEL_BOUNDS.cards.radius, 28)).toBe(8);
    expect(clampNumber(0.426, FEEL_BOUNDS.cards.glowOpacity, 0.42)).toBe(0.43);
    expect(clampNumber("nope", FEEL_BOUNDS.title.weight, 460)).toBe(460);
  });

  test("normalizes hex colors and falls back on invalid input", () => {
    expect(normalizeHexColor("#ABC", "#000000")).toBe("#aabbcc");
    expect(normalizeHexColor("#5B7CFA", "#000000")).toBe("#5b7cfa");
    expect(normalizeHexColor("blue", "#5b7cfa")).toBe("#5b7cfa");
  });

  test("fills missing folders from defaults and trims title text", () => {
    const next = normalizeFeel({
      title: { text: "  可变字重  ", weight: 1200 },
      cards: { radius: 2 },
    });
    expect(next.title.text).toBe("可变字重");
    expect(next.title.weight).toBe(900);
    expect(next.cards.radius).toBe(8);
    expect(next.palette.accent).toBe(DEFAULT_FEEL.palette.accent);
  });

  test("keeps spring and easing transitions, rejects unknown shapes", () => {
    expect(
      normalizeTransition(
        { type: "spring", visualDuration: 0.3, bounce: 0.4 },
        DEFAULT_FEEL.button.transition,
      ),
    ).toEqual({ type: "spring", visualDuration: 0.3, bounce: 0.4 });
    expect(
      normalizeTransition(
        { type: "easing", duration: 0.5, ease: [0.2, 0, 0.2, 1] },
        DEFAULT_FEEL.button.transition,
      ),
    ).toEqual({ type: "easing", duration: 0.5, ease: [0.2, 0, 0.2, 1] });
    expect(normalizeTransition("spring", DEFAULT_FEEL.cards.transition)).toEqual(
      DEFAULT_FEEL.cards.transition,
    );
  });

  test("maps DialKit transitions onto Motion spring or easing configs", () => {
    expect(
      toMotionTransition({ type: "spring", visualDuration: 0.4, bounce: 0.2 }),
    ).toEqual({ type: "spring", visualDuration: 0.4, bounce: 0.2 });
    expect(
      toMotionTransition({
        type: "spring",
        stiffness: 140,
        damping: 20,
        mass: 1.4,
      }),
    ).toEqual({ type: "spring", stiffness: 140, damping: 20, mass: 1.4 });
    expect(
      toMotionTransition({
        type: "easing",
        duration: 0.3,
        ease: [0.25, 0.1, 0.25, 1],
      }),
    ).toEqual({ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] });
  });

  test("builds a glow shadow from color, blur, and opacity", () => {
    expect(glowShadow("#9eb4ff", 36, 0.42)).toContain("#9eb4ff");
    expect(glowShadow("#9eb4ff", 36, 0.42)).toContain("36px");
    expect(glowShadow("oklch(0.8 0.1 250)", 20, 0.5)).toContain("oklch(0.8 0.1 250)");
    expect(isDarkCanvas("#10131c")).toBe(true);
    expect(isDarkCanvas("#f3efe6")).toBe(false);
  });
});
