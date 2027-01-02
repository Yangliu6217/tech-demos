import { MOTIFS, type Motif, type StyleId } from "./types";

const MOTIF_KEYWORDS: Record<Motif, string[]> = {
  city: ["城市", "街", "楼", "便利店", "霓虹", "都市", "夜市", "巷", "city", "street", "urban", "store", "neon"],
  waves: ["海", "浪", "雨", "河", "潮", "深海", "岸", "ocean", "wave", "sea", "rain", "tide"],
  forest: ["森林", "树", "林", "山", "叶", "竹", "forest", "tree", "woods", "mountain"],
  tram: ["电车", "列车", "轨道", "车站", "地铁", "火车", "tram", "train", "rail", "station"],
  startrail: ["星", "夜空", "银河", "轨", "宇宙", "star", "night sky", "galaxy", "cosmos"],
  geometry: ["几何", "网格", "设计", "建筑", "神殿", "结构", "蓝图", "geometry", "grid", "design", "architecture"],
  silhouette: ["人", "她", "他", "剪影", "旅人", "身影", "person", "figure", "silhouette", "traveler"],
};

const STYLE_KEYWORDS: Record<StyleId, string[]> = {
  "neon-tubes": ["霓虹", "雨夜", "便利店", "灯管", "neon", "rainy night"],
  "watercolor-wash": ["水彩", "晕染", "花", "回忆", "watercolor", "wash"],
  "lidar-survey": ["lidar", "激光", "测绘", "点云", "探测", "深海", "scan", "survey"],
  "film-35mm": ["胶片", "夏", "青春", "电车", "35mm", "film", "summer"],
  risograph: ["孔版", "印刷", "risograph", "riso", "网点"],
  "swiss-kinetic": ["瑞士", "宣言", "极简", "字体", "网格", "swiss", "manifesto", "minimal"],
  woodblock: ["浮世绘", "木刻", "浪", "富士", "ukiyo", "woodblock"],
  blueprint: ["蓝图", "线框", "图纸", "blueprint", "wireframe", "cyanotype"],
};

export function extractMotifs(idea: string): Motif[] {
  const text = idea.toLowerCase();
  const found = MOTIFS.filter((motif) =>
    MOTIF_KEYWORDS[motif].some((keyword) => text.includes(keyword.toLowerCase())),
  );
  if (found.length > 0) return found;
  return ["geometry", "silhouette"];
}

export function recommendStyle(idea: string, preferred?: StyleId): StyleId {
  if (preferred) return preferred;
  const text = idea.toLowerCase();
  let best: StyleId = "film-35mm";
  let bestScore = 0;
  for (const [styleId, keywords] of Object.entries(STYLE_KEYWORDS) as [StyleId, string[]][]) {
    const score = keywords.reduce(
      (sum, keyword) => sum + (text.includes(keyword.toLowerCase()) ? 1 : 0),
      0,
    );
    if (score > bestScore) {
      best = styleId;
      bestScore = score;
    }
  }
  return best;
}

export function motifLabelList(motifs: Motif[]): string {
  return motifs.join(" / ");
}
