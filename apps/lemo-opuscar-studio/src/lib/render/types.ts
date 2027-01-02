import type { Shot, StyleControls, StyleId } from "@/lib/storyboard/types";

export interface CameraTransform {
  scale: number;
  x: number;
  y: number;
  rotate: number;
}

export interface FrameContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  shotTime: number;
  progress: number;
  shot: Shot;
  filmTitle: string;
  styleId: StyleId;
  controls: StyleControls;
  camera: CameraTransform;
}

export type StyleRenderer = (frame: FrameContext) => void;
