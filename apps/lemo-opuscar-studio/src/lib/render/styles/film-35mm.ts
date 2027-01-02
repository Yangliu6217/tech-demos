import { applyCamera } from "../camera";
import { hasMotif } from "../motifs";
import { CJK_FONT, MONO_FONT, drawGrain, hash2 } from "../noise";
import { drawSubtitle } from "../subtitles";
import type { FrameContext, StyleRenderer } from "../types";

function drawScene(frame: FrameContext) {
  const { ctx, width: w, height: h, time, shot } = frame;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#243844");
  sky.addColorStop(0.45, "#7fb7c9");
  sky.addColorStop(1, "#e7b56a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#1b2a32";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  ctx.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.55, h * 0.64);
  ctx.quadraticCurveTo(w * 0.8, h * 0.74, w, h * 0.58);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();

  if (hasMotif(shot, "startrail")) {
    ctx.strokeStyle = "rgba(243,230,207,0.55)";
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(w * 0.75, h * 0.2, 20 + i * 12, time * 0.15, time * 0.15 + 1.2);
      ctx.stroke();
    }
  }
  if (hasMotif(shot, "waves")) {
    ctx.strokeStyle = "rgba(243,230,207,0.45)";
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 10) {
        const y = h * 0.7 + i * 10 + Math.sin(x * 0.02 + time * 1.4 + i) * 6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  if (hasMotif(shot, "city")) {
    ctx.fillStyle = "rgba(27,42,50,0.7)";
    for (let i = 0; i < 7; i += 1) {
      const bh = 40 + hash2(i, 2, 3) * 80;
      ctx.fillRect(30 + i * (w / 7), h * 0.62 - bh, 28, bh);
    }
  }
  if (hasMotif(shot, "forest")) {
    ctx.fillStyle = "#2d4a3e";
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo(20 + i * 40, h * 0.66);
      ctx.lineTo(36 + i * 40, h * 0.42);
      ctx.lineTo(52 + i * 40, h * 0.66);
      ctx.fill();
    }
  }
  if (hasMotif(shot, "tram")) {
    const x = w * 0.18 + Math.sin(time * 0.4) * 30;
    ctx.fillStyle = "#c45c4a";
    ctx.fillRect(x, h * 0.56, 150, 48);
    ctx.fillStyle = "#f3e6cf";
    ctx.fillRect(x + 12, h * 0.58, 36, 22);
    ctx.fillRect(x + 58, h * 0.58, 36, 22);
    ctx.fillRect(x + 104, h * 0.58, 30, 22);
  }
  if (hasMotif(shot, "geometry")) {
    ctx.strokeStyle = "rgba(243,230,207,0.5)";
    ctx.strokeRect(w * 0.62, h * 0.28, 70, 70);
  }
  if (hasMotif(shot, "silhouette")) {
    ctx.fillStyle = "#0b0d10";
    ctx.beginPath();
    ctx.ellipse(w * 0.48, h * 0.58, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w * 0.455, h * 0.6, 16, 42);
  }
}

export const renderFilm35mm: StyleRenderer = (frame: FrameContext) => {
  const { ctx, width: w, height: h, time, shot, controls } = frame;
  const weaveX = Math.sin(time * 13.2) * 1.4;
  const weaveY = Math.cos(time * 11.1) * 1.1;

  ctx.save();
  ctx.translate(weaveX, weaveY);
  applyCamera(ctx, w, h, frame.camera);
  drawScene(frame);
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = `rgba(127,183,201,${0.18 + controls.glow * 0.1})`;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = `rgba(231,181,106,${0.16 + controls.glow * 0.12})`;
  ctx.fillRect(0, h * 0.45, w, h * 0.55);
  ctx.restore();

  const halo = ctx.createRadialGradient(w * 0.7, h * 0.3, 10, w * 0.7, h * 0.3, w * 0.35);
  halo.addColorStop(0, `rgba(255,220,170,${0.18 * controls.glow})`);
  halo.addColorStop(1, "rgba(255,220,170,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  const bar = Math.max(28, h * 0.09);
  ctx.fillStyle = "#050608";
  ctx.fillRect(0, 0, w, bar);
  ctx.fillRect(0, h - bar, w, bar);

  ctx.fillStyle = "#f3e6cf";
  ctx.font = `500 ${Math.max(11, h * 0.022)}px ${MONO_FONT}`;
  const frameNo = String(Math.floor(time * 24)).padStart(4, "0");
  ctx.fillText(`35mm  ${frameNo}`, 18, bar * 0.62);
  ctx.font = `500 ${Math.round(h * 0.032)}px ${CJK_FONT}`;
  ctx.fillText(shot.title, 18, h - bar * 0.38);

  drawSubtitle(frame, "#f3e6cf", { y: h - bar - 18 });
  drawGrain(ctx, w, h, 0.25 + controls.grain * 0.7, time);
};
