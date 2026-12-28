import { describe, expect, test } from "bun:test";
import { PARAM_LIMITS, PRESET_IDS } from "./effect-config";
import {
  DEFAULT_PRESET_ID,
  PRESET_LIST,
  PRESETS,
  defaultsForPreset,
  getPreset,
  presetDefaultsAreInRange,
} from "./presets";

describe("particle VFX presets", () => {
  test("ships the four required presets with unique ids and Chinese names", () => {
    expect(PRESET_LIST).toHaveLength(4);
    expect(PRESET_LIST.map((preset) => preset.id)).toEqual([...PRESET_IDS]);
    expect(new Set(PRESET_LIST.map((preset) => preset.name)).size).toBe(4);
    expect(PRESETS.sparks.name).toBe("火花");
    expect(PRESETS.trails.name).toBe("光轨");
    expect(PRESETS.fireflies.name).toBe("萤火");
    expect(PRESETS.burst.name).toBe("爆发");
  });

  test("every preset default sits inside the slider ranges", () => {
    expect(presetDefaultsAreInRange()).toBe(true);
    for (const preset of PRESET_LIST) {
      for (const key of Object.keys(PARAM_LIMITS) as Array<keyof typeof PARAM_LIMITS>) {
        expect(preset.defaults[key]).toBeGreaterThanOrEqual(PARAM_LIMITS[key].min);
        expect(preset.defaults[key]).toBeLessThanOrEqual(PARAM_LIMITS[key].max);
      }
    }
  });

  test("getPreset and defaultsForPreset return clamped copies", () => {
    expect(getPreset(DEFAULT_PRESET_ID).id).toBe("sparks");
    const sparks = defaultsForPreset("sparks");
    expect(sparks).toEqual(PRESETS.sparks.defaults);
    sparks.hue = 0;
    expect(PRESETS.sparks.defaults.hue).toBe(28);
  });
});
