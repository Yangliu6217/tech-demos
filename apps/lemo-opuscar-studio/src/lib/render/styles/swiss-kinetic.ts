import { applyCamera } from "../camera";
import { hasMotif } from "../motifs";
import { CJK_FONT, drawGrain } from "../noise";
import { drawSubtitle } from "../subtitles";
import type { FrameContext, StyleRenderer } from "../types";

export const renderSwissKinetic: StyleRenderer = (frame: FrameContext) => {
  const { ctx, width: w, height: h, time, shot, progress, controls } = frame;
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  applyCamera(ctx, w, h, frame.camera);

  ctx.strokeStyle = "rgba(17,17,17,0.12)";
  ctx.lineWidth = 1;
  const cols = 6;
  const rows = 8;
  for (let i = 0; i <= cols; i += 1) {
    const x = (w / cols) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let i = 0; i <= rows; i += 1) {
    const y = (h / rows) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const beat = (Math.sin(time * 3.2) + 1) / 2;
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, h * 0.08, w * (0.18 + progress * 0.2), 18);
  ctx.fillStyle = "#e10600";
  ctx.fillRect(w * 0.62, h * (0.2 + beat * 0.04), w * 0.3, 28);
  ctx.fillStyle = "#1f4bff";
  ctx.fillRect(w * 0.08, h * 0.7, 22, h * 0.18);

  if (hasMotif(shot, "geometry") || shot.motifs.length === 0) {
    ctx.strokeStyle = "#111";
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.55, h * 0.42, 90, 90);
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.58, 36, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (hasMotif(shot, "city")) {
    ctx.fillStyle = "#111";
    for (let i = 0; i < 4; i += 1) ctx.fillRect(w * 0.12 + i * 28, h * 0.5, 18, 40 + i * 10);
  }
  if (hasMotif(shot, "tram")) {
    ctx.fillStyle = "#f5c400";
    ctx.fillRect(w * 0.2 + progress * 80, h * 0.62, 90, 24);
  }
  if (hasMotif(shot, "waves")) {
    ctx.strokeStyle = "#1f4bff";
    ctx.beginPath();
    for (let x = 0; x < w; x += 8) {
      const y = h * 0.78 + Math.sin(x * 0.04 + time * 2) * 8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  if (hasMotif(shot, "forest")) {
    ctx.fillStyle = "#111";
    ctx.fillRect(w * 0.4, h * 0.48, 8, 70);
    ctx.fillRect(w * 0.46, h * 0.44, 8, 80);
  }
  if (hasMotif(shot, "startrail")) {
    ctx.strokeStyle = "#e10600";
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.22, 30, time, time + 2);
    ctx.stroke();
  }
  if (hasMotif(shot, "silhouette")) {
    ctx.fillStyle = "#111";
    ctx.fillRect(w * 0.48, h * 0.5, 14, 54);
  }

  const slide = (1 - Math.min(1, progress * 2.2)) * 40;
  ctx.fillStyle = "#111111";
  ctx.font = `700 ${Math.round(h * 0.11)}px ${CJK_FONT}`;
  ctx.fillText(shot.title, w * 0.08, h * 0.38 + slide, w * 0.84);
  ctx.font = `500 ${Math.round(h * 0.035)}px ${CJK_FONT}`;
  ctx.fillText(frame.filmTitle, w * 0.08, h * 0.46);
  ctx.restore();

  drawSubtitle(frame, "#111111", { y: h * 0.9 });
  drawGrain(ctx, w, h, controls.grain * 0.25, time);
};
