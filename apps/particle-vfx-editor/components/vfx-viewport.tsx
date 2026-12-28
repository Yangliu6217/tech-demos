"use client";

import { useEffect, useRef } from "react";
import type { EffectParams, PresetId } from "@/lib/effect-config";
import { createVfxEngine, type VfxEngine } from "@/lib/vfx/create-engine";

type VfxViewportProps = {
  presetId: PresetId;
  params: EffectParams;
  playing: boolean;
  restartToken: number;
  onBurst?: () => void;
  onParticleCount?: (count: number) => void;
  onEngineError?: (message: string) => void;
};

export function VfxViewport({
  presetId,
  params,
  playing,
  restartToken,
  onBurst,
  onParticleCount,
  onEngineError,
}: VfxViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<VfxEngine | null>(null);
  const presetRef = useRef(presetId);
  const paramsRef = useRef(params);
  const onBurstRef = useRef(onBurst);
  const onParticleCountRef = useRef(onParticleCount);
  const onEngineErrorRef = useRef(onEngineError);

  useEffect(() => {
    presetRef.current = presetId;
    paramsRef.current = params;
    onBurstRef.current = onBurst;
    onParticleCountRef.current = onParticleCount;
    onEngineErrorRef.current = onEngineError;
  }, [presetId, params, onBurst, onParticleCount, onEngineError]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let engine: VfxEngine;
    try {
      engine = createVfxEngine({
        canvas,
        presetId: presetRef.current,
        params: paramsRef.current,
        onBurst: () => onBurstRef.current?.(),
      });
    } catch (error) {
      onEngineErrorRef.current?.(
        error instanceof Error ? error.message : "无法初始化 three.quarks 视口",
      );
      return;
    }

    engineRef.current = engine;
    const timer = window.setInterval(() => {
      onParticleCountRef.current?.(engine.getParticleCount());
    }, 250);

    return () => {
      window.clearInterval(timer);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setPreset(presetId, paramsRef.current);
  }, [presetId]);

  useEffect(() => {
    engineRef.current?.setParams(params);
  }, [params]);

  useEffect(() => {
    if (playing) engineRef.current?.play();
    else engineRef.current?.pause();
  }, [playing]);

  useEffect(() => {
    if (restartToken === 0) return;
    engineRef.current?.restart();
  }, [restartToken]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="vfx-viewport"
      className="h-full w-full touch-none"
      aria-label="三维粒子视口，拖动环绕，点击地面触发爆发"
    />
  );
}
