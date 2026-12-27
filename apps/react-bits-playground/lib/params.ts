export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampToStep(value: number, min: number, max: number, step: number): number {
  const bounded = clamp(value, min, max);
  if (!Number.isFinite(step) || step <= 0) return bounded;
  const steps = Math.round((bounded - min) / step);
  const snapped = min + steps * step;
  const precision = step < 1 ? Math.max(0, -Math.floor(Math.log10(step))) : 0;
  return clamp(Number(snapped.toFixed(precision + 2)), min, max);
}

export function resetParams<T extends Record<string, unknown>>(defaults: T): T {
  return structuredClone(defaults);
}

export function isHexColor(value: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

export function normalizeHexColor(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (!isHexColor(trimmed)) return fallback;
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return trimmed.toLowerCase();
}
