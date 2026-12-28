export const GRID_COLS = 12;
export const GRID_ROWS = 8;
export const GRID_SIZE = GRID_COLS * GRID_ROWS;

export const EASING_PRESETS = [
  "outElastic",
  "outExpo",
  "inOutSine",
  "outBack",
  "outQuad",
  "inOutCubic",
  "outBounce",
  "linear",
] as const;

export type EasingPreset = (typeof EASING_PRESETS)[number];

export const WAVE_ORIGIN_MODES = [
  "click",
  "center",
  "diagonal",
  "edges",
] as const;

export type WaveOriginMode = (typeof WAVE_ORIGIN_MODES)[number];

export const WAVE_ORIGIN_LABELS: Record<WaveOriginMode, string> = {
  click: "点击位置",
  center: "中心扩散",
  diagonal: "左上到右下",
  edges: "边缘向内",
};

export const STUDIO_MODES = ["grid", "svg"] as const;
export type StudioMode = (typeof STUDIO_MODES)[number];

export const PARAM_LIMITS = {
  staggerDelay: { min: 8, max: 180, step: 1 },
  duration: { min: 240, max: 2400, step: 20 },
  scaleIntensity: { min: 0.2, max: 1.8, step: 0.05 },
  rotationIntensity: { min: 0, max: 180, step: 1 },
} as const;

export type ChoreographyParams = {
  staggerDelay: number;
  duration: number;
  easing: EasingPreset;
  originMode: WaveOriginMode;
  scaleIntensity: number;
  rotationIntensity: number;
};

export const DEFAULT_PARAMS: ChoreographyParams = {
  staggerDelay: 42,
  duration: 780,
  easing: "outElastic",
  originMode: "click",
  scaleIntensity: 1,
  rotationIntensity: 28,
};
