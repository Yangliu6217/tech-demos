"use client";

import { useEffect, useRef } from "react";
import {
  createPapercraftEngine,
  type PapercraftEngine,
} from "@/lib/paper/engine";
import type { SceneState } from "@/lib/scene-state";

type Props = {
  state: SceneState;
  onOrbit: (dx: number, dy: number) => void;
  onPan: (dx: number, dz: number) => void;
  onZoom: (delta: number) => void;
  onPick: (pieceId: string) => void;
  engineRef: React.MutableRefObject<PapercraftEngine | null>;
};

export function PapercraftCanvas({
  state,
  onOrbit,
  onPan,
  onZoom,
  onPick,
  engineRef,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const initialState = useRef(state);
  const drag = useRef<{
    x: number;
    y: number;
    pan: boolean;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = createPapercraftEngine(canvas, initialState.current);
    engineRef.current = engine;
    const onResize = () => engine.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      engine.dispose();
      engineRef.current = null;
    };
  }, [engineRef]);

  useEffect(() => {
    engineRef.current?.setState(state);
  }, [engineRef, state]);

  return (
    <canvas
      ref={canvasRef}
      className="papercraft-canvas"
      aria-label="纸艺庭院场景"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {
          x: event.clientX,
          y: event.clientY,
          pan: event.button === 2 || event.shiftKey,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        const dx = event.clientX - drag.current.x;
        const dy = event.clientY - drag.current.y;
        if (Math.hypot(dx, dy) > 3) drag.current.moved = true;
        drag.current.x = event.clientX;
        drag.current.y = event.clientY;
        if (drag.current.pan) onPan(-dx * 0.012, dy * 0.012);
        else onOrbit(dx * 0.005, dy * 0.004);
      }}
      onPointerUp={(event) => {
        const session = drag.current;
        drag.current = null;
        if (!session || session.moved) return;
        const id = engineRef.current?.pick(event.clientX, event.clientY);
        if (id) onPick(id);
      }}
      onContextMenu={(event) => event.preventDefault()}
      onWheel={(event) => {
        event.preventDefault();
        onZoom(event.deltaY * 0.01);
      }}
    />
  );
}
