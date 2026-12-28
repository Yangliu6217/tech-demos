import { describe, expect, test } from "bun:test";
import {
  CONFIG_LIMITS,
  DEFAULT_FLUID_CONFIG,
  applyConfigPatch,
  clampConfig,
  clampConfigValue,
  dyeFadeFromDissipation,
  velocityFadeFromDissipation,
} from "./fluid-config";

describe("fluid config clamping and presets", () => {
  test("default preset sits inside every slider range", () => {
    expect(DEFAULT_FLUID_CONFIG.curl).toBeGreaterThanOrEqual(CONFIG_LIMITS.curl.min);
    expect(DEFAULT_FLUID_CONFIG.curl).toBeLessThanOrEqual(CONFIG_LIMITS.curl.max);
    expect(DEFAULT_FLUID_CONFIG.dissipation).toBeGreaterThanOrEqual(
      CONFIG_LIMITS.dissipation.min,
    );
    expect(DEFAULT_FLUID_CONFIG.dissipation).toBeLessThanOrEqual(
      CONFIG_LIMITS.dissipation.max,
    );
    expect(DEFAULT_FLUID_CONFIG.splatRadius).toBeGreaterThanOrEqual(
      CONFIG_LIMITS.splatRadius.min,
    );
    expect(DEFAULT_FLUID_CONFIG.bloom).toBeLessThanOrEqual(CONFIG_LIMITS.bloom.max);
  });

  test("clampConfig fills missing keys from the default preset", () => {
    expect(clampConfig({})).toEqual(DEFAULT_FLUID_CONFIG);
  });

  test("clampConfigValue pins out-of-range and non-finite numbers", () => {
    expect(clampConfigValue("curl", -12)).toBe(CONFIG_LIMITS.curl.min);
    expect(clampConfigValue("curl", 99)).toBe(CONFIG_LIMITS.curl.max);
    expect(clampConfigValue("bloom", Number.NaN)).toBe(CONFIG_LIMITS.bloom.min);
    expect(clampConfigValue("splatRadius", Number.POSITIVE_INFINITY)).toBe(
      CONFIG_LIMITS.splatRadius.min,
    );
  });

  test("applyConfigPatch only changes provided keys and still clamps", () => {
    const next = applyConfigPatch(DEFAULT_FLUID_CONFIG, {
      curl: 80,
      bloom: 0.2,
    });
    expect(next.curl).toBe(CONFIG_LIMITS.curl.max);
    expect(next.bloom).toBe(0.2);
    expect(next.dissipation).toBe(DEFAULT_FLUID_CONFIG.dissipation);
    expect(next.splatRadius).toBe(DEFAULT_FLUID_CONFIG.splatRadius);
  });

  test("velocity fade is slightly stronger than dye fade", () => {
    const dye = dyeFadeFromDissipation(DEFAULT_FLUID_CONFIG.dissipation);
    const velocity = velocityFadeFromDissipation(DEFAULT_FLUID_CONFIG.dissipation);
    expect(velocity).toBeLessThan(dye);
    expect(dyeFadeFromDissipation(0.2)).toBe(CONFIG_LIMITS.dissipation.min);
  });
});
