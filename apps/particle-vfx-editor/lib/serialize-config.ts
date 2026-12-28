import {
  CONFIG_SCHEMA,
  CONFIG_VERSION,
  type EffectConfig,
  type EffectParams,
  type SerializedEffectConfig,
  clampParams,
  isPresetId,
} from "./effect-config";
import { DEFAULT_PRESET_ID, defaultsForPreset, getPreset } from "./presets";

export function serializeEffectConfig(config: EffectConfig): SerializedEffectConfig {
  const presetId = isPresetId(config.presetId) ? config.presetId : DEFAULT_PRESET_ID;
  return {
    schema: CONFIG_SCHEMA,
    version: CONFIG_VERSION,
    engine: "three.quarks",
    presetId,
    params: clampParams(config.params, defaultsForPreset(presetId)),
  };
}

export function stringifyEffectConfig(config: EffectConfig): string {
  return `${JSON.stringify(serializeEffectConfig(config), null, 2)}\n`;
}

export function parseEffectConfig(raw: unknown): EffectConfig {
  const fallback: EffectConfig = {
    presetId: DEFAULT_PRESET_ID,
    params: defaultsForPreset(DEFAULT_PRESET_ID),
  };

  if (!raw || typeof raw !== "object") {
    return fallback;
  }

  const record = raw as Record<string, unknown>;
  const presetId = isPresetId(record.presetId) ? record.presetId : fallback.presetId;
  const defaults = defaultsForPreset(presetId);
  const paramsSource =
    record.params && typeof record.params === "object"
      ? (record.params as Partial<EffectParams>)
      : {};

  return {
    presetId,
    params: clampParams(paramsSource, defaults),
  };
}

export function parseEffectConfigJson(text: string): EffectConfig {
  try {
    return parseEffectConfig(JSON.parse(text) as unknown);
  } catch {
    return {
      presetId: DEFAULT_PRESET_ID,
      params: defaultsForPreset(DEFAULT_PRESET_ID),
    };
  }
}

export function describeEffectConfig(config: EffectConfig): string {
  const preset = getPreset(config.presetId);
  return `${preset.name} · 发射 ${Math.round(config.params.emissionRate)}/秒`;
}

export function exportFilename(presetId: EffectConfig["presetId"], now = new Date()): string {
  const stamp = now.toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return `particle-vfx-${presetId}-${stamp}.json`;
}
