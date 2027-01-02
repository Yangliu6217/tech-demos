import { applyCamera } from "../camera";
import { hasMotif } from "../motifs";
import { CJK_FONT, drawGrain, getNoiseTexture, hash2 } from "../noise";
import { drawSubtitle } from "../subtitles";
import type { FrameContext, StyleRenderer } from "../types";

function fillHalftone(
  ctx: CanvasRenderingContext2D,
  color: string,
  ox: number,
  oy: number,
  path: (ctx: CanvasRenderingContext2D) => void,
) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  path(ctx);
  ctx.clip();
  ctx.fillStyle = color;
  const step = 6;
  const { width, height } = ctx.canvas;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const r = 1.1 + hash2(x, y, color.length) * 1.8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSceneInks(frame: FrameContext, ox: number, oy: number, ink: "blue" | "pink" | "yellow") {
  const { ctx, width: w, height: h, time, shot } = frame;
  const color = ink === "blue" ? "#2f5bff" : ink === "pink" ? "#ff4f8b" : "#f5d000";

  fillHalftone(ctx, color, ox, oy, (c) => {
    c.rect(0, h * 0.66, w, h * 0.22);
  });

  if (hasMotif(shot, "city") || hasMotif(shot, "geometry")) {
    for (let i = 0; i < 6; i += 1) {
      const bh = 70 + hash2(i, 2, 4) * 90;
      fillHalftone(ctx, color, ox, oy, (c) => {
        c.rect(w * 0.1 + i * (w * 0.13), h * 0.62 - bh, w * 0.08, bh);
      });
    }
  }
  if (hasMotif(shot, "waves")) {
    fillHalftone(ctx, color, ox, oy, (c) => {
      c.moveTo(0, h * 0.7);
      for (let x = 0; x <= w; x += 12) c.lineTo(x, h * 0.68 + Math.sin(x * 0.03 + time) * 12);
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.closePath();
    });
  }
  if (hasMotif(shot, "forest")) {
    for (let i = 0; i < 7; i += 1) {
      fillHalftone(ctx, color, ox, oy, (c) => {
        c.moveTo(30 + i * 50, h * 0.68);
        c.lineTo(50 + i * 50, h * 0.4);
        c.lineTo(70 + i * 50, h * 0.68);
        c.closePath();
      });
    }
  }
  if (hasMotif(shot, "tram")) {
    fillHalftone(ctx, color, ox, oy, (c) => {
      c.rect(w * 0.28, h * 0.54, 160, 50);
    });
  }
  if (hasMotif(shot, "startrail")) {
    fillHalftone(ctx, color, ox, oy, (c) => {
      c.arc(w * 0.78, h * 0.24, 46, 0, Math.PI * 2);
    });
  }
  if (hasMotif(shot, "silhouette")) {
    fillHalftone(ctx, color, ox, oy, (c) => {
      c.rect(w * 0.47, h * 0.5, 20, 78);
      c.arc(w * 0.48, h * 0.48, 12, 0, Math.PI * 2);
    });
  }
  if (hasMotif(shot, "geometry")) {
    fillHalftone(ctx, color, ox, oy, (c) => {
      c.rect(w * 0.62, h * 0.26, 88, 88);
    });
  }
}

export const renderRisograph: StyleRenderer = (frame: FrameContext) => {
  const { ctx, width: w, height: h, time, shot, controls } = frame;
  ctx.fillStyle = "#f0e2c8";
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.drawImage(getNoiseTexture(Math.min(w, 640), Math.min(h, 360), 33, 80), 0, 0, w, h);
  ctx.restore();

  ctx.save();
  applyCamera(ctx, w, h, frame.camera);
  const drift = Math.sin(time * 1.4) * 3.6;
  ctx.globalCompositeOperation = "multiply";
  drawSceneInks(frame, -4.5 + drift, 2.2, "blue");
  drawSceneInks(frame, 5.2 - drift, -2.8, "pink");
  ctx.globalCompositeOperation = "multiply";
  fillHalftone(ctx, "#f5d000", 0.8, 2.1, (c) => {
    c.rect(w * 0.12, h * 0.18, w * 0.3, h * 0.12);
  });
  ctx.restore();

  ctx.fillStyle = "#1a1a1a";
  ctx.font = `700 ${Math.round(h * 0.05)}px ${CJK_FONT}`;
  ctx.fillText(shot.title, w * 0.08, h * 0.12);
  if (frame.controls.showSubtitles && shot.subtitle) {
    ctx.fillStyle = "rgba(240,226,200,0.88)";
    ctx.fillRect(w * 0.12, h * 0.84, w * 0.76, h * 0.08);
  }
  drawSubtitle(frame, "#1a1a1a");
  drawGrain(ctx, w, h, controls.grain * 0.5, time);
};
