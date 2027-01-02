import { applyCamera } from "../camera";
import { hasMotif } from "../motifs";
import { CJK_FONT, drawGrain, getNoiseTexture } from "../noise";
import { drawSubtitle } from "../subtitles";
import type { FrameContext, StyleRenderer } from "../types";

function carvedStroke(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.stroke();
}

export const renderWoodblock: StyleRenderer = (frame: FrameContext) => {
  const { ctx, width: w, height: h, time, shot, controls } = frame;
  ctx.fillStyle = "#efe2c4";
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.drawImage(getNoiseTexture(Math.min(w, 640), Math.min(h, 360), 44, 90), 0, 0, w, h);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(90,60,30,0.12)";
  for (let y = 0; y < h; y += 7) {
    ctx.beginPath();
    ctx.moveTo(0, y + Math.sin(y * 0.1) * 2);
    ctx.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 3, w, y + 1);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  applyCamera(ctx, w, h, frame.camera);

  ctx.fillStyle = "#1d3557";
  ctx.fillRect(0, 0, w, h * 0.42);
  ctx.fillStyle = "#efe2c4";
  ctx.beginPath();
  ctx.arc(w * 0.78, h * 0.2, 34, 0, Math.PI * 2);
  ctx.fill();
  carvedStroke(ctx);

  if (hasMotif(shot, "forest") || hasMotif(shot, "city")) {
    ctx.fillStyle = "#2a9d8f";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w * 0.25, h * 0.28);
    ctx.lineTo(w * 0.48, h * 0.5);
    ctx.closePath();
    ctx.fill();
    carvedStroke(ctx);
  }

  if (hasMotif(shot, "waves") || !hasMotif(shot, "forest")) {
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = i % 2 ? "#1d3557" : "#2a6f8f";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.58 + i * 16);
      for (let x = 0; x <= w; x += 16) {
        ctx.lineTo(x, h * 0.58 + i * 16 + Math.sin(x * 0.03 + time * 1.2 + i) * 10);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, h * 0.58 + i * 16);
      for (let x = 0; x <= w; x += 16) {
        ctx.lineTo(x, h * 0.58 + i * 16 + Math.sin(x * 0.03 + time * 1.2 + i) * 10);
      }
      carvedStroke(ctx);
    }
  }

  if (hasMotif(shot, "tram")) {
    ctx.fillStyle = "#c44536";
    ctx.fillRect(w * 0.2, h * 0.52, 120, 36);
    carvedStroke(ctx);
  }
  if (hasMotif(shot, "startrail")) {
    ctx.strokeStyle = "#d4a054";
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.18, 40, time * 0.2, time * 0.2 + 1.8);
    ctx.stroke();
  }
  if (hasMotif(shot, "geometry")) {
    ctx.fillStyle = "#d4a054";
    ctx.fillRect(w * 0.58, h * 0.4, 64, 64);
    ctx.strokeRect(w * 0.58, h * 0.4, 64, 64);
  }
  if (hasMotif(shot, "silhouette")) {
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.ellipse(w * 0.46, h * 0.56, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w * 0.44, h * 0.58, 14, 36);
  }
  ctx.restore();

  ctx.fillStyle = "#1a1a1a";
  ctx.font = `600 ${Math.round(h * 0.04)}px ${CJK_FONT}`;
  ctx.fillText(shot.title, w * 0.07, h * 0.1);
  ctx.strokeStyle = "#c44536";
  ctx.strokeRect(w * 0.86, h * 0.08, 36, 36);
  ctx.fillStyle = "#c44536";
  ctx.font = `700 14px ${CJK_FONT}`;
  ctx.fillText("绘", w * 0.875, h * 0.115);

  drawSubtitle(frame, "#1a1a1a");
  drawGrain(ctx, w, h, controls.grain * 0.45, time);
};
