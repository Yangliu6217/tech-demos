"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Toggle } from "@/components/ui/toggle";
import { PapercraftCanvas } from "@/components/papercraft-canvas";
import type { PapercraftEngine } from "@/lib/paper/engine";
import {
  createInitialSceneState,
  exportFilename,
  orbitCamera,
  panCamera,
  reactToPiece,
  resetCamera,
  setFoldOpen,
  setTheme,
  tickReactions,
  toggleFold,
  toggleLighting,
  zoomCamera,
  type SceneState,
} from "@/lib/scene-state";
import { THEME_LIST } from "@/lib/themes";

export function DioramaApp() {
  const [state, setState] = useState<SceneState>(createInitialSceneState);
  const engineRef = useRef<PapercraftEngine | null>(null);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setState((current) =>
        current.reactions.length ? tickReactions(current, dt) : current,
      );
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const download = useCallback(() => {
    const data = engineRef.current?.exportPng();
    if (!data) return;
    const link = document.createElement("a");
    link.href = data;
    link.download = exportFilename(state.themeId, state.lighting);
    link.click();
  }, [state.lighting, state.themeId]);

  return (
    <div className="diorama-shell">
      <PapercraftCanvas
        state={state}
        engineRef={engineRef}
        onOrbit={(dx, dy) => setState((current) => orbitCamera(current, dx, dy))}
        onPan={(dx, dz) => setState((current) => panCamera(current, dx, dz))}
        onZoom={(delta) => setState((current) => zoomCamera(current, delta))}
        onPick={(id) => setState((current) => reactToPiece(current, id))}
      />
      <div className="tilt-top" />
      <div className="tilt-bottom" />

      <header className="paper-panel title-panel">
        <p className="eyebrow">立体纸艺</p>
        <h1>纸艺小场景</h1>
        <p className="subtitle">拖动旋转，右键或 Shift 平移，点击纸片会有小反应。</p>
      </header>

      {state.hintVisible ? (
        <p className="hint">展开庭院中 · 滚轮可拉近拉远</p>
      ) : null}

      <div className="paper-panel toolbar">
        <div className="theme-row">
          {THEME_LIST.map((theme) => (
            <Button
              key={theme.id}
              size="sm"
              variant={state.themeId === theme.id ? "default" : "outline"}
              onClick={() => setState((current) => setTheme(current, theme.id))}
            >
              {theme.name}
            </Button>
          ))}
        </div>
        <div className="action-row">
          <Toggle
            pressed={state.lighting === "night"}
            onPressedChange={() => setState((current) => toggleLighting(current))}
            variant="outline"
            size="sm"
            aria-label="切换昼夜"
          >
            {state.lighting === "night" ? "开日光" : "开夜灯"}
          </Toggle>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setState((current) => toggleFold(current))}
          >
            {state.foldOpen ? "折合纸层" : "展开纸层"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setState((current) => resetCamera(current))}
          >
            复位镜头
          </Button>
          <Button size="sm" onClick={download}>
            导出 PNG
          </Button>
        </div>
        <label className="fold-slider">
          <span>开合</span>
          <Slider
            min={0}
            max={1}
            step={1}
            value={[state.foldOpen ? 1 : 0]}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value;
              setState((current) => setFoldOpen(current, Number(next) >= 0.5));
            }}
          />
        </label>
      </div>
    </div>
  );
}
