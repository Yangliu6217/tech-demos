export const PRESET_IDS = ["sparks", "trails", "fireflies", "burst"] as const;

export type PresetId = (typeof PRESET_IDS)[number];

export type EffectParams = {
  emissionRate: number;
  particleSize: number;
  lifetime: number;
  speed: number;
  gravity: number;
  hue: number;
};

export type EffectParamKey = keyof EffectParams;

export type EffectConfig = {
  presetId: PresetId;
  params: EffectParams;
};

export const CONFIG_SCHEMA = "particle-vfx-editor" as const;
export const CONFIG_VERSION = 1 as const;

export type SerializedEffectConfig = {
  schema: typeof CONFIG_SCHEMA;
  version: typeof CONFIG_VERSION;
  engine: "three.quarks";
  presetId: PresetId;
  params: EffectParams;
};

export const PARAM_LIMITS: Record<
  EffectParamKey,
  { min: number; max: number; step: number }
> = {
  emissionRate: { min: 0, max: 240, step: 1 },
  particleSize: { min: 0.04, max: 1.6, step: 0.01 },
  lifetime: { min: 0.2, max: 6, step: 0.05 },
  speed: { min: 0, max: 18, step: 0.1 },
  gravity: { min: -4, max: 18, step: 0.1 },
  hue: { min: 0, max: 360, step: 1 },
};

export const PARAM_LABELS: Record<EffectParamKey, string> = {
  emissionRate: "发射率",
  particleSize: "粒子尺寸",
  lifetime: "寿命",
  speed: "速度",
  gravity: "重力",
  hue: "颜色",
};

export const PARAM_UNITS: Record<EffectParamKey, string> = {
  emissionRate: "/秒",
  particleSize: "",
  lifetime: "秒",
  speed: "",
  gravity: "",
  hue: "°",
};

export function isPresetId(value: unknown): value is PresetId {
  return typeof value === "string" && (PRESET_IDS as readonly string[]).includes(value);
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampParam(key: EffectParamKey, value: number): number {
  const { min, max } = PARAM_LIMITS[key];
  return clampNumber(value, min, max);
}

export function clampParams(
  input: Partial<EffectParams> | EffectParams,
  fallback: EffectParams,
): EffectParams {
  return {
    emissionRate: clampParam(
      "emissionRate",
      input.emissionRate ?? fallback.emissionRate,
    ),
    particleSize: clampParam(
      "particleSize",
      input.particleSize ?? fallback.particleSize,
    ),
    lifetime: clampParam("lifetime", input.lifetime ?? fallback.lifetime),
    speed: clampParam("speed", input.speed ?? fallback.speed),
    gravity: clampParam("gravity", input.gravity ?? fallback.gravity),
    hue: clampParam("hue", input.hue ?? fallback.hue),
  };
}

export function applyParamPatch(
  current: EffectParams,
  patch: Partial<EffectParams>,
): EffectParams {
  return clampParams({ ...current, ...patch }, current);
}

export function hueToRgb(hue: number): { r: number; g: number; b: number } {
  const h = ((clampParam("hue", hue) % 360) + 360) % 360;
  const s = 0.86;
  const l = 0.58;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (h < 60) {
    rp = c;
    gp = x;
  } else if (h < 120) {
    rp = x;
    gp = c;
  } else if (h < 180) {
    gp = c;
    bp = x;
  } else if (h < 240) {
    gp = x;
    bp = c;
  } else if (h < 300) {
    rp = x;
    bp = c;
  } else {
    rp = c;
    bp = x;
  }
  return { r: rp + m, g: gp + m, b: bp + m };
}

export function hueToCss(hue: number): string {
  const { r, g, b } = hueToRgb(hue);
  const toByte = (channel: number) =>
    Math.round(clampNumber(channel, 0, 1) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

export function formatParamValue(key: EffectParamKey, value: number): string {
  if (key === "emissionRate" || key === "hue") {
    return `${Math.round(value)}${PARAM_UNITS[key]}`;
  }
  if (key === "particleSize") return value.toFixed(2);
  return `${value.toFixed(2)}${PARAM_UNITS[key]}`;
}
