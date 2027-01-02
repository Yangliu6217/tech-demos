import { applyCamera } from "../camera";
import { hasMotif } from "../motifs";
import { CJK_FONT, MONO_FONT, drawGrain } from "../noise";
import { drawSubtitle } from "../subtitles";
import type { FrameContext, StyleRenderer } from "../types";

function dimLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  label: string,
  reveal: number,
) {
  if (reveal <= 0) return;
  ctx.save();
  ctx.strokeStyle = "#f2c14e";
  ctx.fillStyle = "#f2c14e";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 + (x2 - x1) * reveal, y1 + (y2 - y1) * reveal);
  ctx.stroke();
  ctx.font = `500 11px ${MONO_FONT}`;
  ctx.fillText(label, (x1 + x2) / 2, (y1 + y2) / 2 - 6);
  ctx.restore();
}

export const renderBlueprint: StyleRenderer = (frame: FrameContext) => {
  const { ctx, width: w, height: h, time, shot, progress, controls } = frame;
  ctx.fillStyle = "#06243a";
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = "rgba(122,215,255,0.18)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(214,243,255,0.7)";
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeRect(26, 26, w - 52, h - 52);
  ctx.restore();

  ctx.save();
  applyCamera(ctx, w, h, frame.camera);
  const draw = Math.min(1, progress * 1.4);
  ctx.strokeStyle = "#d6f3ff";
  ctx.lineWidth = 1.4;

  if (hasMotif(shot, "city") || hasMotif(shot, "geometry")) {
    ctx.strokeRect(w * 0.18, h * 0.32, w * 0.28 * draw, h * 0.34);
    ctx.strokeRect(w * 0.5, h * 0.28, w * 0.22 * draw, h * 0.38);
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.32);
    ctx.lineTo(w * 0.32, h * 0.22);
    ctx.lineTo(w * 0.46, h * 0.32);
    ctx.stroke();
  } else {
    ctx.strokeRect(w * 0.25, h * 0.3, w * 0.5 * draw, h * 0.36);
  }

  if (hasMotif(shot, "tram")) {
    ctx.strokeRect(w * 0.3, h * 0.58, 130 * draw, 36);
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.66);
    ctx.lineTo(w * 0.8, h * 0.66);
    ctx.stroke();
  }
  if (hasMotif(shot, "waves")) {
    ctx.beginPath();
    for (let x = w * 0.15; x < w * 0.85; x += 10) {
      const y = h * 0.72 + Math.sin(x * 0.04 + time) * 6;
      if (x === w * 0.15) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  if (hasMotif(shot, "forest")) {
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(w * 0.2 + i * 40, h * 0.66);
      ctx.lineTo(w * 0.26 + i * 40, h * 0.46);
      ctx.lineTo(w * 0.32 + i * 40, h * 0.66);
      ctx.stroke();
    }
  }
  if (hasMotif(shot, "startrail")) {
    ctx.beginPath();
    ctx.arc(w * 0.75, h * 0.24, 28, 0, Math.PI * 2 * draw);
    ctx.stroke();
  }
  if (hasMotif(shot, "silhouette")) {
    ctx.strokeRect(w * 0.47, h * 0.5, 16, 48);
    ctx.beginPath();
    ctx.arc(w * 0.478, h * 0.48, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  dimLine(ctx, w * 0.18, h * 0.7, w * 0.46, h * 0.7, "8400", Math.max(0, draw - 0.3) / 0.7);
  dimLine(ctx, w * 0.52, h * 0.26, w * 0.52, h * 0.66, "3600", Math.max(0, draw - 0.45) / 0.55);

  ctx.fillStyle = "#7ad7ff";
  ctx.font = `500 12px ${MONO_FONT}`;
  const calloutX = w * 0.62;
  const calloutY = h * 0.24 + Math.sin(time * 2) * 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.54, h * 0.34);
  ctx.lineTo(calloutX, calloutY);
  ctx.stroke();
  ctx.fillText("NODE A-12", calloutX + 6, calloutY);
  ctx.restore();

  ctx.fillStyle = "#d6f3ff";
  ctx.font = `500 ${Math.max(11, h * 0.02)}px ${MONO_FONT}`;
  ctx.fillText("CYANotype  /  REV 08", 36, h - 36);
  ctx.font = `600 ${Math.round(h * 0.034)}px ${CJK_FONT}`;
  ctx.fillText(shot.title, 36, 52);

  drawSubtitle(frame, "#d6f3ff", { y: h * 0.86 });
  drawGrain(ctx, w, h, controls.grain * 0.3, time);
};
