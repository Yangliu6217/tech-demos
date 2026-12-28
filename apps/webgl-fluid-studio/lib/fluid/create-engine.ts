import type { FluidConfig } from "@/lib/fluid-config";
import { createCanvas2DFluid } from "@/lib/fluid/canvas2d-fluid";
import type { FluidEngine } from "@/lib/fluid/types";
import { createWebGLFluid } from "@/lib/fluid/webgl-fluid";
import { probeWebGL2FloatSupport } from "@/lib/fluid/webgl-support";
import type { Palette } from "@/lib/palettes";

export function createFluidEngine(
  canvas: HTMLCanvasElement,
  config: FluidConfig,
  palette: Palette,
  preferCanvas2D = false,
): FluidEngine {
  if (!preferCanvas2D && probeWebGL2FloatSupport()) {
    try {
      return createWebGLFluid(canvas, config, palette);
    } catch (error) {
      console.warn("WebGL fluid init failed", error);
      throw error;
    }
  }
  return createCanvas2DFluid(canvas, config, palette);
}
