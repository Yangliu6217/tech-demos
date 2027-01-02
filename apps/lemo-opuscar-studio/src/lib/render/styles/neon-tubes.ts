import { applyCamera } from "../camera";
import { hasMotif } from "../motifs";
import { CJK_FONT, drawGrain, hash2 } from "../noise";
import { drawSubtitle } from "../subtitles";
import type { FrameContext, StyleRenderer } from "../types";

function neonStroke(
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number,
  glow: number,
  flicker: number,
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18 * glow * flicker;
  ctx.globalAlpha = 0.28 * flicker;
  ctx.lineWidth = width * 3.2;
  ctx.stroke();
  ctx.globalAlpha = 0.7 * flicker;
  ctx.lineWidth = width * 1.6;
  ctx.stroke();
  ctx.shadowBlur = 6 * glow;
  ctx.globalAlpha = flicker;
  ctx.strokeStyle = "#fff8ee";
  ctx.lineWidth = Math.max(1.2, width * 0.35);
  ctx.stroke();
  ctx.restore();
}

function drawTubeRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  glow: number,
  flicker: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  neonStroke(ctx, color, 4, glow, flicker);
}

function drawRain(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  ctx.save();
  ctx.strokeStyle = "rgba(190,220,255,0.28)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 70; i += 1) {
    const x = hash2(i, 2, 3) * w;
    const speed = 280 + hash2(i, 4, 5) * 220;
    const y = ((time * speed + hash2(i, 8, 1) * h) % (h + 40)) - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCity(ctx: CanvasRenderingContext2D, w: number, h: number, glow: number, time: number) {
  const ground = h * 0.68;
  ctx.fillStyle = "#0b0a12";
  ctx.fillRect(0, 0, w, h);
  const sky = ctx.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, "#090814");
  sky.addColorStop(1, "#151226");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, ground);

  for (let i = 0; i < 9; i += 1) {
    const bw = w * (0.08 + hash2(i, 1, 2) * 0.08);
    const bh = h * (0.18 + hash2(i, 3, 4) * 0.28);
    const x = i * (w / 8.4) - 10;
    ctx.fillStyle = i % 2 === 0 ? "#1a1730" : "#141226";
    ctx.fillRect(x, ground - bh, bw, bh);
    ctx.fillStyle = "rgba(255, 196, 120, 0.18)";
    for (let wy = ground - bh + 10; wy < ground - 12; wy += 14) {
      for (let wx = x + 8; wx < x + bw - 8; wx += 12) {
        if (hash2(wx, wy, 6) > 0.55) ctx.fillRect(wx, wy, 4, 6);
      }
    }
  }

  ctx.fillStyle = "#0a1218";
  ctx.fillRect(0, ground, w, h - ground);
  const wet = ctx.createLinearGradient(0, ground, 0, h);
  wet.addColorStop(0, "rgba(40,70,90,0.35)");
  wet.addColorStop(1, "rgba(8,10,16,0.9)");
  ctx.fillStyle = wet;
  ctx.fillRect(0, ground, w, h - ground);

  const flicker = 0.82 + Math.sin(time * 17) * 0.08 + (hash2(Math.floor(time * 9), 1, 1) > 0.92 ? -0.35 : 0);
  drawTubeRect(ctx, w * 0.12, h * 0.22, w * 0.28, h * 0.12, "#ff3d9e", glow, flicker);
  drawTubeRect(ctx, w * 0.52, h * 0.18, w * 0.3, h * 0.1, "#1ff2d9", glow, 0.9 + Math.sin(time * 11) * 0.08);
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.42);
  ctx.quadraticCurveTo(w * 0.28, h * 0.34, w * 0.4, h * 0.44);
  neonStroke(ctx, "#ffb347", 5, glow, flicker);

  ctx.save();
  ctx.translate(0, ground * 2);
  ctx.scale(1, -0.42);
  ctx.globalAlpha = 0.28;
  drawTubeRect(ctx, w * 0.12, h * 0.22, w * 0.28, h * 0.12, "#ff3d9e", glow, flicker);
  drawTubeRect(ctx, w * 0.52, h * 0.18, w * 0.3, h * 0.1, "#1ff2d9", glow, 1);
  ctx.restore();
}

function drawTram(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, glow: number) {
  const x = ((time * 70) % (w + 180)) - 90;
  const y = h * 0.58;
  ctx.beginPath();
  ctx.roundRect(x, y, 120, 42, 6);
  neonStroke(ctx, "#3d75ff", 3.5, glow, 1);
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 42);
  ctx.lineTo(x + 110, y + 42);
  neonStroke(ctx, "#f4f1ea", 2, glow * 0.6, 0.8);
}

function drawSilhouette(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = "#05040a";
  ctx.beginPath();
  ctx.ellipse(w * 0.46, h * 0.62, 10, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(w * 0.43, h * 0.64, 18, 46);
  ctx.fillRect(w * 0.4, h * 0.7, 8, 28);
  ctx.fillRect(w * 0.49, h * 0.7, 8, 28);
  ctx.restore();
}

function drawStartrail(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, glow: number) {
  ctx.save();
  ctx.translate(w * 0.78, h * 0.16);
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(0, 0, 18 + i * 10, time * 0.2, time * 0.2 + 1.4);
    neonStroke(ctx, i % 2 ? "#1ff2d9" : "#ff3d9e", 2, glow * 0.7, 0.85);
  }
  ctx.restore();
}

export const renderNeonTubes: StyleRenderer = (frame: FrameContext) => {
  const { ctx, width: w, height: h, time, shot, controls } = frame;
  ctx.save();
  applyCamera(ctx, w, h, frame.camera);
  drawCity(ctx, w, h, controls.glow, time);
  if (hasMotif(shot, "startrail")) drawStartrail(ctx, w, h, time, controls.glow);
  if (hasMotif(shot, "tram")) drawTram(ctx, w, h, time, controls.glow);
  if (hasMotif(shot, "silhouette")) drawSilhouette(ctx, w, h);
  if (hasMotif(shot, "geometry")) {
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.36, 28, 0, Math.PI * 2);
    neonStroke(ctx, "#ffb347", 4, controls.glow, 1);
  }
  if (hasMotif(shot, "waves")) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const y = h * 0.74 + Math.sin(x * 0.03 + time * 2) * 8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    neonStroke(ctx, "#3d75ff", 3, controls.glow, 0.9);
  }
  if (hasMotif(shot, "forest")) {
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(40 + i * 36, h * 0.68);
      ctx.lineTo(52 + i * 36, h * 0.5);
      ctx.lineTo(64 + i * 36, h * 0.68);
      neonStroke(ctx, "#1ff2d9", 2.5, controls.glow, 0.8);
    }
  }
  drawRain(ctx, w, h, time);
  ctx.restore();

  ctx.save();
  ctx.font = `600 ${Math.round(h * 0.045)}px ${CJK_FONT}`;
  ctx.fillStyle = "rgba(255,248,238,0.9)";
  ctx.fillText(shot.title, w * 0.06, h * 0.1);
  ctx.restore();
  drawSubtitle(frame, "#f7f1e6", { shadow: "rgba(255,61,158,0.45)" });
  drawGrain(ctx, w, h, controls.grain * 0.7, time);

  const bloom = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.4, w * 0.6);
  bloom.addColorStop(0, `rgba(255,180,220,${0.08 * controls.glow})`);
  bloom.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, w, h);
};
