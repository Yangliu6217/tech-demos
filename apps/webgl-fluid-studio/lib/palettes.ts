export type Rgb = readonly [number, number, number];

export type PaletteId = "opal" | "aurora" | "ink" | "neon";

export type BlendMode = "glow" | "ink";

export type Palette = {
  id: PaletteId;
  name: string;
  subtitle: string;
  background: Rgb;
  colors: readonly Rgb[];
  blend: BlendMode;
};

export const PALETTES: readonly Palette[] = [
  {
    id: "opal",
    name: "欧泊流光",
    subtitle: "Opal Iridescent",
    background: [0.04, 0.035, 0.06],
    colors: [
      [0.96, 0.93, 0.9],
      [0.78, 0.7, 0.92],
      [0.55, 0.86, 0.92],
      [0.98, 0.78, 0.68],
    ],
    blend: "glow",
  },
  {
    id: "aurora",
    name: "极光夜幕",
    subtitle: "Aurora Borealis",
    background: [0.015, 0.03, 0.05],
    colors: [
      [0.18, 0.86, 0.52],
      [0.16, 0.18, 0.55],
      [0.12, 0.82, 0.78],
      [0.42, 0.95, 0.72],
    ],
    blend: "glow",
  },
  {
    id: "ink",
    name: "东方水墨",
    subtitle: "Ink Wash",
    background: [0.93, 0.89, 0.8],
    colors: [
      [0.12, 0.11, 0.1],
      [0.22, 0.2, 0.18],
      [0.08, 0.09, 0.1],
      [0.32, 0.28, 0.24],
    ],
    blend: "ink",
  },
  {
    id: "neon",
    name: "液态霓虹",
    subtitle: "Liquid Neon",
    background: [0.03, 0.02, 0.06],
    colors: [
      [0.95, 0.18, 0.72],
      [0.18, 0.32, 0.98],
      [0.98, 0.72, 0.18],
      [0.72, 0.22, 0.95],
    ],
    blend: "glow",
  },
] as const;

export const DEFAULT_PALETTE_ID: PaletteId = "opal";

export function isPaletteId(value: string): value is PaletteId {
  return PALETTES.some((palette) => palette.id === value);
}

export function getPalette(id: PaletteId): Palette {
  const palette = PALETTES.find((item) => item.id === id);
  if (!palette) {
    throw new Error(`Unknown palette: ${id}`);
  }
  return palette;
}

export function pickPaletteColor(palette: Palette, index: number): Rgb {
  const colors = palette.colors;
  return colors[((index % colors.length) + colors.length) % colors.length]!;
}
