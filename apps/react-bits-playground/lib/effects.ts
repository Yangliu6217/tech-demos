import { clampToStep, normalizeHexColor, resetParams } from "@/lib/params";
import {
  generateCopyPayload,
  generateInstallCommand,
  generateUsageSnippet,
  type SnippetProp,
} from "@/lib/snippet";

export type CategoryId = "text" | "backgrounds" | "cursor";

export type EffectId =
  | "blur-text"
  | "shiny-text"
  | "aurora"
  | "dot-grid"
  | "spotlight-card"
  | "magnet";

export type NumberControl = {
  kind: "number";
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
};

export type TextControl = {
  kind: "text";
  key: string;
  label: string;
  maxLength: number;
};

export type BooleanControl = {
  kind: "boolean";
  key: string;
  label: string;
};

export type SelectControl = {
  kind: "select";
  key: string;
  label: string;
  options: { value: string; label: string }[];
};

export type ColorControl = {
  kind: "color";
  key: string;
  label: string;
  presets: { value: string; label: string }[];
};

export type PaletteControl = {
  kind: "palette";
  key: string;
  label: string;
  presets: { value: string[]; label: string }[];
};

export type ControlDef =
  | NumberControl
  | TextControl
  | BooleanControl
  | SelectControl
  | ColorControl
  | PaletteControl;

export type EffectParams = Record<string, string | number | boolean | string[]>;

export type EffectDefinition = {
  id: EffectId;
  category: CategoryId;
  name: string;
  englishName: string;
  registryName: string;
  summary: string;
  hint: string;
  defaults: EffectParams;
  controls: ControlDef[];
};

export const CATEGORIES: { id: CategoryId; label: string; blurb: string }[] = [
  { id: "text", label: "文字动画", blurb: "入场揭示与金属扫光" },
  { id: "backgrounds", label: "背景动效", blurb: "极光与弹性点阵" },
  { id: "cursor", label: "光标与悬停", blurb: "聚光卡片与磁力吸附" },
];

export const EFFECTS: EffectDefinition[] = [
  {
    id: "blur-text",
    category: "text",
    name: "模糊揭示",
    englishName: "BlurText",
    registryName: "BlurText-TS-TW",
    summary: "文字从模糊到清晰，按字或词错落入场。",
    hint: "点击「重播动效」可再次观看入场。",
    defaults: {
      text: "让界面自己会呼吸",
      delay: 80,
      blur: 12,
      animateBy: "letters",
      direction: "top",
    },
    controls: [
      { kind: "text", key: "text", label: "文案", maxLength: 32 },
      { kind: "number", key: "delay", label: "错落延迟 (ms)", min: 20, max: 280, step: 10 },
      { kind: "number", key: "blur", label: "模糊强度", min: 2, max: 24, step: 1 },
      {
        kind: "select",
        key: "animateBy",
        label: "动画粒度",
        options: [
          { value: "letters", label: "按字" },
          { value: "words", label: "按词" },
        ],
      },
      {
        kind: "select",
        key: "direction",
        label: "入场方向",
        options: [
          { value: "top", label: "自上" },
          { value: "bottom", label: "自下" },
          { value: "left", label: "自左" },
          { value: "right", label: "自右" },
        ],
      },
    ],
  },
  {
    id: "shiny-text",
    category: "text",
    name: "金属扫光",
    englishName: "ShinyText",
    registryName: "ShinyText-TS-TW",
    summary: "一道高光扫过文字，像拉丝金属反光。",
    hint: "扫光会循环播放，也可点「重播动效」重新开始。",
    defaults: {
      text: "REACT BITS",
      speed: 2.4,
      shineWidth: 42,
      glow: 0.35,
      shineColor: "#ffffff",
    },
    controls: [
      { kind: "text", key: "text", label: "文案", maxLength: 24 },
      { kind: "number", key: "speed", label: "扫光周期 (秒)", min: 0.8, max: 6, step: 0.1 },
      { kind: "number", key: "shineWidth", label: "光带宽度", min: 12, max: 90, step: 1 },
      { kind: "number", key: "glow", label: "辉光", min: 0, max: 1, step: 0.05 },
      {
        kind: "color",
        key: "shineColor",
        label: "高光颜色",
        presets: [
          { value: "#ffffff", label: "皓白" },
          { value: "#f5d76e", label: "鎏金" },
          { value: "#7dd3fc", label: "冰青" },
          { value: "#f0abfc", label: "霓粉" },
        ],
      },
    ],
  },
  {
    id: "aurora",
    category: "backgrounds",
    name: "流动极光",
    englishName: "Aurora",
    registryName: "Aurora-TS-TW",
    summary: "WebGL 极光在舞台顶部缓缓流动，并跟随指针。",
    hint: "在舞台上移动指针，极光会轻轻靠过来。",
    defaults: {
      speed: 1,
      amplitude: 1,
      blend: 0.5,
      mouseInteraction: true,
      palette: ["#5227FF", "#7cff67", "#5227FF"],
    },
    controls: [
      { kind: "number", key: "speed", label: "流速", min: 0.2, max: 2.4, step: 0.1 },
      { kind: "number", key: "amplitude", label: "振幅", min: 0.3, max: 2, step: 0.1 },
      { kind: "number", key: "blend", label: "柔和度", min: 0.1, max: 1, step: 0.05 },
      { kind: "boolean", key: "mouseInteraction", label: "跟随指针" },
      {
        kind: "palette",
        key: "palette",
        label: "色彩预设",
        presets: [
          { value: ["#5227FF", "#7cff67", "#5227FF"], label: "经典紫绿" },
          { value: ["#0ea5e9", "#a78bfa", "#22d3ee"], label: "夜航青紫" },
          { value: ["#f97316", "#fb7185", "#facc15"], label: "暮色暖金" },
          { value: ["#34d399", "#60a5fa", "#c084fc"], label: "薄荷极光" },
        ],
      },
    ],
  },
  {
    id: "dot-grid",
    category: "backgrounds",
    name: "弹性点阵",
    englishName: "DotGrid",
    registryName: "DotGrid-TS-TW",
    summary: "点阵像果冻一样被指针拨开，点击会激起冲击波。",
    hint: "在舞台上滑动指针拨动圆点，点击可放出冲击波。",
    defaults: {
      gap: 18,
      dotSize: 5,
      proximity: 140,
      clickShock: true,
      activeColor: "#ffffff",
    },
    controls: [
      { kind: "number", key: "gap", label: "点间距", min: 10, max: 36, step: 1 },
      { kind: "number", key: "dotSize", label: "圆点大小", min: 2, max: 12, step: 1 },
      { kind: "number", key: "proximity", label: "作用半径", min: 60, max: 240, step: 5 },
      { kind: "boolean", key: "clickShock", label: "点击冲击波" },
      {
        kind: "color",
        key: "activeColor",
        label: "激活颜色",
        presets: [
          { value: "#ffffff", label: "皓白" },
          { value: "#7cff67", label: "荧光绿" },
          { value: "#38bdf8", label: "晴空蓝" },
          { value: "#fb7185", label: "珊瑚粉" },
        ],
      },
    ],
  },
  {
    id: "spotlight-card",
    category: "cursor",
    name: "指针聚光",
    englishName: "SpotlightCard",
    registryName: "SpotlightCard-TS-TW",
    summary: "卡片被一束跟随指针的径向光斑点亮，边缘也会接住光。",
    hint: "把指针移到卡片上，光斑会跟着走。",
    defaults: {
      spotlightSize: 240,
      intensity: 0.28,
      softness: 0.7,
      borderGlow: 0.7,
      spotlightColor: "#ffffff",
    },
    controls: [
      { kind: "number", key: "spotlightSize", label: "光斑半径", min: 80, max: 420, step: 10 },
      { kind: "number", key: "intensity", label: "亮度", min: 0.08, max: 0.7, step: 0.02 },
      { kind: "number", key: "softness", label: "柔和度", min: 0.2, max: 1, step: 0.05 },
      { kind: "number", key: "borderGlow", label: "边缘辉光", min: 0, max: 1, step: 0.05 },
      {
        kind: "color",
        key: "spotlightColor",
        label: "光斑颜色",
        presets: [
          { value: "#ffffff", label: "皓白" },
          { value: "#a78bfa", label: "雾紫" },
          { value: "#67e8f9", label: "冰青" },
          { value: "#fcd34d", label: "暖金" },
        ],
      },
    ],
  },
  {
    id: "magnet",
    category: "cursor",
    name: "磁力吸附",
    englishName: "Magnet",
    registryName: "Magnet-TS-TW",
    summary: "元素被指针轻轻吸过去，离开后以弹簧回弹。",
    hint: "把指针靠近按钮，它会跟着被吸过去。",
    defaults: {
      padding: 110,
      magnetStrength: 2,
      tilt: 12,
      scale: 1.06,
      maxOffset: 28,
    },
    controls: [
      { kind: "number", key: "padding", label: "感应范围", min: 40, max: 200, step: 5 },
      { kind: "number", key: "magnetStrength", label: "磁力强度", min: 1, max: 6, step: 0.1 },
      { kind: "number", key: "tilt", label: "倾斜角度", min: 0, max: 24, step: 1 },
      { kind: "number", key: "scale", label: "吸附放大", min: 1, max: 1.2, step: 0.01 },
      { kind: "number", key: "maxOffset", label: "最大位移", min: 8, max: 48, step: 1 },
    ],
  },
];

export function getEffect(id: EffectId): EffectDefinition {
  const effect = EFFECTS.find((item) => item.id === id);
  if (!effect) {
    throw new Error(`Unknown effect: ${id}`);
  }
  return effect;
}

export function effectsInCategory(category: CategoryId): EffectDefinition[] {
  return EFFECTS.filter((effect) => effect.category === category);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asPalette(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value) || value.length < 2) return [...fallback];
  const colors = value.filter((item): item is string => typeof item === "string");
  return colors.length >= 2 ? colors : [...fallback];
}

export function clampEffectParams(effect: EffectDefinition, input: EffectParams): EffectParams {
  const next: EffectParams = {};

  for (const control of effect.controls) {
    const fallback = effect.defaults[control.key];
    const raw = input[control.key] ?? fallback;

    if (control.kind === "number") {
      next[control.key] = clampToStep(asNumber(raw, Number(fallback)), control.min, control.max, control.step);
      continue;
    }

    if (control.kind === "text") {
      next[control.key] = asString(raw, String(fallback)).slice(0, control.maxLength);
      continue;
    }

    if (control.kind === "boolean") {
      next[control.key] = asBoolean(raw, Boolean(fallback));
      continue;
    }

    if (control.kind === "select") {
      const value = asString(raw, String(fallback));
      next[control.key] = control.options.some((option) => option.value === value)
        ? value
        : String(fallback);
      continue;
    }

    if (control.kind === "color") {
      next[control.key] = normalizeHexColor(asString(raw, String(fallback)), String(fallback));
      continue;
    }

    const paletteFallback = Array.isArray(fallback) ? fallback : ["#ffffff", "#ffffff"];
    const palette = asPalette(raw, paletteFallback).map((color, index) =>
      normalizeHexColor(color, paletteFallback[index] ?? paletteFallback[0]),
    );
    const matched = control.presets.find(
      (preset) => preset.value.join("|").toLowerCase() === palette.join("|").toLowerCase(),
    );
    next[control.key] = matched ? [...matched.value] : [...paletteFallback];
  }

  return next;
}

export function resetEffectParams(effect: EffectDefinition): EffectParams {
  return clampEffectParams(effect, resetParams(effect.defaults));
}

export function snippetPropsFor(effect: EffectDefinition, params: EffectParams): SnippetProp[] {
  const clamped = clampEffectParams(effect, params);

  if (effect.id === "blur-text") {
    return [
      { name: "text", value: String(clamped.text) },
      { name: "delay", value: Number(clamped.delay) },
      { name: "blur", value: Number(clamped.blur) },
      { name: "animateBy", value: String(clamped.animateBy) },
      { name: "direction", value: String(clamped.direction) },
      { name: "trigger", value: "load" },
    ];
  }

  if (effect.id === "shiny-text") {
    return [
      { name: "text", value: String(clamped.text) },
      { name: "speed", value: Number(clamped.speed) },
      { name: "shineWidth", value: Number(clamped.shineWidth) },
      { name: "glow", value: Number(clamped.glow) },
      { name: "shineColor", value: String(clamped.shineColor) },
    ];
  }

  if (effect.id === "aurora") {
    return [
      { name: "colorStops", value: clamped.palette as string[] },
      { name: "speed", value: Number(clamped.speed) },
      { name: "amplitude", value: Number(clamped.amplitude) },
      { name: "blend", value: Number(clamped.blend) },
      { name: "mouseInteraction", value: Boolean(clamped.mouseInteraction) },
    ];
  }

  if (effect.id === "dot-grid") {
    return [
      { name: "gap", value: Number(clamped.gap) },
      { name: "dotSize", value: Number(clamped.dotSize) },
      { name: "proximity", value: Number(clamped.proximity) },
      { name: "clickShock", value: Boolean(clamped.clickShock) },
      { name: "activeColor", value: String(clamped.activeColor) },
    ];
  }

  if (effect.id === "spotlight-card") {
    return [
      { name: "spotlightColor", value: String(clamped.spotlightColor) },
      { name: "spotlightSize", value: Number(clamped.spotlightSize) },
      { name: "intensity", value: Number(clamped.intensity) },
      { name: "softness", value: Number(clamped.softness) },
      { name: "borderGlow", value: Number(clamped.borderGlow) },
    ];
  }

  return [
    { name: "padding", value: Number(clamped.padding) },
    { name: "magnetStrength", value: Number(clamped.magnetStrength) },
    { name: "tilt", value: Number(clamped.tilt) },
    { name: "scale", value: Number(clamped.scale) },
    { name: "maxOffset", value: Number(clamped.maxOffset) },
  ];
}

export function snippetChildrenFor(effect: EffectDefinition): string | undefined {
  if (effect.id === "spotlight-card") {
    return "<p>把光标移过来</p>";
  }
  if (effect.id === "magnet") {
    return "<button type=\"button\">靠近我</button>";
  }
  return undefined;
}

export function buildInstallCommand(effect: EffectDefinition): string {
  return generateInstallCommand(effect.registryName);
}

export function buildUsageSnippet(effect: EffectDefinition, params: EffectParams): string {
  return generateUsageSnippet({
    componentName: effect.englishName,
    importPath: `@/components/${effect.englishName}`,
    props: snippetPropsFor(effect, params),
    children: snippetChildrenFor(effect),
  });
}

export function buildCopyPayload(effect: EffectDefinition, params: EffectParams): string {
  return generateCopyPayload({
    registryName: effect.registryName,
    componentName: effect.englishName,
    importPath: `@/components/${effect.englishName}`,
    props: snippetPropsFor(effect, params),
    children: snippetChildrenFor(effect),
  });
}
