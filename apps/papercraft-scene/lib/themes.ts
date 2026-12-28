export const THEME_IDS = ["spring", "autumn", "snow"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const LIGHTING_IDS = ["day", "night"] as const;
export type LightingId = (typeof LIGHTING_IDS)[number];

export type ThemePalette = {
  page: string;
  groundLight: string;
  groundDark: string;
  path: string;
  pathEdge: string;
  water: string;
  waterDeep: string;
  wall: string;
  wallShade: string;
  roof: string;
  roofShade: string;
  wood: string;
  foliage: string;
  foliageDeep: string;
  blossom: string;
  accent: string;
  lantern: string;
  ink: string;
  kraft: string;
  hillFar: string;
  hillNear: string;
};

export type ThemeDressing = {
  treeKind: "blossom" | "maple" | "pine";
  pondFrozen: boolean;
  lanternsAlwaysLit: boolean;
  falling: "petal" | "leaf" | "snow";
};

export type SceneTheme = {
  id: ThemeId;
  name: string;
  subtitle: string;
  palette: ThemePalette;
  dressing: ThemeDressing;
};

export type LightingRig = {
  id: LightingId;
  key: string;
  keyIntensity: number;
  fill: string;
  fillIntensity: number;
  sky: string;
  groundBounce: string;
  hemiIntensity: number;
  leak: string;
  shadow: string;
  lamp: string;
  lampIntensity: number;
  glow: number;
  exposure: number;
  fog: string;
};

const SPRING: SceneTheme = {
  id: "spring",
  name: "春日庭院",
  subtitle: "苔痕石径与桃花",
  palette: {
    page: "#efe6d2",
    groundLight: "#d5d3b0",
    groundDark: "#b7b888",
    path: "#cfc3a6",
    pathEdge: "#e7dcc4",
    water: "#7eaaa4",
    waterDeep: "#5d8b88",
    wall: "#f0e2c8",
    wallShade: "#d7c4a4",
    roof: "#4f5d62",
    roofShade: "#3b474c",
    wood: "#8a5a3a",
    foliage: "#6f8a4e",
    foliageDeep: "#4f6a38",
    blossom: "#d9898a",
    accent: "#c45c4a",
    lantern: "#d4533a",
    ink: "#4a3224",
    kraft: "#e4d0aa",
    hillFar: "#c5c9a4",
    hillNear: "#a8b07a",
  },
  dressing: {
    treeKind: "blossom",
    pondFrozen: false,
    lanternsAlwaysLit: false,
    falling: "petal",
  },
};

const AUTUMN: SceneTheme = {
  id: "autumn",
  name: "秋日枫桥",
  subtitle: "赭石地面与枫叶",
  palette: {
    page: "#efe0c4",
    groundLight: "#d8c49a",
    groundDark: "#b89a6c",
    path: "#c4ae86",
    pathEdge: "#e4d3b0",
    water: "#6f948c",
    waterDeep: "#4f746e",
    wall: "#ead7b4",
    wallShade: "#d0b890",
    roof: "#5a4638",
    roofShade: "#3f3128",
    wood: "#8d4e2c",
    foliage: "#c46a32",
    foliageDeep: "#8f3f24",
    blossom: "#d9a441",
    accent: "#b5442c",
    lantern: "#c94a32",
    ink: "#4a2c1c",
    kraft: "#e2c89a",
    hillFar: "#cbb48a",
    hillNear: "#b08958",
  },
  dressing: {
    treeKind: "maple",
    pondFrozen: false,
    lanternsAlwaysLit: false,
    falling: "leaf",
  },
};

const SNOW: SceneTheme = {
  id: "snow",
  name: "雪夜灯会",
  subtitle: "青灰石坪与朱砂灯",
  palette: {
    page: "#e6e4de",
    groundLight: "#d5d8dc",
    groundDark: "#b7bec6",
    path: "#c5c0b6",
    pathEdge: "#e4e0d8",
    water: "#c5d0d6",
    waterDeep: "#9aafb8",
    wall: "#efe6d6",
    wallShade: "#d4c8b4",
    roof: "#4a5560",
    roofShade: "#343e48",
    wood: "#7a5340",
    foliage: "#5d6e58",
    foliageDeep: "#3f5240",
    blossom: "#d8dee4",
    accent: "#c43c32",
    lantern: "#d44532",
    ink: "#3a322c",
    kraft: "#ddd2be",
    hillFar: "#c8ced4",
    hillNear: "#aeb6be",
  },
  dressing: {
    treeKind: "pine",
    pondFrozen: true,
    lanternsAlwaysLit: true,
    falling: "snow",
  },
};

export const THEMES: Record<ThemeId, SceneTheme> = {
  spring: SPRING,
  autumn: AUTUMN,
  snow: SNOW,
};

export const THEME_LIST: SceneTheme[] = THEME_IDS.map((id) => THEMES[id]);

const DAY_BASE: Omit<LightingRig, "id" | "leak" | "shadow" | "fog"> = {
  key: "#ffdcb2",
  keyIntensity: 2.35,
  fill: "#f2dcc2",
  fillIntensity: 0.72,
  sky: "#fff0da",
  groundBounce: "#b39a78",
  hemiIntensity: 0.48,
  lamp: "#ffb070",
  lampIntensity: 0,
  glow: 0.28,
  exposure: 1.02,
};

const NIGHT_BASE: Omit<LightingRig, "id" | "leak" | "shadow" | "fog"> = {
  key: "#c8d6ff",
  keyIntensity: 1.15,
  fill: "#7890d0",
  fillIntensity: 0.55,
  sky: "#3a56b0",
  groundBounce: "#22243a",
  hemiIntensity: 0.62,
  lamp: "#ffb070",
  lampIntensity: 4.2,
  glow: 1.25,
  exposure: 0.96,
};

export function isThemeId(value: string): value is ThemeId {
  return (THEME_IDS as readonly string[]).includes(value);
}

export function isLightingId(value: string): value is LightingId {
  return (LIGHTING_IDS as readonly string[]).includes(value);
}

export function getTheme(id: ThemeId): SceneTheme {
  return THEMES[id];
}

export function nextThemeId(id: ThemeId): ThemeId {
  const index = THEME_IDS.indexOf(id);
  return THEME_IDS[(index + 1) % THEME_IDS.length];
}

export function lightingFor(themeId: ThemeId, lighting: LightingId): LightingRig {
  const theme = THEMES[themeId];
  if (lighting === "night") {
    return {
      id: "night",
      ...NIGHT_BASE,
      leak: "#26368a",
      shadow: "#1a2458",
      fog: themeId === "snow" ? "#1a2448" : "#0e1a44",
    };
  }

  if (themeId === "snow") {
    return {
      id: "day",
      ...DAY_BASE,
      key: "#fbf0e0",
      fill: "#a4bbe0",
      fillIntensity: 0.7,
      sky: "#eef2f6",
      groundBounce: "#9aa6b4",
      leak: "#6c84b0",
      shadow: "#6a7c9a",
      fog: "#aab4c8",
      glow: 0.42,
    };
  }

  if (themeId === "autumn") {
    return {
      id: "day",
      ...DAY_BASE,
      key: "#ffd0a0",
      leak: "#8f5034",
      shadow: "#6a3a22",
      fog: "#e6c08a",
    };
  }

  return {
    id: "day",
    ...DAY_BASE,
    leak: "#a0602c",
    shadow: theme.palette.ink,
    fog: "#d8bf8e",
  };
}

export function lanternsLit(themeId: ThemeId, lighting: LightingId): boolean {
  return lighting === "night" || THEMES[themeId].dressing.lanternsAlwaysLit;
}
