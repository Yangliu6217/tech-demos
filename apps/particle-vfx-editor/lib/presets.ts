import {
  PARAM_LIMITS,
  type EffectParams,
  type PresetId,
  clampParams,
} from "./effect-config";

export type PresetDefinition = {
  id: PresetId;
  name: string;
  summary: string;
  defaults: EffectParams;
};

export const PRESETS: Record<PresetId, PresetDefinition> = {
  sparks: {
    id: "sparks",
    name: "火花",
    summary: "锥形喷口向上迸射，拉伸光点带着重力回落。",
    defaults: {
      emissionRate: 90,
      particleSize: 0.16,
      lifetime: 1.15,
      speed: 7.4,
      gravity: 9.2,
      hue: 28,
    },
  },
  trails: {
    id: "trails",
    name: "光轨",
    summary: "发射器绕环巡游，three.quarks 拖尾模式留下发光轨迹。",
    defaults: {
      emissionRate: 42,
      particleSize: 0.22,
      lifetime: 1.6,
      speed: 1.4,
      gravity: 0.4,
      hue: 188,
    },
  },
  fireflies: {
    id: "fireflies",
    name: "萤火",
    summary: "球体空间里缓慢漂浮的光点，带轻微湍流。",
    defaults: {
      emissionRate: 28,
      particleSize: 0.18,
      lifetime: 3.4,
      speed: 0.55,
      gravity: -0.15,
      hue: 78,
    },
  },
  burst: {
    id: "burst",
    name: "爆发",
    summary: "周期性球形爆开，适合作为点击爆发的循环预览。",
    defaults: {
      emissionRate: 8,
      particleSize: 0.28,
      lifetime: 1.35,
      speed: 6.2,
      gravity: 3.4,
      hue: 312,
    },
  },
};

export const PRESET_LIST: PresetDefinition[] = [
  PRESETS.sparks,
  PRESETS.trails,
  PRESETS.fireflies,
  PRESETS.burst,
];

export const DEFAULT_PRESET_ID: PresetId = "sparks";

export function getPreset(id: PresetId): PresetDefinition {
  return PRESETS[id];
}

export function defaultsForPreset(id: PresetId): EffectParams {
  return clampParams(PRESETS[id].defaults, PRESETS[id].defaults);
}

export function presetDefaultsAreInRange(): boolean {
  return PRESET_LIST.every((preset) =>
    (Object.keys(PARAM_LIMITS) as Array<keyof typeof PARAM_LIMITS>).every(
      (key) => {
        const value = preset.defaults[key];
        const { min, max } = PARAM_LIMITS[key];
        return value >= min && value <= max;
      },
    ),
  );
}
