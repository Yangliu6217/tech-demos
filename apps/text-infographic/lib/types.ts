export const MAX_ITEMS = 8;

export const LAYOUT_IDS = [
  "process",
  "timeline",
  "cycle",
  "compare",
  "pyramid",
] as const;

export type LayoutId = (typeof LAYOUT_IDS)[number];

export const THEME_IDS = ["ink", "celadon", "sand", "night"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const RADIUS_IDS = ["sharp", "soft", "round"] as const;
export type RadiusId = (typeof RADIUS_IDS)[number];

export const DENSITY_IDS = ["compact", "regular", "airy"] as const;
export type DensityId = (typeof DENSITY_IDS)[number];

export type InfographicItem = {
  id: string;
  title: string;
  description: string;
};

export type ParsedInfographic = {
  title: string;
  items: InfographicItem[];
  truncated: boolean;
};

export type StyleOptions = {
  themeId: ThemeId;
  radius: RadiusId;
  density: DensityId;
  showNumbers: boolean;
  showDescriptions: boolean;
};

export type PaletteSwatch = {
  fill: string;
  text: string;
  muted: string;
  accent: string;
};

export type ThemeTokens = {
  id: ThemeId;
  name: string;
  canvas: string;
  title: string;
  spine: string;
  arrow: string;
  cardStroke: string;
  palette: PaletteSwatch[];
};

export type NodeShape = "rect" | "trapezoid" | "pill";

export type LayoutNode = {
  id: string;
  index: number;
  title: string;
  description: string;
  titleLines: string[];
  descriptionLines: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  shape: NodeShape;
  topWidth?: number;
  bottomWidth?: number;
  fill: string;
  text: string;
  muted: string;
  accent: string;
  rx: number;
};

export type LayoutEdge = {
  id: string;
  kind: "arrow" | "line" | "arc";
  path: string;
  color: string;
};

export type LayoutMarker = {
  id: string;
  cx: number;
  cy: number;
  r: number;
  fill: string;
};

export type LayoutResult = {
  width: number;
  height: number;
  background: string;
  title: string;
  titleX: number;
  titleY: number;
  titleFill: string;
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  markers: LayoutMarker[];
  extras: Array<{
    id: string;
    kind: "text" | "circle";
    x: number;
    y: number;
    text?: string;
    fill: string;
    r?: number;
  }>;
};

export const DEFAULT_STYLE: StyleOptions = {
  themeId: "ink",
  radius: "soft",
  density: "regular",
  showNumbers: true,
  showDescriptions: true,
};

export const LAYOUT_LABELS: Record<LayoutId, string> = {
  process: "流程步骤",
  timeline: "时间线",
  cycle: "循环",
  compare: "对比",
  pyramid: "金字塔",
};
