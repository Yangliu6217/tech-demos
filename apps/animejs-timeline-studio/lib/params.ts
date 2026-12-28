import {
  DEFAULT_PARAMS,
  EASING_PRESETS,
  PARAM_LIMITS,
  WAVE_ORIGIN_MODES,
  type ChoreographyParams,
  type EasingPreset,
  type WaveOriginMode,
} from "./constants";

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampParam(
  key: keyof typeof PARAM_LIMITS,
  value: number,
): number {
  const { min, max } = PARAM_LIMITS[key];
  return clamp(value, min, max);
}

export function isEasingPreset(value: string): value is EasingPreset {
  return (EASING_PRESETS as readonly string[]).includes(value);
}

export function isWaveOriginMode(value: string): value is WaveOriginMode {
  return (WAVE_ORIGIN_MODES as readonly string[]).includes(value);
}

export function clampChoreographyParams(
  input: Partial<ChoreographyParams> | Record<string, unknown>,
): ChoreographyParams {
  const easingRaw = String(input.easing ?? DEFAULT_PARAMS.easing);
  const originRaw = String(input.originMode ?? DEFAULT_PARAMS.originMode);

  return {
    staggerDelay: clampParam(
      "staggerDelay",
      Number(input.staggerDelay ?? DEFAULT_PARAMS.staggerDelay),
    ),
    duration: clampParam(
      "duration",
      Number(input.duration ?? DEFAULT_PARAMS.duration),
    ),
    easing: isEasingPreset(easingRaw) ? easingRaw : DEFAULT_PARAMS.easing,
    originMode: isWaveOriginMode(originRaw)
      ? originRaw
      : DEFAULT_PARAMS.originMode,
    scaleIntensity: clampParam(
      "scaleIntensity",
      Number(input.scaleIntensity ?? DEFAULT_PARAMS.scaleIntensity),
    ),
    rotationIntensity: clampParam(
      "rotationIntensity",
      Number(input.rotationIntensity ?? DEFAULT_PARAMS.rotationIntensity),
    ),
  };
}

export function peakScale(scaleIntensity: number): number {
  return Number((1 + 0.42 * clampParam("scaleIntensity", scaleIntensity)).toFixed(3));
}

export function peakRotation(rotationIntensity: number): number {
  return clampParam("rotationIntensity", rotationIntensity);
}
