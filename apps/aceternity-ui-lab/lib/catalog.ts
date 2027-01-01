import { clampToStep, normalizeHexColor, resetParams } from "@/lib/params";
import {
  generateInstallCommand,
  generateJsxSnippet,
  generateUsageSnippet,
} from "@/lib/snippet";

export type ComponentId =
  | "spotlight"
  | "3d-card"
  | "background-beams"
  | "text-generate"
  | "floating-dock"
  | "glowing-border";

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

export type ControlDef =
  | NumberControl
  | TextControl
  | BooleanControl
  | SelectControl
  | ColorControl;

export type ComponentParams = Record<string, string | number | boolean>;

export type ComponentDefinition = {
  id: ComponentId;
  name: string;
  englishName: string;
  registryName: string;
  summary: string;
  hint: string;
  defaults: ComponentParams;
  controls: ControlDef[];
};

export const COMPONENTS: ComponentDefinition[] = [
  {
    id: "spotlight",
    name: "聚光灯",
    englishName: "Spotlight",
    registryName: "spotlight",
    summary: "一束柔光从角落扫入，把视线钉在标题上。",
    hint: "点击「重播」可再次观看入场扫光。",
    defaults: {
      fill: "#ffffff",
      intensity: 0.28,
      duration: 2,
    },
    controls: [
      {
        kind: "color",
        key: "fill",
        label: "光色",
        presets: [
          { value: "#ffffff", label: "皓白" },
          { value: "#7dd3fc", label: "冰青" },
          { value: "#c4b5fd", label: "雾紫" },
          { value: "#fde68a", label: "暖金" },
        ],
      },
      { kind: "number", key: "intensity", label: "强度", min: 0.08, max: 0.6, step: 0.02 },
      { kind: "number", key: "duration", label: "入场时长 (秒)", min: 0.6, max: 4, step: 0.1 },
    ],
  },
  {
    id: "3d-card",
    name: "3D 卡片",
    englishName: "3D Card",
    registryName: "3d-card",
    summary: "指针悬停时卡片透视倾斜，内部元素沿 Z 轴浮起。",
    hint: "把指针移到卡片上，观察倾斜与浮层。",
    defaults: {
      tilt: 14,
      scale: 1.04,
      lift: 60,
    },
    controls: [
      { kind: "number", key: "tilt", label: "倾斜角度", min: 4, max: 28, step: 1 },
      { kind: "number", key: "scale", label: "悬停缩放", min: 1, max: 1.12, step: 0.01 },
      { kind: "number", key: "lift", label: "浮起高度", min: 20, max: 120, step: 5 },
    ],
  },
  {
    id: "background-beams",
    name: "光束背景",
    englishName: "Background Beams",
    registryName: "background-beams",
    summary: "多条 SVG 光束沿路径流动，适合作为英雄区背景。",
    hint: "光束会循环流动，可调速度、强度与色主题。",
    defaults: {
      speed: 1,
      intensity: 0.75,
      theme: "aurora",
    },
    controls: [
      { kind: "number", key: "speed", label: "流速", min: 0.3, max: 2.4, step: 0.1 },
      { kind: "number", key: "intensity", label: "光束强度", min: 0.2, max: 1, step: 0.05 },
      {
        kind: "select",
        key: "theme",
        label: "色主题",
        options: [
          { value: "aurora", label: "极光紫青" },
          { value: "sunset", label: "暮色暖金" },
          { value: "ice", label: "冰原冷蓝" },
        ],
      },
    ],
  },
  {
    id: "text-generate",
    name: "文字生成",
    englishName: "Text Generate",
    registryName: "text-generate-effect",
    summary: "文字按词模糊淡入，像被逐一写上舞台。",
    hint: "修改文案或点击「重播」可再次生成。",
    defaults: {
      words: "把注意力留给真正重要的界面",
      duration: 0.5,
      staggerDelay: 0.18,
      filter: true,
    },
    controls: [
      { kind: "text", key: "words", label: "文案", maxLength: 48 },
      { kind: "number", key: "duration", label: "单词时长 (秒)", min: 0.2, max: 1.6, step: 0.05 },
      { kind: "number", key: "staggerDelay", label: "错落间隔 (秒)", min: 0.05, max: 0.5, step: 0.01 },
      { kind: "boolean", key: "filter", label: "模糊滤镜" },
    ],
  },
  {
    id: "floating-dock",
    name: "浮动导航",
    englishName: "Floating Dock",
    registryName: "floating-dock",
    summary: "macOS 风格 Dock，指针靠近时图标弹性放大。",
    hint: "在 Dock 上左右移动指针，图标会跟着放大。",
    defaults: {
      magnification: 78,
      distance: 150,
    },
    controls: [
      { kind: "number", key: "magnification", label: "放大尺寸", min: 52, max: 108, step: 2 },
      { kind: "number", key: "distance", label: "感应距离", min: 80, max: 240, step: 10 },
    ],
  },
  {
    id: "glowing-border",
    name: "发光边框",
    englishName: "Glowing Effect",
    registryName: "glowing-effect",
    summary: "指针靠近卡片边缘时，一圈光沿着边框游走。",
    hint: "把指针移到卡片边缘附近，观察发光跟随。",
    defaults: {
      spread: 40,
      blur: 0,
      proximity: 80,
      movementDuration: 1.2,
      variant: "default",
      glow: false,
    },
    controls: [
      { kind: "number", key: "spread", label: "光弧扩散", min: 10, max: 60, step: 1 },
      { kind: "number", key: "blur", label: "模糊", min: 0, max: 12, step: 1 },
      { kind: "number", key: "proximity", label: "感应距离", min: 0, max: 120, step: 4 },
      { kind: "number", key: "movementDuration", label: "跟随速度 (秒)", min: 0.2, max: 3, step: 0.1 },
      {
        kind: "select",
        key: "variant",
        label: "色主题",
        options: [
          { value: "default", label: "彩色" },
          { value: "white", label: "黑白" },
        ],
      },
      { kind: "boolean", key: "glow", label: "始终发光" },
    ],
  },
];

export function getComponent(id: ComponentId): ComponentDefinition {
  const found = COMPONENTS.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unknown component: ${id}`);
  }
  return found;
}

export function listComponentIds(): ComponentId[] {
  return COMPONENTS.map((item) => item.id);
}

export function resetComponentParams(component: ComponentDefinition): ComponentParams {
  return resetParams(component.defaults);
}

export function clampComponentParams(
  component: ComponentDefinition,
  params: ComponentParams,
): ComponentParams {
  const next: ComponentParams = { ...component.defaults };

  for (const control of component.controls) {
    const raw = params[control.key];

    if (control.kind === "number") {
      const numeric = typeof raw === "number" ? raw : Number(raw);
      next[control.key] = clampToStep(numeric, control.min, control.max, control.step);
      continue;
    }

    if (control.kind === "text") {
      const text = typeof raw === "string" ? raw : String(component.defaults[control.key] ?? "");
      next[control.key] = text.slice(0, control.maxLength);
      continue;
    }

    if (control.kind === "boolean") {
      next[control.key] = Boolean(raw);
      continue;
    }

    if (control.kind === "select") {
      const value = typeof raw === "string" ? raw : "";
      const allowed = control.options.some((option) => option.value === value);
      next[control.key] = allowed ? value : String(component.defaults[control.key]);
      continue;
    }

    const fallback = String(component.defaults[control.key] ?? "#ffffff");
    next[control.key] = normalizeHexColor(typeof raw === "string" ? raw : fallback, fallback);
  }

  return next;
}

export function buildInstallCommand(component: ComponentDefinition): string {
  return generateInstallCommand(component.registryName);
}

export function buildUsageSnippet(
  component: ComponentDefinition,
  params: ComponentParams,
): string {
  const live = clampComponentParams(component, params);

  if (component.id === "spotlight") {
    return generateUsageSnippet({
      imports: [`import { Spotlight } from "@/components/ui/spotlight";`],
      body: generateJsxSnippet("Spotlight", [
        { name: "fill", value: String(live.fill) },
        { name: "intensity", value: Number(live.intensity) },
        { name: "duration", value: Number(live.duration) },
      ]),
    });
  }

  if (component.id === "3d-card") {
    const lift = Number(live.lift);
    return generateUsageSnippet({
      imports: [
        `import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";`,
      ],
      body: `<CardContainer tilt={${Number(live.tilt)}} scale={${Number(live.scale)}}>
  <CardBody className="relative h-auto w-auto rounded-xl border border-white/10 bg-neutral-950 p-6">
    <CardItem translateZ={${lift}} className="text-xl font-semibold text-white">
      悬浮卡片
    </CardItem>
  </CardBody>
</CardContainer>`,
    });
  }

  if (component.id === "background-beams") {
    return generateUsageSnippet({
      imports: [`import { BackgroundBeams } from "@/components/ui/background-beams";`],
      body: generateJsxSnippet("BackgroundBeams", [
        { name: "speed", value: Number(live.speed) },
        { name: "intensity", value: Number(live.intensity) },
        { name: "theme", value: String(live.theme) },
      ]),
    });
  }

  if (component.id === "text-generate") {
    return generateUsageSnippet({
      imports: [`import { TextGenerateEffect } from "@/components/ui/text-generate-effect";`],
      body: generateJsxSnippet("TextGenerateEffect", [
        { name: "words", value: String(live.words) },
        { name: "duration", value: Number(live.duration) },
        { name: "staggerDelay", value: Number(live.staggerDelay) },
        { name: "filter", value: Boolean(live.filter) },
      ]),
    });
  }

  if (component.id === "floating-dock") {
    return generateUsageSnippet({
      imports: [`import { FloatingDock } from "@/components/ui/floating-dock";`],
      body: `<FloatingDock
  items={items}
  magnification={${Number(live.magnification)}}
  distance={${Number(live.distance)}}
/>`,
    });
  }

  return generateUsageSnippet({
    imports: [`import { GlowingEffect } from "@/components/ui/glowing-effect";`],
    body: generateJsxSnippet("GlowingEffect", [
      { name: "spread", value: Number(live.spread) },
      { name: "blur", value: Number(live.blur) },
      { name: "proximity", value: Number(live.proximity) },
      { name: "movementDuration", value: Number(live.movementDuration) },
      { name: "variant", value: String(live.variant) },
      { name: "glow", value: Boolean(live.glow) },
      { name: "disabled", value: false },
    ]),
  });
}

export function buildCopyPayload(
  component: ComponentDefinition,
  params: ComponentParams,
): string {
  return `${buildInstallCommand(component)}\n\n${buildUsageSnippet(component, params)}`;
}
