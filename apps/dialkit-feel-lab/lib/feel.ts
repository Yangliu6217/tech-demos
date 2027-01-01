import type { DialConfig, TransitionConfig } from "dialkit";

export const FEEL_PANEL_ID = "dialkit-feel-lab";
export const FEEL_PANEL_NAME = "手感实验室";

export const FEEL_CONFIG = {
  palette: {
    canvas: "#f3efe6",
    ink: { type: "color", default: "#1c1c1e", allowGradient: false },
    accent: "#5b7cfa",
    glow: "#9eb4ff",
  },
  cards: {
    radius: [28, 8, 56, 1],
    glowBlur: [36, 0, 80, 1],
    glowOpacity: [0.42, 0, 1, 0.01],
    tilt: [12, 0, 24, 1],
    lift: [14, 0, 32, 1],
    transition: { type: "spring", visualDuration: 0.46, bounce: 0.16 },
  },
  button: {
    radius: [999, 12, 999, 1],
    pressScale: [0.92, 0.72, 1, 0.01],
    hoverScale: [1.04, 1, 1.18, 0.01],
    transition: { type: "spring", visualDuration: 0.36, bounce: 0.34 },
  },
  title: {
    text: { type: "text", default: "手感实验室", placeholder: "输入标题…" },
    weight: [460, 100, 900, 10],
    tracking: [-0.035, -0.08, 0.18, 0.005],
    size: [44, 28, 64, 1],
    drift: [7, 0, 22, 1],
    transition: { type: "spring", visualDuration: 0.52, bounce: 0.12 },
  },
} satisfies DialConfig;

export type FeelConfig = typeof FEEL_CONFIG;

export type FeelSpring = {
  type: "spring";
  visualDuration?: number;
  bounce?: number;
  stiffness?: number;
  damping?: number;
  mass?: number;
};

export type FeelEasing = {
  type: "easing";
  duration: number;
  ease: [number, number, number, number];
};

export type FeelTransition = FeelSpring | FeelEasing;

export type FeelValues = {
  palette: {
    canvas: string;
    ink: string;
    accent: string;
    glow: string;
  };
  cards: {
    radius: number;
    glowBlur: number;
    glowOpacity: number;
    tilt: number;
    lift: number;
    transition: FeelTransition;
  };
  button: {
    radius: number;
    pressScale: number;
    hoverScale: number;
    transition: FeelTransition;
  };
  title: {
    text: string;
    weight: number;
    tracking: number;
    size: number;
    drift: number;
    transition: FeelTransition;
  };
};

export const DEFAULT_FEEL: FeelValues = {
  palette: {
    canvas: "#f3efe6",
    ink: "#1c1c1e",
    accent: "#5b7cfa",
    glow: "#9eb4ff",
  },
  cards: {
    radius: 28,
    glowBlur: 36,
    glowOpacity: 0.42,
    tilt: 12,
    lift: 14,
    transition: { type: "spring", visualDuration: 0.46, bounce: 0.16 },
  },
  button: {
    radius: 999,
    pressScale: 0.92,
    hoverScale: 1.04,
    transition: { type: "spring", visualDuration: 0.36, bounce: 0.34 },
  },
  title: {
    text: "手感实验室",
    weight: 460,
    tracking: -0.035,
    size: 44,
    drift: 7,
    transition: { type: "spring", visualDuration: 0.52, bounce: 0.12 },
  },
};

export const FEEL_BOUNDS = {
  cards: {
    radius: { min: 8, max: 56, step: 1 },
    glowBlur: { min: 0, max: 80, step: 1 },
    glowOpacity: { min: 0, max: 1, step: 0.01 },
    tilt: { min: 0, max: 24, step: 1 },
    lift: { min: 0, max: 32, step: 1 },
  },
  button: {
    radius: { min: 12, max: 999, step: 1 },
    pressScale: { min: 0.72, max: 1, step: 0.01 },
    hoverScale: { min: 1, max: 1.18, step: 0.01 },
  },
  title: {
    weight: { min: 100, max: 900, step: 10 },
    tracking: { min: -0.08, max: 0.18, step: 0.005 },
    size: { min: 28, max: 64, step: 1 },
    drift: { min: 0, max: 22, step: 1 },
  },
} as const;

export const PRESET_IDS = ["apple", "snappy", "heavy", "neon"] as const;
export type FeelPresetId = (typeof PRESET_IDS)[number];
export const DEFAULT_PRESET_ID: FeelPresetId = "apple";

export type FeelPreset = {
  id: FeelPresetId;
  label: string;
  description: string;
  values: FeelValues;
};

export const FEEL_PRESETS: readonly FeelPreset[] = [
  {
    id: "apple",
    label: "Apple 克制",
    description: "低弹性、柔和光晕，接近系统控件",
    values: DEFAULT_FEEL,
  },
  {
    id: "snappy",
    label: "清脆回弹",
    description: "更短时长、更高弹性，落点干脆",
    values: {
      palette: {
        canvas: "#f6f4ef",
        ink: "#111113",
        accent: "#2f6bff",
        glow: "#7aa2ff",
      },
      cards: {
        radius: 18,
        glowBlur: 22,
        glowOpacity: 0.34,
        tilt: 16,
        lift: 18,
        transition: { type: "spring", visualDuration: 0.28, bounce: 0.42 },
      },
      button: {
        radius: 18,
        pressScale: 0.88,
        hoverScale: 1.08,
        transition: { type: "spring", visualDuration: 0.24, bounce: 0.5 },
      },
      title: {
        text: "清脆回弹",
        weight: 620,
        tracking: -0.05,
        size: 42,
        drift: 4,
        transition: { type: "spring", visualDuration: 0.3, bounce: 0.38 },
      },
    },
  },
  {
    id: "heavy",
    label: "厚重阻尼",
    description: "更慢更沉，适合大面积形变",
    values: {
      palette: {
        canvas: "#ece7dc",
        ink: "#2a261f",
        accent: "#8a6a3d",
        glow: "#d7c09a",
      },
      cards: {
        radius: 36,
        glowBlur: 52,
        glowOpacity: 0.5,
        tilt: 8,
        lift: 10,
        transition: {
          type: "spring",
          stiffness: 120,
          damping: 22,
          mass: 1.6,
        },
      },
      button: {
        radius: 28,
        pressScale: 0.96,
        hoverScale: 1.02,
        transition: {
          type: "spring",
          stiffness: 140,
          damping: 24,
          mass: 1.5,
        },
      },
      title: {
        text: "厚重阻尼",
        weight: 380,
        tracking: -0.02,
        size: 46,
        drift: 10,
        transition: {
          type: "spring",
          stiffness: 110,
          damping: 20,
          mass: 1.7,
        },
      },
    },
  },
  {
    id: "neon",
    label: "霓虹实验",
    description: "高饱和色板与更强柔光",
    values: {
      palette: {
        canvas: "#10131c",
        ink: "#f4f7ff",
        accent: "#7c5cff",
        glow: "#5cf0ff",
      },
      cards: {
        radius: 24,
        glowBlur: 64,
        glowOpacity: 0.78,
        tilt: 18,
        lift: 20,
        transition: { type: "spring", visualDuration: 0.4, bounce: 0.28 },
      },
      button: {
        radius: 999,
        pressScale: 0.9,
        hoverScale: 1.1,
        transition: { type: "spring", visualDuration: 0.32, bounce: 0.4 },
      },
      title: {
        text: "霓虹实验",
        weight: 540,
        tracking: 0.04,
        size: 42,
        drift: 12,
        transition: { type: "spring", visualDuration: 0.44, bounce: 0.22 },
      },
    },
  },
];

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

export function clampNumber(
  value: unknown,
  bounds: { min: number; max: number; step: number },
  fallback: number,
): number {
  const numeric = isFiniteNumber(value) ? value : fallback;
  const clamped = Math.min(bounds.max, Math.max(bounds.min, numeric));
  return roundToStep(clamped, bounds.step);
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value.trim());
}

export function normalizeHexColor(value: unknown, fallback: string): string {
  if (!isHexColor(value)) return fallback;
  const trimmed = value.trim();
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return trimmed.toLowerCase();
}

export function normalizeCssColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (isHexColor(trimmed)) return normalizeHexColor(trimmed, fallback);
  return trimmed;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizeTransition(
  value: unknown,
  fallback: FeelTransition,
): FeelTransition {
  if (!isRecord(value) || (value.type !== "spring" && value.type !== "easing")) {
    return structuredClone(fallback);
  }

  if (value.type === "easing") {
    const duration = isFiniteNumber(value.duration)
      ? Math.min(2.4, Math.max(0.05, value.duration))
      : fallback.type === "easing"
        ? fallback.duration
        : 0.4;
    const easeSource = Array.isArray(value.ease) ? value.ease : null;
    const ease: [number, number, number, number] =
      easeSource &&
      easeSource.length === 4 &&
      easeSource.every((item) => isFiniteNumber(item))
        ? [
            easeSource[0] as number,
            easeSource[1] as number,
            easeSource[2] as number,
            easeSource[3] as number,
          ]
        : fallback.type === "easing"
          ? fallback.ease
          : [0.25, 0.1, 0.25, 1];
    return { type: "easing", duration, ease };
  }

  const spring: FeelSpring = { type: "spring" };
  if (isFiniteNumber(value.visualDuration)) {
    spring.visualDuration = Math.min(2.4, Math.max(0.05, value.visualDuration));
  }
  if (isFiniteNumber(value.bounce)) {
    spring.bounce = Math.min(1, Math.max(0, value.bounce));
  }
  if (isFiniteNumber(value.stiffness)) {
    spring.stiffness = Math.min(1000, Math.max(1, value.stiffness));
  }
  if (isFiniteNumber(value.damping)) {
    spring.damping = Math.min(100, Math.max(0.1, value.damping));
  }
  if (isFiniteNumber(value.mass)) {
    spring.mass = Math.min(8, Math.max(0.1, value.mass));
  }

  if (
    spring.visualDuration === undefined &&
    spring.bounce === undefined &&
    spring.stiffness === undefined &&
    spring.damping === undefined &&
    spring.mass === undefined
  ) {
    return structuredClone(fallback);
  }

  return spring;
}

export function normalizeFeel(input: unknown): FeelValues {
  const root = isRecord(input) ? input : {};
  const palette = isRecord(root.palette) ? root.palette : {};
  const cards = isRecord(root.cards) ? root.cards : {};
  const button = isRecord(root.button) ? root.button : {};
  const title = isRecord(root.title) ? root.title : {};

  const titleText =
    typeof title.text === "string" && title.text.trim()
      ? title.text.trim().slice(0, 24)
      : DEFAULT_FEEL.title.text;

  return {
    palette: {
      canvas: normalizeCssColor(palette.canvas, DEFAULT_FEEL.palette.canvas),
      ink: normalizeCssColor(palette.ink, DEFAULT_FEEL.palette.ink),
      accent: normalizeCssColor(palette.accent, DEFAULT_FEEL.palette.accent),
      glow: normalizeCssColor(palette.glow, DEFAULT_FEEL.palette.glow),
    },
    cards: {
      radius: clampNumber(cards.radius, FEEL_BOUNDS.cards.radius, DEFAULT_FEEL.cards.radius),
      glowBlur: clampNumber(
        cards.glowBlur,
        FEEL_BOUNDS.cards.glowBlur,
        DEFAULT_FEEL.cards.glowBlur,
      ),
      glowOpacity: clampNumber(
        cards.glowOpacity,
        FEEL_BOUNDS.cards.glowOpacity,
        DEFAULT_FEEL.cards.glowOpacity,
      ),
      tilt: clampNumber(cards.tilt, FEEL_BOUNDS.cards.tilt, DEFAULT_FEEL.cards.tilt),
      lift: clampNumber(cards.lift, FEEL_BOUNDS.cards.lift, DEFAULT_FEEL.cards.lift),
      transition: normalizeTransition(cards.transition, DEFAULT_FEEL.cards.transition),
    },
    button: {
      radius: clampNumber(
        button.radius,
        FEEL_BOUNDS.button.radius,
        DEFAULT_FEEL.button.radius,
      ),
      pressScale: clampNumber(
        button.pressScale,
        FEEL_BOUNDS.button.pressScale,
        DEFAULT_FEEL.button.pressScale,
      ),
      hoverScale: clampNumber(
        button.hoverScale,
        FEEL_BOUNDS.button.hoverScale,
        DEFAULT_FEEL.button.hoverScale,
      ),
      transition: normalizeTransition(
        button.transition,
        DEFAULT_FEEL.button.transition,
      ),
    },
    title: {
      text: titleText,
      weight: clampNumber(title.weight, FEEL_BOUNDS.title.weight, DEFAULT_FEEL.title.weight),
      tracking: clampNumber(
        title.tracking,
        FEEL_BOUNDS.title.tracking,
        DEFAULT_FEEL.title.tracking,
      ),
      size: clampNumber(title.size, FEEL_BOUNDS.title.size, DEFAULT_FEEL.title.size),
      drift: clampNumber(title.drift, FEEL_BOUNDS.title.drift, DEFAULT_FEEL.title.drift),
      transition: normalizeTransition(title.transition, DEFAULT_FEEL.title.transition),
    },
  };
}

export function isFeelPresetId(value: unknown): value is FeelPresetId {
  return PRESET_IDS.includes(value as FeelPresetId);
}

export function getPreset(id: unknown): FeelPreset | null {
  if (!isFeelPresetId(id)) return null;
  return FEEL_PRESETS.find((preset) => preset.id === id) ?? null;
}

function transitionsEqual(a: FeelTransition, b: FeelTransition): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function feelEqual(a: FeelValues, b: FeelValues): boolean {
  return (
    a.palette.canvas === b.palette.canvas &&
    a.palette.ink === b.palette.ink &&
    a.palette.accent === b.palette.accent &&
    a.palette.glow === b.palette.glow &&
    a.cards.radius === b.cards.radius &&
    a.cards.glowBlur === b.cards.glowBlur &&
    a.cards.glowOpacity === b.cards.glowOpacity &&
    a.cards.tilt === b.cards.tilt &&
    a.cards.lift === b.cards.lift &&
    transitionsEqual(a.cards.transition, b.cards.transition) &&
    a.button.radius === b.button.radius &&
    a.button.pressScale === b.button.pressScale &&
    a.button.hoverScale === b.button.hoverScale &&
    transitionsEqual(a.button.transition, b.button.transition) &&
    a.title.text === b.title.text &&
    a.title.weight === b.title.weight &&
    a.title.tracking === b.title.tracking &&
    a.title.size === b.title.size &&
    a.title.drift === b.title.drift &&
    transitionsEqual(a.title.transition, b.title.transition)
  );
}

export function matchPresetId(values: FeelValues): FeelPresetId | null {
  const match = FEEL_PRESETS.find((preset) => feelEqual(preset.values, values));
  return match?.id ?? null;
}

export function applyPreset(id: unknown): {
  presetId: FeelPresetId;
  values: FeelValues;
} {
  const preset = getPreset(id) ?? getPreset(DEFAULT_PRESET_ID);
  if (!preset) {
    return { presetId: DEFAULT_PRESET_ID, values: structuredClone(DEFAULT_FEEL) };
  }
  return { presetId: preset.id, values: structuredClone(preset.values) };
}

export function validatePreset(preset: FeelPreset): boolean {
  if (!isFeelPresetId(preset.id)) return false;
  if (!preset.label.trim() || !preset.description.trim()) return false;
  return feelEqual(normalizeFeel(preset.values), preset.values);
}

export function isDarkCanvas(color: string): boolean {
  const hex = isHexColor(color) ? normalizeHexColor(color, "#000000") : null;
  if (!hex) return false;
  const value = hex.length === 9 ? hex.slice(1, 7) : hex.slice(1);
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.45;
}

export function glowShadow(color: string, blur: number, opacity: number): string {
  const safeOpacity = Math.min(1, Math.max(0, opacity));
  const paint = normalizeCssColor(color, DEFAULT_FEEL.palette.glow);
  const mixed = `color-mix(in srgb, ${paint} ${Math.round(safeOpacity * 100)}%, transparent)`;
  return `0 18px ${Math.max(blur, 8)}px ${mixed}, 0 0 ${blur}px ${mixed}`;
}

export function toMotionTransition(transition: TransitionConfig | FeelTransition) {
  if (transition.type === "easing") {
    return {
      duration: transition.duration,
      ease: transition.ease,
    };
  }

  if (
    transition.stiffness !== undefined ||
    transition.damping !== undefined ||
    transition.mass !== undefined
  ) {
    return {
      type: "spring" as const,
      stiffness: transition.stiffness ?? 180,
      damping: transition.damping ?? 18,
      mass: transition.mass ?? 1,
    };
  }

  return {
    type: "spring" as const,
    visualDuration: transition.visualDuration ?? 0.4,
    bounce: transition.bounce ?? 0.2,
  };
}

export function asFeelValues(values: unknown): FeelValues {
  return normalizeFeel(values);
}
