import { CJK_FONT } from "./noise";
import type { FrameContext } from "./types";

export function drawSubtitle(
  frame: FrameContext,
  color: string,
  options?: { y?: number; size?: number; shadow?: string },
): void {
  if (!frame.controls.showSubtitles || !frame.shot.subtitle) return;
  const { ctx, width, height } = frame;
  const size = options?.size ?? Math.max(16, Math.round(height * 0.038));
  ctx.save();
  ctx.font = `500 ${size}px ${CJK_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  if (options?.shadow) {
    ctx.shadowColor = options.shadow;
    ctx.shadowBlur = 12;
  }
  const y = options?.y ?? height * 0.88;
  ctx.fillText(frame.shot.subtitle, width / 2, y, width * 0.86);
  ctx.restore();
}
