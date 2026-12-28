import type { FluidConfig } from "@/lib/fluid-config";
import type { Palette } from "@/lib/palettes";

export type FluidBackend = "webgl2" | "canvas2d";

export type FluidEngine = {
  backend: FluidBackend;
  canvas: HTMLCanvasElement;
  setConfig: (config: FluidConfig) => void;
  setPalette: (palette: Palette) => void;
  setPaused: (paused: boolean) => void;
  randomSplat: () => void;
  clear: () => void;
  exportPng: (filename: string) => void;
  resize: () => void;
  destroy: () => void;
};

export type PointerSplat = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  colorIndex: number;
};
