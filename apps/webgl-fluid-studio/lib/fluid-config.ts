export type FluidConfig = {
  curl: number;
  dissipation: number;
  splatRadius: number;
  bloom: number;
};

export type FluidConfigKey = keyof FluidConfig;

export const CONFIG_LIMITS: Record<
  FluidConfigKey,
  { min: number; max: number; step: number }
> = {
  curl: { min: 0, max: 50, step: 1 },
  dissipation: { min: 0.9, max: 1, step: 0.001 },
  splatRadius: { min: 0.08, max: 0.8, step: 0.01 },
  bloom: { min: 0, max: 1.6, step: 0.02 },
};

export const DEFAULT_FLUID_CONFIG: FluidConfig = {
  curl: 32,
  dissipation: 0.994,
  splatRadius: 0.42,
  bloom: 0.72,
};

export const CONFIG_LABELS: Record<FluidConfigKey, string> = {
  curl: "黏度 / 涡度",
  dissipation: "扩散衰减",
  splatRadius: "笔刷半径",
  bloom: "光晕强度",
};

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampConfigValue(key: FluidConfigKey, value: number): number {
  const { min, max } = CONFIG_LIMITS[key];
  return clampNumber(value, min, max);
}

export function clampConfig(input: Partial<FluidConfig> | FluidConfig): FluidConfig {
  return {
    curl: clampConfigValue("curl", input.curl ?? DEFAULT_FLUID_CONFIG.curl),
    dissipation: clampConfigValue(
      "dissipation",
      input.dissipation ?? DEFAULT_FLUID_CONFIG.dissipation,
    ),
    splatRadius: clampConfigValue(
      "splatRadius",
      input.splatRadius ?? DEFAULT_FLUID_CONFIG.splatRadius,
    ),
    bloom: clampConfigValue("bloom", input.bloom ?? DEFAULT_FLUID_CONFIG.bloom),
  };
}

export function applyConfigPatch(
  current: FluidConfig,
  patch: Partial<FluidConfig>,
): FluidConfig {
  return clampConfig({ ...current, ...patch });
}

/** Map UI dissipation (closer to 1 = longer trails) to per-frame dye fade. */
export function dyeFadeFromDissipation(dissipation: number): number {
  const clamped = clampConfigValue("dissipation", dissipation);
  return clamped;
}

export function velocityFadeFromDissipation(dissipation: number): number {
  const clamped = clampConfigValue("dissipation", dissipation);
  return Math.min(0.999, clamped - 0.012);
}
