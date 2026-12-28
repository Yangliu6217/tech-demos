export type SakugaTune = {
  fxScale: number;
  stiffness: number;
  sfxSize: number;
  onTwos: boolean;
};

export const DEFAULT_TUNE: SakugaTune = {
  fxScale: 1,
  stiffness: 1,
  sfxSize: 1,
  onTwos: true,
};

export const TUNE_LIMITS = {
  fxScale: { min: 0.4, max: 1.8, step: 0.05 },
  stiffness: { min: 0.4, max: 2, step: 0.05 },
  sfxSize: { min: 0.5, max: 1.8, step: 0.05 },
} as const;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeTune(input: Partial<SakugaTune> | SakugaTune): SakugaTune {
  return {
    fxScale: clamp(
      Number(input.fxScale ?? DEFAULT_TUNE.fxScale),
      TUNE_LIMITS.fxScale.min,
      TUNE_LIMITS.fxScale.max,
    ),
    stiffness: clamp(
      Number(input.stiffness ?? DEFAULT_TUNE.stiffness),
      TUNE_LIMITS.stiffness.min,
      TUNE_LIMITS.stiffness.max,
    ),
    sfxSize: clamp(
      Number(input.sfxSize ?? DEFAULT_TUNE.sfxSize),
      TUNE_LIMITS.sfxSize.min,
      TUNE_LIMITS.sfxSize.max,
    ),
    onTwos: input.onTwos ?? DEFAULT_TUNE.onTwos,
  };
}

export function resetTune(): SakugaTune {
  return { ...DEFAULT_TUNE };
}
