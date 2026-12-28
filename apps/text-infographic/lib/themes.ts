import { THEME_IDS, type ThemeId, type ThemeTokens } from "./types";

export const THEMES: Record<ThemeId, ThemeTokens> = {
  ink: {
    id: "ink",
    name: "墨白",
    canvas: "#f7f7f5",
    title: "#1d1d1f",
    spine: "#d2d2d7",
    arrow: "#86868b",
    cardStroke: "rgba(0,0,0,0.06)",
    palette: [
      { fill: "#1d1d1f", text: "#f5f5f7", muted: "#d2d2d7", accent: "#f5f5f7" },
      { fill: "#3a3a3c", text: "#f5f5f7", muted: "#d2d2d7", accent: "#f5f5f7" },
      { fill: "#636366", text: "#ffffff", muted: "#e5e5ea", accent: "#ffffff" },
      { fill: "#8e8e93", text: "#ffffff", muted: "#f2f2f7", accent: "#ffffff" },
    ],
  },
  celadon: {
    id: "celadon",
    name: "青瓷",
    canvas: "#f3f7f4",
    title: "#1b3a32",
    spine: "#c5d5cc",
    arrow: "#5b7f72",
    cardStroke: "rgba(27,58,50,0.08)",
    palette: [
      { fill: "#1f4d42", text: "#f4faf7", muted: "#cfe3da", accent: "#d7efe4" },
      { fill: "#2f6f5e", text: "#f4faf7", muted: "#d5ebe2", accent: "#e7f6ef" },
      { fill: "#4c8c78", text: "#ffffff", muted: "#e4f3ec", accent: "#ffffff" },
      { fill: "#7aa894", text: "#12352c", muted: "#1f4d42", accent: "#12352c" },
    ],
  },
  sand: {
    id: "sand",
    name: "暖沙",
    canvas: "#f8f3ea",
    title: "#3b2f2a",
    spine: "#e0d3c2",
    arrow: "#a78468",
    cardStroke: "rgba(59,47,42,0.08)",
    palette: [
      { fill: "#8c4a32", text: "#fff8f1", muted: "#f0d3c4", accent: "#ffe8d8" },
      { fill: "#b56a45", text: "#fff8f1", muted: "#f6dece", accent: "#fff1e6" },
      { fill: "#c9845a", text: "#3b2f2a", muted: "#6b4a3a", accent: "#3b2f2a" },
      { fill: "#e0b089", text: "#3b2f2a", muted: "#6b4a3a", accent: "#3b2f2a" },
    ],
  },
  night: {
    id: "night",
    name: "夜航",
    canvas: "#111318",
    title: "#f5f5f7",
    spine: "#2c313c",
    arrow: "#8b93a7",
    cardStroke: "rgba(255,255,255,0.08)",
    palette: [
      { fill: "#dbe4ff", text: "#111318", muted: "#3d4660", accent: "#1c2333" },
      { fill: "#9db0e8", text: "#111318", muted: "#2a3348", accent: "#1c2333" },
      { fill: "#6d82c4", text: "#f5f7ff", muted: "#d5def8", accent: "#f5f7ff" },
      { fill: "#3f4f7a", text: "#f5f7ff", muted: "#c9d4f2", accent: "#f5f7ff" },
    ],
  },
};

export const THEME_LIST = THEME_IDS.map((id) => THEMES[id]);

export function getTheme(id: ThemeId): ThemeTokens {
  return THEMES[id];
}

export function swatchFor(theme: ThemeTokens, index: number) {
  return theme.palette[index % theme.palette.length]!;
}
