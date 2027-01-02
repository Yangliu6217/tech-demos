import type { CameraMove } from "@/lib/storyboard/types";
import type { CameraTransform } from "./types";
import { lerp } from "./noise";

export function cameraFromMove(
  move: CameraMove,
  progress: number,
  width: number,
  height: number,
): CameraTransform {
  const t = Math.min(1, Math.max(0, progress));
  switch (move) {
    case "push":
      return { scale: lerp(1, 1.16, t), x: 0, y: lerp(0, -height * 0.02, t), rotate: 0 };
    case "pull":
      return { scale: lerp(1.16, 1, t), x: 0, y: lerp(-height * 0.02, 0, t), rotate: 0 };
    case "pan":
      return { scale: 1.08, x: lerp(-width * 0.06, width * 0.06, t), y: 0, rotate: 0 };
    case "overhead":
      return { scale: lerp(1.02, 1.1, t), x: 0, y: lerp(-height * 0.04, height * 0.03, t), rotate: lerp(-0.02, 0.01, t) };
    default:
      return { scale: 1, x: 0, y: 0, rotate: 0 };
  }
}

export function applyCamera(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camera: CameraTransform,
): void {
  ctx.translate(width / 2 + camera.x, height / 2 + camera.y);
  ctx.rotate(camera.rotate);
  ctx.scale(camera.scale, camera.scale);
  ctx.translate(-width / 2, -height / 2);
}
