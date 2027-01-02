export const STYLE_IDS = [
  "neon-tubes",
  "watercolor-wash",
  "lidar-survey",
  "film-35mm",
  "risograph",
  "swiss-kinetic",
  "woodblock",
  "blueprint",
] as const;

export type StyleId = (typeof STYLE_IDS)[number];

export const MOTIFS = [
  "city",
  "waves",
  "forest",
  "tram",
  "startrail",
  "geometry",
  "silhouette",
] as const;

export type Motif = (typeof MOTIFS)[number];

export const CAMERA_MOVES = ["push", "pull", "pan", "overhead", "static"] as const;
export type CameraMove = (typeof CAMERA_MOVES)[number];

export const TRANSITIONS = ["cut", "dissolve", "flash", "wipe"] as const;
export type Transition = (typeof TRANSITIONS)[number];

export const ASPECT_RATIOS = ["16:9", "9:16", "1:1"] as const;
export type AspectRatio = (typeof ASPECT_RATIOS)[number];

export const MOTIF_LABELS: Record<Motif, string> = {
  city: "城市",
  waves: "海浪",
  forest: "森林",
  tram: "电车",
  startrail: "星轨",
  geometry: "几何",
  silhouette: "人物剪影",
};

export const CAMERA_LABELS: Record<CameraMove, string> = {
  push: "推镜",
  pull: "拉镜",
  pan: "摇镜",
  overhead: "俯拍",
  static: "静止",
};

export const TRANSITION_LABELS: Record<Transition, string> = {
  cut: "硬切",
  dissolve: "叠化",
  flash: "闪白",
  wipe: "遮罩",
};

export interface Shot {
  id: string;
  title: string;
  prompt: string;
  subtitle: string;
  camera: CameraMove;
  duration: number;
  motifs: Motif[];
  transition: Transition;
}

export interface Film {
  id: string;
  title: string;
  idea: string;
  styleId: StyleId;
  shots: Shot[];
}

export interface StyleControls {
  grain: number;
  pacing: number;
  glow: number;
  showSubtitles: boolean;
}

export const DEFAULT_CONTROLS: StyleControls = {
  grain: 0.42,
  pacing: 1,
  glow: 0.72,
  showSubtitles: true,
};

export function isStyleId(value: unknown): value is StyleId {
  return typeof value === "string" && (STYLE_IDS as readonly string[]).includes(value);
}

export function isMotif(value: unknown): value is Motif {
  return typeof value === "string" && (MOTIFS as readonly string[]).includes(value);
}

export function isCameraMove(value: unknown): value is CameraMove {
  return typeof value === "string" && (CAMERA_MOVES as readonly string[]).includes(value);
}

export function isTransition(value: unknown): value is Transition {
  return typeof value === "string" && (TRANSITIONS as readonly string[]).includes(value);
}

export function clampDuration(value: number): number {
  if (!Number.isFinite(value)) return 4;
  return Math.min(12, Math.max(2, Math.round(value * 10) / 10));
}

export function createShotId(): string {
  return `shot-${Math.random().toString(36).slice(2, 10)}`;
}
