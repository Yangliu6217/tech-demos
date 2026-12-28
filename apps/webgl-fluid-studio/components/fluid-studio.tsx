"use client";

import { ControlPanel } from "@/components/control-panel";
import { buildExportFilename } from "@/lib/export-filename";
import {
  DEFAULT_FLUID_CONFIG,
  applyConfigPatch,
  type FluidConfig,
  type FluidConfigKey,
} from "@/lib/fluid-config";
import { createCanvas2DFluid } from "@/lib/fluid/canvas2d-fluid";
import { createFluidEngine } from "@/lib/fluid/create-engine";
import type { FluidEngine } from "@/lib/fluid/types";
import {
  DEFAULT_PALETTE_ID,
  getPalette,
  type PaletteId,
} from "@/lib/palettes";
import { useEffect, useRef, useState } from "react";

export function FluidStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<FluidEngine | null>(null);
  const backendNodeRef = useRef<HTMLSpanElement>(null);
  const [paletteId, setPaletteId] = useState<PaletteId>(DEFAULT_PALETTE_ID);
  const [config, setConfig] = useState<FluidConfig>(DEFAULT_FLUID_CONFIG);
  const [paused, setPaused] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let engine: FluidEngine;
    try {
      engine = createFluidEngine(
        canvas,
        DEFAULT_FLUID_CONFIG,
        getPalette(DEFAULT_PALETTE_ID),
      );
    } catch {
      const fallback = canvas.cloneNode(false) as HTMLCanvasElement;
      fallback.className = canvas.className;
      fallback.dataset.testid = "fluid-canvas";
      canvas.replaceWith(fallback);
      canvasRef.current = fallback;
      engine = createCanvas2DFluid(
        fallback,
        DEFAULT_FLUID_CONFIG,
        getPalette(DEFAULT_PALETTE_ID),
      );
    }

    engineRef.current = engine;
    engine.canvas.dataset.backend = engine.backend;
    if (backendNodeRef.current) {
      backendNodeRef.current.textContent =
        engine.backend === "webgl2" ? "WebGL2" : "Canvas 2D";
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setPalette(getPalette(paletteId));
  }, [paletteId]);

  useEffect(() => {
    engineRef.current?.setConfig(config);
  }, [config]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#07060c] text-white">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        data-testid="fluid-canvas"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-4 sm:justify-start sm:p-6">
        <div className="rounded-full border border-white/15 bg-zinc-950/70 px-4 py-1.5 text-xs tracking-wide text-white/80 backdrop-blur-xl">
          拖动泼墨 · 切换色盘 · 导出壁纸
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3 sm:justify-end sm:p-6">
        <ControlPanel
          open={panelOpen}
          onOpenChange={setPanelOpen}
          paletteId={paletteId}
          onPaletteChange={(id) => {
            setPaletteId(id);
            const engine = engineRef.current;
            if (!engine) return;
            engine.setPalette(getPalette(id));
            engine.clear();
            engine.randomSplat();
          }}
          config={config}
          onConfigChange={(key: FluidConfigKey, value: number) =>
            setConfig((current) => applyConfigPatch(current, { [key]: value }))
          }
          paused={paused}
          onTogglePaused={() => setPaused((value) => !value)}
          onRandomSplat={() => engineRef.current?.randomSplat()}
          onClear={() => engineRef.current?.clear()}
          onExport={() => {
            const engine = engineRef.current;
            if (!engine) return;
            engine.exportPng(buildExportFilename(paletteId));
          }}
          backendNodeRef={backendNodeRef}
        />
      </div>
    </div>
  );
}
