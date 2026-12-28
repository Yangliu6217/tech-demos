import {
  isLightingId,
  isThemeId,
  nextThemeId,
  type LightingId,
  type ThemeId,
} from "./themes";

export const CAMERA_LIMITS = {
  yawMin: -Math.PI * 0.85,
  yawMax: Math.PI * 0.85,
  pitchMin: (40 * Math.PI) / 180,
  pitchMax: (55 * Math.PI) / 180,
  panMin: -6,
  panMax: 6,
  zoomMin: 16,
  zoomMax: 30,
} as const;

export const DEFAULT_CAMERA = {
  yaw: 0.38,
  pitch: (48 * Math.PI) / 180,
  panX: 0.4,
  panZ: 0.2,
  zoom: 22,
} as const;

export type CameraState = {
  yaw: number;
  pitch: number;
  panX: number;
  panZ: number;
  zoom: number;
};

export type ReactionKind = "sway" | "glow" | "hop" | "flutter";

export type PieceReaction = {
  pieceId: string;
  kind: ReactionKind;
  remaining: number;
};

export type SceneState = {
  themeId: ThemeId;
  lighting: LightingId;
  foldOpen: boolean;
  camera: CameraState;
  reactions: PieceReaction[];
  hintVisible: boolean;
};

export const REACTION_DURATION = 1.15;

export const PIECE_REACTIONS: Record<string, ReactionKind> = {
  pavilion: "flutter",
  "moon-gate": "sway",
  cottage: "flutter",
  bridge: "hop",
  koi: "hop",
  "lantern-1": "glow",
  "lantern-2": "glow",
  "lantern-3": "glow",
  "tree-blossom-1": "sway",
  "tree-blossom-2": "sway",
  "tree-pine-1": "sway",
  "tree-pine-2": "sway",
  "tree-willow": "sway",
  "bush-1": "sway",
  "bush-2": "sway",
  "bush-3": "sway",
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function createInitialSceneState(): SceneState {
  return {
    themeId: "spring",
    lighting: "day",
    foldOpen: true,
    camera: { ...DEFAULT_CAMERA },
    reactions: [],
    hintVisible: true,
  };
}

export function setTheme(state: SceneState, themeId: string): SceneState {
  if (!isThemeId(themeId) || themeId === state.themeId) return state;
  return { ...state, themeId, hintVisible: false };
}

export function cycleTheme(state: SceneState): SceneState {
  return setTheme(state, nextThemeId(state.themeId));
}

export function setLighting(state: SceneState, lighting: string): SceneState {
  if (!isLightingId(lighting) || lighting === state.lighting) return state;
  return { ...state, lighting, hintVisible: false };
}

export function toggleLighting(state: SceneState): SceneState {
  return setLighting(state, state.lighting === "day" ? "night" : "day");
}

export function setFoldOpen(state: SceneState, foldOpen: boolean): SceneState {
  if (state.foldOpen === foldOpen) return state;
  return { ...state, foldOpen, hintVisible: false };
}

export function toggleFold(state: SceneState): SceneState {
  return setFoldOpen(state, !state.foldOpen);
}

export function orbitCamera(
  state: SceneState,
  deltaYaw: number,
  deltaPitch: number,
): SceneState {
  return {
    ...state,
    hintVisible: false,
    camera: {
      ...state.camera,
      yaw: clamp(
        state.camera.yaw + deltaYaw,
        CAMERA_LIMITS.yawMin,
        CAMERA_LIMITS.yawMax,
      ),
      pitch: clamp(
        state.camera.pitch + deltaPitch,
        CAMERA_LIMITS.pitchMin,
        CAMERA_LIMITS.pitchMax,
      ),
    },
  };
}

export function panCamera(
  state: SceneState,
  deltaX: number,
  deltaZ: number,
): SceneState {
  return {
    ...state,
    hintVisible: false,
    camera: {
      ...state.camera,
      panX: clamp(
        state.camera.panX + deltaX,
        CAMERA_LIMITS.panMin,
        CAMERA_LIMITS.panMax,
      ),
      panZ: clamp(
        state.camera.panZ + deltaZ,
        CAMERA_LIMITS.panMin,
        CAMERA_LIMITS.panMax,
      ),
    },
  };
}

export function zoomCamera(state: SceneState, delta: number): SceneState {
  return {
    ...state,
    hintVisible: false,
    camera: {
      ...state.camera,
      zoom: clamp(
        state.camera.zoom + delta,
        CAMERA_LIMITS.zoomMin,
        CAMERA_LIMITS.zoomMax,
      ),
    },
  };
}

export function resetCamera(state: SceneState): SceneState {
  return { ...state, camera: { ...DEFAULT_CAMERA }, hintVisible: false };
}

export function reactionKindFor(pieceId: string): ReactionKind {
  return PIECE_REACTIONS[pieceId] ?? "sway";
}

export function reactToPiece(state: SceneState, pieceId: string): SceneState {
  if (!pieceId) return state;
  const next = state.reactions.filter((item) => item.pieceId !== pieceId);
  next.push({
    pieceId,
    kind: reactionKindFor(pieceId),
    remaining: REACTION_DURATION,
  });
  return { ...state, reactions: next, hintVisible: false };
}

export function tickReactions(state: SceneState, dt: number): SceneState {
  if (state.reactions.length === 0 || dt <= 0) return state;
  const reactions = state.reactions
    .map((item) => ({ ...item, remaining: item.remaining - dt }))
    .filter((item) => item.remaining > 0);
  if (reactions.length === state.reactions.length) {
    const unchanged = reactions.every(
      (item, index) => item.remaining === state.reactions[index]?.remaining,
    );
    if (unchanged) return state;
  }
  return { ...state, reactions };
}

export function activeReaction(
  state: SceneState,
  pieceId: string,
): PieceReaction | undefined {
  return state.reactions.find((item) => item.pieceId === pieceId);
}

export function hideHint(state: SceneState): SceneState {
  if (!state.hintVisible) return state;
  return { ...state, hintVisible: false };
}

export function exportFilename(
  themeId: ThemeId,
  lighting: LightingId,
  now = new Date(),
): string {
  const stamp = now.toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return `papercraft-${themeId}-${lighting}-${stamp}.png`;
}
