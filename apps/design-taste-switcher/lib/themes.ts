export const THEME_IDS = [
  "ai-slop",
  "apple-minimal",
  "swiss-editorial",
  "soft-glow",
  "warm-paper",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const REQUIRED_TOKEN_KEYS = [
  "--preview-bg",
  "--preview-fg",
  "--preview-muted",
  "--preview-accent",
  "--preview-accent-fg",
  "--preview-surface",
  "--preview-border",
  "--preview-radius",
  "--preview-shadow",
  "--preview-font-display",
  "--preview-font-body",
  "--preview-font-mono",
  "--preview-space",
  "--preview-tracking",
  "--preview-hero-size",
  "--preview-card-bg",
  "--preview-glow",
  "--preview-rule",
] as const;

export type TokenKey = (typeof REQUIRED_TOKEN_KEYS)[number];
export type ThemeTokens = Record<TokenKey, string>;

export type RadiusTweak = "sharp" | "default" | "round";
export type SpacingTweak = "compact" | "default" | "airy";

export type Tweaks = {
  radius: RadiusTweak;
  spacing: SpacingTweak;
  accentId: string;
};

export type AccentOption = {
  id: string;
  name: string;
  value: string;
  fg: string;
};

export type AuditRule = {
  title: string;
  slop: string;
  craft: string;
};

export type Theme = {
  id: ThemeId;
  name: string;
  shortName: string;
  tagline: string;
  tokens: ThemeTokens;
  accents: AccentOption[];
  defaultAccentId: string;
  rules: AuditRule[];
  atmosphere: string;
  paletteNotes: string[];
  typeNotes: string[];
  layoutNotes: string[];
  componentNotes: string[];
  antiPatterns: string[];
};

export const DEFAULT_TWEAKS: Tweaks = {
  radius: "default",
  spacing: "default",
  accentId: "",
};

const SANS =
  'var(--font-noto-sans-sc), "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const SERIF =
  'var(--font-noto-serif-sc), "Songti SC", "Noto Serif SC", serif';
const GEIST = `var(--font-geist-sans), ${SANS}`;
const MONO = `var(--font-geist-mono), ui-monospace, monospace`;
const PLEX = `var(--font-ibm-plex), ${SANS}`;

export const THEMES: Record<ThemeId, Theme> = {
  "ai-slop": {
    id: "ai-slop",
    name: "默认 AI 模板感",
    shortName: "AI 模板感",
    tagline: "紫蓝渐变、重投影、玻璃拟态与口号徽章，作为对照样本。",
    tokens: {
      "--preview-bg": "#5b4dff",
      "--preview-fg": "#ffffff",
      "--preview-muted": "rgba(255,255,255,0.78)",
      "--preview-accent": "#22d3ee",
      "--preview-accent-fg": "#082f49",
      "--preview-surface": "rgba(255,255,255,0.14)",
      "--preview-border": "rgba(255,255,255,0.28)",
      "--preview-radius": "24px",
      "--preview-shadow": "0 24px 60px rgba(76, 29, 149, 0.45)",
      "--preview-font-display": SANS,
      "--preview-font-body": SANS,
      "--preview-font-mono": MONO,
      "--preview-space": "1.25rem",
      "--preview-tracking": "-0.02em",
      "--preview-hero-size": "2.6rem",
      "--preview-card-bg": "rgba(255,255,255,0.16)",
      "--preview-glow": "0 0 80px rgba(34, 211, 238, 0.55)",
      "--preview-rule": "transparent",
    },
    accents: [
      { id: "cyan", name: "霓虹青", value: "#22d3ee", fg: "#082f49" },
      { id: "pink", name: "电光粉", value: "#f472b6", fg: "#500724" },
      { id: "lime", name: "荧光柠", value: "#a3e635", fg: "#1a2e05" },
    ],
    defaultAccentId: "cyan",
    rules: [
      {
        title: "间距节奏",
        slop: "区块间距忽大忽小，卡片内部却塞满徽章和装饰。",
        craft: "先定一条 8px 基准，再用同一套倍数拉开层级。",
      },
      {
        title: "字体对比",
        slop: "标题、正文、按钮几乎同一字重，只靠放大和渐变字制造热闹。",
        craft: "用字号、字重、颜色三件事建立层级，避免渐变字。",
      },
      {
        title: "色彩克制",
        slop: "紫到蓝的大面积渐变，再叠青色霓虹，强调色失去指向。",
        craft: "中性底 + 最多一个强调色，饱和度留给真正的行动。",
      },
      {
        title: "边框与圆角",
        slop: "24px 大圆角、玻璃描边和彩色投影同时出现。",
        craft: "圆角服务触控与气质，边框用发丝线，投影几乎看不见。",
      },
    ],
    atmosphere:
      "这是未经约束的默认生成页：气氛热闹，但没有材料、光线或编辑立场。",
    paletteNotes: [
      "背景使用高饱和紫蓝渐变，前景几乎全白。",
      "强调色是第二套霓虹，默认青色，容易和背景抢戏。",
    ],
    typeNotes: [
      "中西文都落在同一套无衬线，标题靠放大取胜。",
      "口号徽章用小号加粗英文，打断阅读节奏。",
    ],
    layoutNotes: [
      "Hero 居中堆叠，功能区是三张同质玻璃卡片。",
      "指标条漂浮在半透明底上，缺少对齐轴线。",
    ],
    componentNotes: [
      "主按钮使用渐变填充和彩色外发光。",
      "卡片同时使用模糊、描边、投影三种分离手段。",
    ],
    antiPatterns: [
      "禁止把紫蓝渐变当作默认品牌色。",
      "禁止玻璃拟态叠加彩色 drop shadow。",
      "禁止用口号徽章代替具体产品事实。",
    ],
  },
  "apple-minimal": {
    id: "apple-minimal",
    name: "Apple 极简工艺",
    shortName: "Apple 极简",
    tagline: "大留白、克制字阶、发丝线与中性表面。",
    tokens: {
      "--preview-bg": "#f5f5f7",
      "--preview-fg": "#1d1d1f",
      "--preview-muted": "#6e6e73",
      "--preview-accent": "#0071e3",
      "--preview-accent-fg": "#ffffff",
      "--preview-surface": "#ffffff",
      "--preview-border": "rgba(0,0,0,0.08)",
      "--preview-radius": "18px",
      "--preview-shadow": "0 1px 2px rgba(0,0,0,0.04)",
      "--preview-font-display": GEIST,
      "--preview-font-body": GEIST,
      "--preview-font-mono": MONO,
      "--preview-space": "1.75rem",
      "--preview-tracking": "-0.022em",
      "--preview-hero-size": "2.75rem",
      "--preview-card-bg": "#ffffff",
      "--preview-glow": "none",
      "--preview-rule": "rgba(0,0,0,0.08)",
    },
    accents: [
      { id: "blue", name: "系统蓝", value: "#0071e3", fg: "#ffffff" },
      { id: "graphite", name: "石墨", value: "#1d1d1f", fg: "#ffffff" },
      { id: "green", name: "松针", value: "#0f7b4c", fg: "#ffffff" },
    ],
    defaultAccentId: "blue",
    rules: [
      {
        title: "间距节奏",
        slop: "元素贴在一起，靠装饰填空。",
        craft: "Hero 上下留出接近一屏的呼吸，卡片内边距统一。",
      },
      {
        title: "字体对比",
        slop: "标题和正文缺少光学字距与字重差。",
        craft: "标题收紧字距、提高字重；正文用中灰，行长受控。",
      },
      {
        title: "色彩克制",
        slop: "整页铺满品牌渐变。",
        craft: "浅灰画布、近黑文字，蓝色只出现在可点击处。",
      },
      {
        title: "边框与圆角",
        slop: "大圆角配重投影。",
        craft: "18px 连续圆角，1px 发丝边，投影薄到几乎没有。",
      },
    ],
    atmosphere:
      "像一件被打磨过的硬件说明书：安静、精确、把注意力留给内容和操作。",
    paletteNotes: [
      "画布 #f5f5f7，表面纯白，正文 #1d1d1f。",
      "强调色仅用于主按钮与少量链接。",
    ],
    typeNotes: [
      "西文优先 Geist，中文回退苹方 / 思源黑体。",
      "标题 tracking 约 -0.022em，正文 1.5 倍行高。",
    ],
    layoutNotes: [
      "单栏居中，最大宽度克制。",
      "三张功能卡等宽，指标条用细分割线而不是色块。",
    ],
    componentNotes: [
      "主按钮为实心胶囊，次按钮为文字链。",
      "卡片无玻璃模糊，仅白底 + 发丝边。",
    ],
    antiPatterns: [
      "不要使用紫色渐变或霓虹描边。",
      "不要给卡片加大面积彩色投影。",
      "不要在标题上使用渐变填充字。",
    ],
  },
  "swiss-editorial": {
    id: "swiss-editorial",
    name: "瑞士网格编辑风",
    shortName: "瑞士网格",
    tagline: "不对称网格、严格字阶、黑 / 纸 / 朱红，直角到底。",
    tokens: {
      "--preview-bg": "#f3efe6",
      "--preview-fg": "#111111",
      "--preview-muted": "#3f3f3f",
      "--preview-accent": "#e10600",
      "--preview-accent-fg": "#ffffff",
      "--preview-surface": "#f3efe6",
      "--preview-border": "#111111",
      "--preview-radius": "0px",
      "--preview-shadow": "none",
      "--preview-font-display": PLEX,
      "--preview-font-body": PLEX,
      "--preview-font-mono": MONO,
      "--preview-space": "1.5rem",
      "--preview-tracking": "-0.04em",
      "--preview-hero-size": "2.45rem",
      "--preview-card-bg": "#f3efe6",
      "--preview-glow": "none",
      "--preview-rule": "#111111",
    },
    accents: [
      { id: "vermilion", name: "朱红", value: "#e10600", fg: "#ffffff" },
      { id: "ink", name: "墨黑", value: "#111111", fg: "#f3efe6" },
      { id: "cobalt", name: "钴蓝", value: "#0033a0", fg: "#ffffff" },
    ],
    defaultAccentId: "vermilion",
    rules: [
      {
        title: "间距节奏",
        slop: "居中对称，模块之间没有轴线。",
        craft: "左对齐网格，栏宽与页边距锁定，编号落在同一竖线上。",
      },
      {
        title: "字体对比",
        slop: "字号跳跃随意，缺少字阶表。",
        craft: "展示级标题极大且收紧，标签用小号等宽，中间层级很少。",
      },
      {
        title: "色彩克制",
        slop: "多色渐变同时出场。",
        craft: "纸色底、墨色字，朱红只做一条强调。",
      },
      {
        title: "边框与圆角",
        slop: "圆角和阴影软化一切边缘。",
        craft: "0px 圆角，2px 墨线分割，不用投影。",
      },
    ],
    atmosphere:
      "像一张被精确裁切的海报：网格先于装饰，信息按阅读顺序落下。",
    paletteNotes: [
      "纸色 #f3efe6，墨色 #111111。",
      "禁止渐变、禁止半透明玻璃。",
    ],
    typeNotes: [
      "西文 IBM Plex Sans，中文黑体；标题 tracking 收紧。",
      "编号与指标使用等宽字体，形成编辑节奏。",
    ],
    layoutNotes: [
      "Hero 左重右轻，标题跨越多列。",
      "功能区是带编号的三列，而不是漂浮卡片。",
    ],
    componentNotes: [
      "按钮是直角墨底或朱红底，无圆角无阴影。",
      "分割线承担结构，不靠卡片浮起。",
    ],
    antiPatterns: [
      "禁止圆角按钮和胶囊徽章。",
      "禁止居中堆叠的营销 Hero。",
      "禁止柔和投影和模糊背景。",
    ],
  },
  "soft-glow": {
    id: "soft-glow",
    name: "柔和未来光晕",
    shortName: "未来光晕",
    tagline: "黑曜石画布、几何形体、径向环境光与克制的等宽点缀。",
    tokens: {
      "--preview-bg": "#0b0d12",
      "--preview-fg": "#e8edf5",
      "--preview-muted": "#9aa6b8",
      "--preview-accent": "#7dd3c7",
      "--preview-accent-fg": "#06201c",
      "--preview-surface": "#141821",
      "--preview-border": "rgba(232,237,245,0.12)",
      "--preview-radius": "14px",
      "--preview-shadow": "0 0 0 1px rgba(125,211,199,0.08)",
      "--preview-font-display": GEIST,
      "--preview-font-body": GEIST,
      "--preview-font-mono": MONO,
      "--preview-space": "1.5rem",
      "--preview-tracking": "-0.03em",
      "--preview-hero-size": "2.7rem",
      "--preview-card-bg": "#141821",
      "--preview-glow":
        "radial-gradient(ellipse at 50% 0%, rgba(125,211,199,0.22), transparent 58%)",
      "--preview-rule": "rgba(232,237,245,0.12)",
    },
    accents: [
      { id: "mint", name: "雾薄荷", value: "#7dd3c7", fg: "#06201c" },
      { id: "amber", name: "灯琥珀", value: "#e8b86d", fg: "#2a1c08" },
      { id: "ice", name: "冰灰蓝", value: "#9bb7d4", fg: "#0b1220" },
    ],
    defaultAccentId: "mint",
    rules: [
      {
        title: "间距节奏",
        slop: "装饰光斑填满空隙，内容反而拥挤。",
        craft: "暗底上用更大的组间距，光晕只出现在 Hero 背后。",
      },
      {
        title: "字体对比",
        slop: "霓虹描边字和全大写口号。",
        craft: "浅灰正文 + 近白标题，等宽只用于标签和指标。",
      },
      {
        title: "色彩克制",
        slop: "高饱和紫青对撞。",
        craft: "黑曜石底，单一低饱和强调色，光是环境而不是描边。",
      },
      {
        title: "边框与圆角",
        slop: "发光边框模拟科幻 HUD。",
        craft: "细线内描边，14px 圆角，几何圆作为背景形体。",
      },
    ],
    atmosphere:
      "夜里的仪器面板：光从深处漫出来，界面本身保持冷静。",
    paletteNotes: [
      "画布 #0b0d12，表面 #141821，正文 #e8edf5。",
      "强调色饱和度低于霓虹，只做环境光与主按钮。",
    ],
    typeNotes: [
      "标题 Geist，标签 Geist Mono。",
      "避免全大写长句；等宽只做短标签。",
    ],
    layoutNotes: [
      "Hero 居中但留出暗场，背景有一枚模糊几何圆。",
      "卡片落在同一暗表面，靠细线而不是投影分层。",
    ],
    componentNotes: [
      "主按钮用强调色实心，文字深色以保证对比。",
      "禁止按钮外发光和彩色描边动画。",
    ],
    antiPatterns: [
      "禁止紫粉霓虹和扫描线装饰。",
      "禁止玻璃拟态叠在光晕上。",
      "禁止用发光描边代替层级。",
    ],
  },
  "warm-paper": {
    id: "warm-paper",
    name: "温暖纸质手作",
    shortName: "纸质手作",
    tagline: "象牙纸底、衬线标题、墨线边框与平静的编辑节奏。",
    tokens: {
      "--preview-bg": "#f4ead8",
      "--preview-fg": "#2b241c",
      "--preview-muted": "#6b5e50",
      "--preview-accent": "#9a3412",
      "--preview-accent-fg": "#fff7ed",
      "--preview-surface": "#fbf6ec",
      "--preview-border": "#2b241c",
      "--preview-radius": "2px",
      "--preview-shadow": "none",
      "--preview-font-display": SERIF,
      "--preview-font-body": SANS,
      "--preview-font-mono": MONO,
      "--preview-space": "1.6rem",
      "--preview-tracking": "-0.01em",
      "--preview-hero-size": "2.25rem",
      "--preview-card-bg": "#fbf6ec",
      "--preview-glow": "none",
      "--preview-rule": "#2b241c",
    },
    accents: [
      { id: "clay", name: "陶土", value: "#9a3412", fg: "#fff7ed" },
      { id: "forest", name: "林墨", value: "#3f4f3a", fg: "#f4ead8" },
      { id: "indigo", name: "靛墨", value: "#1e3a5f", fg: "#f4ead8" },
    ],
    defaultAccentId: "clay",
    rules: [
      {
        title: "间距节奏",
        slop: "模块像插件一样堆叠，缺少段落感。",
        craft: "按印刷品的段前段后留白，卡片像贴在纸上的剪报。",
      },
      {
        title: "字体对比",
        slop: "全站无衬线，标题只是更大的黑体。",
        craft: "衬线做标题，黑体做说明，形成纸媒的声部差。",
      },
      {
        title: "色彩克制",
        slop: "冷色科技渐变。",
        craft: "象牙、墨、陶土三色，像未漂白的纸和印泥。",
      },
      {
        title: "边框与圆角",
        slop: "大圆角塑料卡片。",
        craft: "近乎直角，1.5px 墨线，不用投影。",
      },
    ],
    atmosphere:
      "一本摊开的工作室手册：纸有温度，字有墨色，节奏慢而清楚。",
    paletteNotes: [
      "纸色 #f4ead8，墨色 #2b241c。",
      "表面比画布略亮，形成轻微的纸叠纸。",
    ],
    typeNotes: [
      "标题用思源宋 / Noto Serif SC，正文用黑体。",
      "行高偏松，适合连续阅读。",
    ],
    layoutNotes: [
      "Hero 左对齐，像一篇文章的开篇。",
      "功能卡带墨线框，指标条像页脚版权行。",
    ],
    componentNotes: [
      "主按钮是墨色或陶土色矩形，圆角 2px。",
      "不用图标彩块，必要时用简单线标。",
    ],
    antiPatterns: [
      "禁止科技蓝紫和玻璃卡片。",
      "禁止大圆角和彩色投影。",
      "禁止用表情符号当装饰。",
    ],
  },
};

export const THEME_LIST: Theme[] = THEME_IDS.map((id) => THEMES[id]);

export function isThemeId(value: string): value is ThemeId {
  return (THEME_IDS as readonly string[]).includes(value);
}

export function getTheme(id: ThemeId): Theme {
  return THEMES[id];
}

export function resolveAccent(theme: Theme, accentId: string): AccentOption {
  return (
    theme.accents.find((accent) => accent.id === accentId) ??
    theme.accents.find((accent) => accent.id === theme.defaultAccentId) ??
    theme.accents[0]
  );
}

const RADIUS_MAP: Record<ThemeId, Record<RadiusTweak, string>> = {
  "ai-slop": { sharp: "8px", default: "24px", round: "32px" },
  "apple-minimal": { sharp: "8px", default: "18px", round: "28px" },
  "swiss-editorial": { sharp: "0px", default: "0px", round: "4px" },
  "soft-glow": { sharp: "4px", default: "14px", round: "22px" },
  "warm-paper": { sharp: "0px", default: "2px", round: "8px" },
};

const SPACE_MAP: Record<SpacingTweak, string> = {
  compact: "1rem",
  default: "",
  airy: "2.15rem",
};

export function applyTweaks(theme: Theme, tweaks: Tweaks): ThemeTokens {
  const accent = resolveAccent(theme, tweaks.accentId || theme.defaultAccentId);
  const tokens: ThemeTokens = { ...theme.tokens };
  tokens["--preview-radius"] = RADIUS_MAP[theme.id][tweaks.radius];
  if (SPACE_MAP[tweaks.spacing]) {
    tokens["--preview-space"] = SPACE_MAP[tweaks.spacing];
  }
  tokens["--preview-accent"] = accent.value;
  tokens["--preview-accent-fg"] = accent.fg;
  return tokens;
}

export function tokensAreComplete(tokens: ThemeTokens): boolean {
  return REQUIRED_TOKEN_KEYS.every((key) => {
    const value = tokens[key];
    return typeof value === "string" && value.trim().length > 0;
  });
}
