import { locateShot, totalDuration, transitionWindow } from "@/lib/storyboard/timeline";
import type { Film, StyleControls, StyleId } from "@/lib/storyboard/types";
import { cameraFromMove } from "./camera";
import { renderBlueprint } from "./styles/blueprint";
import { renderFilm35mm } from "./styles/film-35mm";
import { renderLidar } from "./styles/lidar-survey";
import { renderNeonTubes } from "./styles/neon-tubes";
import { renderRisograph } from "./styles/risograph";
import { renderSwissKinetic } from "./styles/swiss-kinetic";
import { renderWatercolor } from "./styles/watercolor-wash";
import { renderWoodblock } from "./styles/woodblock";
import type { FrameContext, StyleRenderer } from "./types";

const RENDERERS: Record<StyleId, StyleRenderer> = {
  "neon-tubes": renderNeonTubes,
  "watercolor-wash": renderWatercolor,
  "lidar-survey": renderLidar,
  "film-35mm": renderFilm35mm,
  risograph: renderRisograph,
  "swiss-kinetic": renderSwissKinetic,
  woodblock: renderWoodblock,
  blueprint: renderBlueprint,
};

function paintShot(
  ctx: CanvasRenderingContext2D,
  film: Film,
  time: number,
  controls: StyleControls,
  width: number,
  height: number,
) {
  const location = locateShot(film.shots, time);
  if (!location) {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, width, height);
    return;
  }
  const frame: FrameContext = {
    ctx,
    width,
    height,
    time,
    shotTime: location.localTime,
    progress: location.progress,
    shot: location.shot,
    filmTitle: film.title,
    styleId: film.styleId,
    controls,
    camera: cameraFromMove(location.shot.camera, location.progress, width, height),
  };
  RENDERERS[film.styleId](frame);
}

export function renderFilmFrame(
  ctx: CanvasRenderingContext2D,
  film: Film,
  time: number,
  controls: StyleControls,
): void {
  const { width, height } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const location = locateShot(film.shots, time);
  if (!location) {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, width, height);
    return;
  }

  const next = film.shots[location.index + 1];
  const window = transitionWindow(location.shot, next);
  const remaining = location.end - time;
  const inTransition = Boolean(next && window > 0 && remaining <= window);

  if (!inTransition || !next) {
    paintShot(ctx, film, time, controls, width, height);
    return;
  }

  const t = 1 - remaining / window;
  const transition = location.shot.transition;

  if (transition === "dissolve") {
    paintShot(ctx, film, time, controls, width, height);
    ctx.save();
    ctx.globalAlpha = t;
    paintShot(ctx, film, location.end + 0.001, controls, width, height);
    ctx.restore();
    return;
  }

  if (transition === "flash") {
    paintShot(ctx, film, t < 0.5 ? time : location.end + 0.001, controls, width, height);
    const flash = t < 0.5 ? t * 2 : (1 - t) * 2;
    ctx.fillStyle = `rgba(255,255,255,${flash})`;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (transition === "wipe") {
    paintShot(ctx, film, time, controls, width, height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width * t, height);
    ctx.clip();
    paintShot(ctx, film, location.end + 0.001, controls, width, height);
    ctx.restore();
    return;
  }

  paintShot(ctx, film, time, controls, width, height);
}

export function filmDuration(film: Film): number {
  return totalDuration(film.shots);
}

export function canvasSizeForAspect(aspect: "16:9" | "9:16" | "1:1"): { width: number; height: number } {
  if (aspect === "9:16") return { width: 720, height: 1280 };
  if (aspect === "1:1") return { width: 1080, height: 1080 };
  return { width: 1280, height: 720 };
}
