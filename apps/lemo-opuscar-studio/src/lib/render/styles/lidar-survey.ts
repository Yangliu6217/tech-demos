import { applyCamera } from "../camera";
import { hasMotif } from "../motifs";
import { MONO_FONT, drawGrain, hash2 } from "../noise";
import { drawSubtitle } from "../subtitles";
import type { FrameContext, StyleRenderer } from "../types";

function project(x: number, y: number, z: number, w: number, h: number) {
  const depth = 2.8 + z;
  const px = w * 0.5 + (x / depth) * w * 0.55;
  const py = h * 0.62 - (y / depth) * h * 0.7 + z * 18;
  return { px, py, depth };
}

function heightAt(x: number, z: number, time: number, shotHasWaves: boolean, shotHasForest: boolean) {
  let y = Math.sin(x * 0.55 + time * 0.3) * 0.18 + Math.cos(z * 0.4) * 0.12;
  if (shotHasWaves) y += Math.sin(x * 1.4 + time * 1.6) * 0.16;
  if (shotHasForest) y += hash2(Math.round(x * 3), Math.round(z * 3), 4) * 0.35;
  return y;
}

export const renderLidar: StyleRenderer = (frame: FrameContext) => {
  const { ctx, width: w, height: h, time, shot, controls } = frame;
  ctx.fillStyle = "#02080c";
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  applyCamera(ctx, w, h, frame.camera);

  const scan = (time * 0.35 * (0.7 + controls.glow * 0.3)) % 1;
  const waves = hasMotif(shot, "waves");
  const forest = hasMotif(shot, "forest");

  for (let z = 0; z < 28; z += 1) {
    for (let x = -16; x <= 16; x += 1) {
      const y = heightAt(x * 0.22, z * 0.2, time, waves, forest);
      const p = project(x * 0.22, y, z * 0.2, w, h);
      const scanned = z / 28 < scan;
      const elev = (y + 0.4) / 1.1;
      ctx.fillStyle = scanned
        ? `rgba(${50 + elev * 50}, ${230 - elev * 30}, ${190 + elev * 40}, ${0.55 + controls.glow * 0.4})`
        : "rgba(70,140,150,0.45)";
      const size = scanned ? 2.8 : 1.8;
      ctx.fillRect(p.px, p.py, size, size);
    }
  }

  {
    const boxes = hasMotif(shot, "city") ? 6 : hasMotif(shot, "geometry") || hasMotif(shot, "tram") ? 4 : 3;
    for (let i = 0; i < boxes; i += 1) {
      const bx = -1.4 + i * 0.55;
      const bz = 1.6 + (i % 2) * 0.5;
      const bh = 0.55 + hash2(i, 2, 9) * 0.8;
      const base = project(bx, 0, bz, w, h);
      const top = project(bx, bh, bz, w, h);
      ctx.strokeStyle = `rgba(122,255,220,${0.55 + controls.glow * 0.4})`;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(base.px - 18, top.py, 36, Math.max(18, base.py - top.py));
    }
  }

  if (hasMotif(shot, "tram")) {
    const tx = ((time * 0.4) % 3) - 1.5;
    const p = project(tx, 0.2, 2.1, w, h);
    ctx.strokeStyle = "#f4ff7a";
    ctx.strokeRect(p.px - 22, p.py - 12, 44, 16);
  }

  if (hasMotif(shot, "silhouette")) {
    const p = project(0.2, 0.1, 2.4, w, h);
    ctx.fillStyle = "#3dffb0";
    ctx.fillRect(p.px, p.py - 18, 3, 18);
    ctx.fillRect(p.px - 4, p.py - 22, 11, 5);
  }

  if (hasMotif(shot, "startrail")) {
    ctx.strokeStyle = "rgba(244,255,122,0.55)";
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.18, 36, time * 0.3, time * 0.3 + 2.2);
    ctx.stroke();
  }

  const scanY = h * 0.2 + scan * h * 0.55;
  const plane = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18);
  plane.addColorStop(0, "rgba(61,255,176,0)");
  plane.addColorStop(0.5, `rgba(61,255,176,${0.18 + controls.glow * 0.25})`);
  plane.addColorStop(1, "rgba(61,255,176,0)");
  ctx.fillStyle = plane;
  ctx.fillRect(0, scanY - 18, w, 36);

  ctx.strokeStyle = "rgba(26,208,255,0.35)";
  for (let i = 1; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.7, 40 * i + (time * 20) % 40, 12 * i, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(215,255,244,0.7)";
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.beginPath();
  ctx.moveTo(w / 2 - 12, h / 2);
  ctx.lineTo(w / 2 + 12, h / 2);
  ctx.moveTo(w / 2, h / 2 - 12);
  ctx.lineTo(w / 2, h / 2 + 12);
  ctx.stroke();
  ctx.fillStyle = "#d7fff4";
  ctx.font = `500 ${Math.max(11, h * 0.022)}px ${MONO_FONT}`;
  ctx.fillText(`LIDAR  PTS ${1200 + Math.floor(time * 17) % 80}`, 28, 40);
  ctx.fillText(`SCAN ${(Math.min(1, Math.max(0, scan)) * 100).toFixed(1)}%   ELEV ${(Math.sin(time) * 2 + 8).toFixed(2)}m`, 28, 58);
  ctx.fillText(shot.title, 28, h - 28);
  ctx.restore();

  drawSubtitle(frame, "#d7fff4", { y: h * 0.84 });
  drawGrain(ctx, w, h, controls.grain * 0.4, time);
};
