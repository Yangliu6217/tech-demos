import { describe, expect, test } from "bun:test";
import { PARAM_LIMITS } from "./effect-config";
import { defaultsForPreset } from "./presets";
import {
  describeEffectConfig,
  exportFilename,
  parseEffectConfig,
  parseEffectConfigJson,
  serializeEffectConfig,
  stringifyEffectConfig,
} from "./serialize-config";

describe("effect config serialization", () => {
  test("serializeEffectConfig writes a stable three.quarks payload", () => {
    const payload = serializeEffectConfig({
      presetId: "trails",
      params: defaultsForPreset("trails"),
    });
    expect(payload).toEqual({
      schema: "particle-vfx-editor",
      version: 1,
      engine: "three.quarks",
      presetId: "trails",
      params: defaultsForPreset("trails"),
    });
  });

  test("stringify and parse round-trip a live editor config", () => {
    const original = {
      presetId: "burst" as const,
      params: {
        ...defaultsForPreset("burst"),
        emissionRate: 33,
        hue: 200,
      },
    };
    const text = stringifyEffectConfig(original);
    expect(text.endsWith("\n")).toBe(true);
    expect(parseEffectConfigJson(text)).toEqual(original);
  });

  test("parse clamps out-of-range params and falls back on unknown presets", () => {
    const parsed = parseEffectConfig({
      presetId: "not-a-preset",
      params: {
        emissionRate: 999,
        particleSize: -1,
        lifetime: 1.2,
      },
    });
    expect(parsed.presetId).toBe("sparks");
    expect(parsed.params.emissionRate).toBe(PARAM_LIMITS.emissionRate.max);
    expect(parsed.params.particleSize).toBe(PARAM_LIMITS.particleSize.min);
    expect(parsed.params.lifetime).toBe(1.2);
    expect(parsed.params.speed).toBe(defaultsForPreset("sparks").speed);
  });

  test("invalid JSON falls back to the default sparks config", () => {
    expect(parseEffectConfigJson("{nope")).toEqual({
      presetId: "sparks",
      params: defaultsForPreset("sparks"),
    });
    expect(parseEffectConfig(null).presetId).toBe("sparks");
  });

  test("export helpers produce a readable filename and summary", () => {
    const name = exportFilename("fireflies", new Date("2026-12-28T08:00:00.000Z"));
    expect(name).toBe("particle-vfx-fireflies-2026-12-28-08-00-00.json");
    expect(
      describeEffectConfig({
        presetId: "fireflies",
        params: defaultsForPreset("fireflies"),
      }),
    ).toContain("萤火");
  });
});
