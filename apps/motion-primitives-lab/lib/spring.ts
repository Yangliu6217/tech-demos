export type FeelMode = "spring" | "css";

export type SpringParams = {
  stiffness: number;
  damping: number;
  mass: number;
};

export type SpringPresetId = "apple" | "snappy" | "soft" | "css";

export type SpringPreset = {
  id: SpringPresetId;
  label: string;
  description: string;
  mode: FeelMode;
  spring: SpringParams;
};

export const PARAM_BOUNDS = {
  stiffness: { min: 40, max: 800, step: 10 },
  damping: { min: 4, max: 80, step: 1 },
  mass: { min: 0.1, max: 3, step: 0.1 },
} as const;

export const DEFAULT_SPRING: SpringParams = {
  stiffness: 320,
  damping: 30,
  mass: 1,
};

export const DEFAULT_PRESET_ID: SpringPresetId = "apple";

export const SPRING_PRESETS: readonly SpringPreset[] = [
  {
    id: "apple",
    label: "Apple 丝滑",
    description: "接近系统控件的克制回弹",
    mode: "spring",
    spring: { stiffness: 320, damping: 30, mass: 1 },
  },
  {
    id: "snappy",
    label: "清脆回弹",
    description: "更高刚度、更轻质量，落点干脆",
    mode: "spring",
    spring: { stiffness: 520, damping: 16, mass: 0.6 },
  },
  {
    id: "soft",
    label: "柔和阻尼",
    description: "更沉、更慢，适合大面积形变",
    mode: "spring",
    spring: { stiffness: 140, damping: 26, mass: 1.4 },
  },
  {
    id: "css",
    label: "普通 CSS 对比",
    description: "改用固定时长的 CSS 过渡",
    mode: "css",
    spring: { stiffness: 320, damping: 30, mass: 1 },
  },
] as const;

export const CSS_TRANSITION = {
  durationMs: 420,
  easing: "cubic-bezier(0.4, 0, 0.2, 1)",
} as const;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function roundToStep(value: number, step: number): number {
  const rounded = Math.round(value / step) * step;
  const decimals = String(step).includes(".")
    ? (String(step).split(".")[1]?.length ?? 0)
    : 0;
  return Number(rounded.toFixed(decimals));
}

export function clampParam(
  key: keyof SpringParams,
  value: unknown,
): number {
  const bounds = PARAM_BOUNDS[key];
  const fallback = DEFAULT_SPRING[key];
  const numeric = isFiniteNumber(value) ? value : fallback;
  const clamped = Math.min(bounds.max, Math.max(bounds.min, numeric));
  return roundToStep(clamped, bounds.step);
}

export function clampSpring(
  input: Partial<Record<keyof SpringParams, unknown>> | null | undefined,
): SpringParams {
  return {
    stiffness: clampParam("stiffness", input?.stiffness),
    damping: clampParam("damping", input?.damping),
    mass: clampParam("mass", input?.mass),
  };
}

export function isSpringPresetId(value: unknown): value is SpringPresetId {
  return (
    value === "apple" ||
    value === "snappy" ||
    value === "soft" ||
    value === "css"
  );
}

export function getPreset(id: unknown): SpringPreset | null {
  if (!isSpringPresetId(id)) return null;
  return SPRING_PRESETS.find((preset) => preset.id === id) ?? null;
}

export function validatePreset(preset: SpringPreset): boolean {
  if (!isSpringPresetId(preset.id)) return false;
  if (preset.mode !== "spring" && preset.mode !== "css") return false;
  if (!preset.label.trim()) return false;

  const clamped = clampSpring(preset.spring);
  return (
    clamped.stiffness === preset.spring.stiffness &&
    clamped.damping === preset.spring.damping &&
    clamped.mass === preset.spring.mass
  );
}

export function applyPreset(id: unknown): {
  presetId: SpringPresetId;
  mode: FeelMode;
  spring: SpringParams;
} {
  const preset = getPreset(id) ?? getPreset(DEFAULT_PRESET_ID);
  if (!preset) {
    return {
      presetId: DEFAULT_PRESET_ID,
      mode: "spring",
      spring: { ...DEFAULT_SPRING },
    };
  }

  return {
    presetId: preset.id,
    mode: preset.mode,
    spring: clampSpring(preset.spring),
  };
}

export function springsEqual(a: SpringParams, b: SpringParams): boolean {
  return (
    a.stiffness === b.stiffness && a.damping === b.damping && a.mass === b.mass
  );
}

export function matchPresetId(
  mode: FeelMode,
  spring: SpringParams,
): SpringPresetId | null {
  if (mode === "css") return "css";
  const match = SPRING_PRESETS.find(
    (preset) => preset.mode === "spring" && springsEqual(preset.spring, spring),
  );
  return match?.id ?? null;
}

export function toMotionSpring(spring: SpringParams) {
  return {
    type: "spring" as const,
    stiffness: spring.stiffness,
    damping: spring.damping,
    mass: spring.mass,
  };
}

export function toCssTransition() {
  return {
    duration: CSS_TRANSITION.durationMs / 1000,
    ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
  };
}
