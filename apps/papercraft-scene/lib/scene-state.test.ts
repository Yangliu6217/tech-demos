import { describe, expect, test } from "bun:test";
import {
  CAMERA_LIMITS,
  DEFAULT_CAMERA,
  activeReaction,
  createInitialSceneState,
  cycleTheme,
  exportFilename,
  orbitCamera,
  panCamera,
  reactToPiece,
  resetCamera,
  setFoldOpen,
  setLighting,
  setTheme,
  tickReactions,
  toggleFold,
  toggleLighting,
  zoomCamera,
} from "./scene-state";

describe("scene state", () => {
  test("starts in the spring courtyard, open, daytime", () => {
    const state = createInitialSceneState();
    expect(state.themeId).toBe("spring");
    expect(state.lighting).toBe("day");
    expect(state.foldOpen).toBe(true);
    expect(state.camera).toEqual(DEFAULT_CAMERA);
    expect(state.reactions).toEqual([]);
  });

  test("theme and lighting switches ignore unknown ids", () => {
    const start = createInitialSceneState();
    expect(setTheme(start, "autumn").themeId).toBe("autumn");
    expect(setTheme(start, "desert")).toBe(start);
    expect(cycleTheme(start).themeId).toBe("autumn");
    expect(toggleLighting(start).lighting).toBe("night");
    expect(setLighting(start, "dusk")).toBe(start);
  });

  test("fold toggles without touching the camera", () => {
    const start = createInitialSceneState();
    const closed = toggleFold(start);
    expect(closed.foldOpen).toBe(false);
    expect(closed.camera).toEqual(start.camera);
    expect(setFoldOpen(closed, false)).toBe(closed);
    expect(toggleFold(closed).foldOpen).toBe(true);
  });

  test("orbit, pan and zoom stay inside paper-camera limits", () => {
    const start = createInitialSceneState();
    const spun = orbitCamera(start, 10, 10);
    expect(spun.camera.yaw).toBe(CAMERA_LIMITS.yawMax);
    expect(spun.camera.pitch).toBe(CAMERA_LIMITS.pitchMax);
    const dipped = orbitCamera(start, -10, -10);
    expect(dipped.camera.yaw).toBe(CAMERA_LIMITS.yawMin);
    expect(dipped.camera.pitch).toBe(CAMERA_LIMITS.pitchMin);
    const panned = panCamera(start, 20, -20);
    expect(panned.camera.panX).toBe(CAMERA_LIMITS.panMax);
    expect(panned.camera.panZ).toBe(CAMERA_LIMITS.panMin);
    expect(zoomCamera(start, -20).camera.zoom).toBe(CAMERA_LIMITS.zoomMin);
    expect(zoomCamera(start, 20).camera.zoom).toBe(CAMERA_LIMITS.zoomMax);
    expect(resetCamera(spun).camera).toEqual(DEFAULT_CAMERA);
  });

  test("clicking a piece starts a typed reaction that ticks away", () => {
    const start = createInitialSceneState();
    const glowed = reactToPiece(start, "lantern-1");
    expect(activeReaction(glowed, "lantern-1")?.kind).toBe("glow");
    const hopped = reactToPiece(glowed, "koi");
    expect(hopped.reactions).toHaveLength(2);
    expect(activeReaction(hopped, "koi")?.kind).toBe("hop");
    const later = tickReactions(hopped, 0.4);
    expect(activeReaction(later, "lantern-1")?.remaining).toBeCloseTo(0.75);
    const done = tickReactions(later, 2);
    expect(done.reactions).toEqual([]);
    expect(reactToPiece(start, "")).toBe(start);
  });

  test("export filename includes theme, lighting and a stamp", () => {
    const name = exportFilename(
      "snow",
      "night",
      new Date("2026-12-28T08:33:00.000Z"),
    );
    expect(name).toBe("papercraft-snow-night-2026-12-28-08-33-00.png");
  });
});
