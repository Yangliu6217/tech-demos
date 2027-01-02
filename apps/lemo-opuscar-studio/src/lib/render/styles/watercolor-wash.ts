import { applyCamera } from "../camera";
import { hasMotif } from "../motifs";
import { CJK_FONT, drawGrain, getNoiseTexture, hash2 } from "../noise";
import { drawSubtitle } from "../subtitles";
import type { FrameContext, StyleRenderer } from "../types";

function blob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  alpha: number,
  seed: number,
) {
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const wobble = 0.82 + hash2(i, seed, 2) * 0.3;
    const px = x + Math.cos(a) * rx * wobble;
    const py = y + Math.sin(a) * ry * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = alpha * 0.55;
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
}

export const renderWatercolor: StyleRenderer = (frame: FrameContext) => {
  const { ctx, width: w, height: h, time, shot, controls } = frame;
  ctx.fillStyle = "#f3ead7";
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.drawImage(getNoiseTexture(Math.min(w, 640), Math.min(h, 360), 21, 70), 0, 0, w, h);
  ctx.restore();

  ctx.save();
  applyCamera(ctx, w, h, frame.camera);
  const breathe = 1 + Math.sin(time * 0.6) * 0.03;

  blob(ctx, w * 0.5, h * 0.28, w * 0.42 * breathe, h * 0.18, "#7aa0b8", 0.28, 1);
  blob(ctx, w * 0.3, h * 0.55, w * 0.28, h * 0.2, "#c46b6b", 0.22, 2);

  if (hasMotif(shot, "waves")) {
    for (let i = 0; i < 4; i += 1) {
      blob(ctx, w * (0.2 + i * 0.2), h * 0.72 + Math.sin(time + i) * 6, w * 0.22, h * 0.08, "#6f8f9f", 0.3, 10 + i);
    }
  }
  if (hasMotif(shot, "forest")) {
    for (let i = 0; i < 6; i += 1) {
      blob(ctx, w * (0.12 + i * 0.14), h * 0.58, w * 0.08, h * 0.2, "#6f8f6a", 0.32, 20 + i);
    }
  }
  if (hasMotif(shot, "city")) {
    for (let i = 0; i < 5; i += 1) {
      blob(ctx, w * (0.18 + i * 0.15), h * 0.5, w * 0.07, h * 0.16, "#2c3a4a", 0.2, 30 + i);
    }
  }
  if (hasMotif(shot, "tram")) {
    blob(ctx, w * 0.55 + Math.sin(time) * 20, h * 0.62, w * 0.16, h * 0.07, "#d9b36a", 0.35, 40);
  }
  if (hasMotif(shot, "startrail")) {
    for (let i = 0; i < 8; i += 1) {
      blob(ctx, hash2(i, 3, 8) * w, hash2(i, 5, 2) * h * 0.35, 10, 10, "#d9b36a", 0.25, 50 + i);
    }
  }
  if (hasMotif(shot, "geometry")) {
    blob(ctx, w * 0.7, h * 0.38, 50, 50, "#c46b6b", 0.25, 60);
    blob(ctx, w * 0.62, h * 0.42, 36, 36, "#7aa0b8", 0.22, 61);
  }
  if (hasMotif(shot, "silhouette")) {
    blob(ctx, w * 0.46, h * 0.64, 16, 38, "#2c3a4a", 0.35, 70);
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#2c3a4a";
  ctx.font = `500 ${Math.round(h * 0.042)}px ${CJK_FONT}`;
  ctx.fillText(shot.title, w * 0.07, h * 0.12);
  ctx.restore();
  drawSubtitle(frame, "#2c3a4a");
  drawGrain(ctx, w, h, controls.grain * 0.55, time);
};
