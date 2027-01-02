import type { StyleId } from "@/lib/storyboard/types";

export interface StyleDefinition {
  id: StyleId;
  name: string;
  nameEn: string;
  tagline: string;
  essence: string;
  materials: string[];
  palette: string[];
  typeNotes: string;
  motionNotes: string;
  cameraNotes: string;
  pitfalls: string[];
  recommendedFor: string[];
}

export const STYLE_CATALOG: StyleDefinition[] = [
  {
    id: "neon-tubes",
    name: "霓虹灯管",
    nameEn: "Neon Tubes",
    tagline: "湿夜反光里的弯玻璃灯管",
    essence:
      "画面是雨夜街道上的真实霓虹：饱和气体芯、玻璃壁高光、溢到墙面的光晕，以及湿沥青与水洼里的倒影。光来自灯管本身。",
    materials: [
      "多层描边模拟灯管截面：外晕、玻璃壁、气体芯",
      "湿地面镜像反射，水洼更锐、沥青更糊",
      "雨丝、电极黑帽、轻微市电闪烁与 bloom 光晕",
    ],
    palette: ["#07060c", "#1ff2d9", "#ff3d9e", "#ffb347", "#3d75ff", "#f4f1ea"],
    typeNotes: "可读文字尽量做成灯管招牌；字幕落在画面下沿，不被最亮灯芯吞掉。",
    motionNotes: "灯管先闪后稳；雨以固定速度下落；倒影随波纹轻微错位。",
    cameraNotes: "低机位看水洼倒影，慢推看招牌，摇镜扫过一条街。",
    pitfalls: ["不要只画扁平发光折线", "不要让未点亮的墙比灯管更亮", "闪烁时仍要保证字幕可读"],
    recommendedFor: ["夜雨城市", "便利店", "招牌与倒影"],
  },
  {
    id: "watercolor-wash",
    name: "水彩晕染",
    nameEn: "Watercolor Wash",
    tagline: "冷压纸上的透明颜料与边缘沉积",
    essence:
      "冷压纸纹理上叠多层半透明水色，颜料在湿边堆积，形状边缘不规则，留白即是光。",
    materials: [
      "冷压纸纤维与颗粒底纹",
      "多层椭圆/有机色块 multiply 叠色",
      "边缘加深的沉积圈与飞白",
    ],
    palette: ["#f3ead7", "#7aa0b8", "#c46b6b", "#6f8f6a", "#d9b36a", "#2c3a4a"],
    typeNotes: "字幕用深墨灰，避免纯黑；标题可像手写题签落在留白处。",
    motionNotes: "色块缓慢呼吸扩散；纸面几乎不动；镜头运动要轻。",
    cameraNotes: "静止或极慢推近，适合情绪停顿。",
    pitfalls: ["不要用均匀矢量填充", "不要让颜色完全不透明", "边缘必须有沉积而不是硬切"],
    recommendedFor: ["抒情风景", "回忆", "自然意象"],
  },
  {
    id: "lidar-survey",
    name: "LiDAR 点云测绘",
    nameEn: "LiDAR Survey",
    tagline: "激光扫描平面扫过的三维点云",
    essence:
      "透视投影的地形与建筑点云，高程用颜色编码；一道激光扫描面扫过场景，配合高程环与遥测 HUD。",
    materials: [
      "透视投影的高度场点云与线框建筑",
      "水平扫描面与扫描后点亮",
      "等高环、十字准星、距离/点数遥测",
    ],
    palette: ["#02080c", "#3dffb0", "#1ad0ff", "#f4ff7a", "#ff6b4a", "#d7fff4"],
    typeNotes: "字幕用等宽遥测字体气质，可带坐标前缀。",
    motionNotes: "扫描面匀速推进；点云轻微闪烁；高程环扩散。",
    cameraNotes: "俯拍或缓慢环绕感的摇镜，强调测绘过程。",
    pitfalls: ["不要做成普通绿色 HUD 贴图", "必须有三维投影而不是平面噪点", "扫描面要切开已扫/未扫区域"],
    recommendedFor: ["探测", "遗址", "深海或地形"],
  },
  {
    id: "film-35mm",
    name: "35mm 日系胶片",
    nameEn: "35mm Japanese Film",
    tagline: "青琥珀青春片调色与片门抖动",
    essence:
      "日系青春片的青阴影、琥珀高光，柔和光晕，片门轻微 weave，有机颗粒，宽银幕黑边与片格计数。",
    materials: [
      "青-琥珀分色调色",
      "高光 halation 柔光",
      "片门抖动、颗粒、letterbox 与 frame counter",
    ],
    palette: ["#1b2a32", "#7fb7c9", "#e7b56a", "#f3e6cf", "#c45c4a", "#0b0d10"],
    typeNotes: "字幕像胶片译文字幕，居中偏下，字距略松。",
    motionNotes: "画面持续微抖；颗粒每帧更新；光晕呼吸。",
    cameraNotes: "电车窗、慢推、静止凝视都合适。",
    pitfalls: ["不要只加一层黄色滤镜", "黑边与计数器是媒介的一部分", "颗粒要细，不能变成噪点雪花"],
    recommendedFor: ["夏夜", "电车", "青春日常"],
  },
  {
    id: "risograph",
    name: "Risograph 孔版印刷",
    nameEn: "Risograph Print",
    tagline: "两到三色网点与故意套印不准",
    essence:
      "暖色未涂布纸上，荧光粉/蓝/黄分色网点印刷，油墨轻微错位，保留孔版的颗粒与叠色。",
    materials: [
      "分色网点半调",
      "每色通道 1–3px 套印偏移",
      "未涂布纸纤维与油墨颗粒",
    ],
    palette: ["#f0e2c8", "#ff4f8b", "#2f5bff", "#f5d000", "#1a1a1a"],
    typeNotes: "标题可用粗黑体，像独立杂志封面；字幕避开网点最密处。",
    motionNotes: "套印偏移缓慢漂移；网点密度随镜头呼吸。",
    cameraNotes: "平面海报式构图，推拉幅度小。",
    pitfalls: ["不要做成平滑渐变海报", "必须看得出网点和错位", "纸色要暖，不要纯白"],
    recommendedFor: ["独立出版", "骑行", "图形叙事"],
  },
  {
    id: "swiss-kinetic",
    name: "瑞士动态字体",
    nameEn: "Swiss Kinetic Type",
    tagline: "不对称网格上的高对比动态字",
    essence:
      "国际主义平面：不对称网格、粗几何色条、黑白高对比，字体本身按节奏切入、错位、对齐。",
    materials: [
      "模数网格与基准线",
      "粗几何色块与分割条",
      "大字号无衬线动态排版",
    ],
    palette: ["#f4f1ea", "#111111", "#e10600", "#1f4bff", "#f5c400"],
    typeNotes: "标题即画面主体；字幕可缩小为网格脚注。",
    motionNotes: "字与色条按拍点切入；对齐线闪现后稳定。",
    cameraNotes: "几乎锁定机位，运动来自排版而不是镜头。",
    pitfalls: ["不要装饰性花纹", "网格必须可读", "运动要有节奏而不是乱飞"],
    recommendedFor: ["宣言", "品牌", "规则说明"],
  },
  {
    id: "woodblock",
    name: "浮世绘木刻",
    nameEn: "Woodblock Print",
    tagline: "刀刻墨线与矿物颜料套色",
    essence:
      "木版画：刀刻轮廓、分层矿物色平涂、纸面木纹。浪、山、人物都用概括的块面，而不是写实渲染。",
    materials: [
      "粗细变化的雕版墨线",
      "靛蓝、朱红、赭石等矿物平涂",
      "木纹与纸纤维叠层",
    ],
    palette: ["#efe2c4", "#1d3557", "#c44536", "#d4a054", "#2a9d8f", "#1a1a1a"],
    typeNotes: "竖排或印章式落款；字幕用深墨，避免西式投影。",
    motionNotes: "浪线循环推进；云带缓慢平移；套色层轻微错位。",
    cameraNotes: "横卷式摇镜或静止观浪。",
    pitfalls: ["不要光滑渐变", "轮廓必须像刀刻", "颜色是套色平涂不是照片调色"],
    recommendedFor: ["海浪", "远山", "旅人"],
  },
  {
    id: "blueprint",
    name: "赛博线框蓝图",
    nameEn: "Blueprint Wireframe",
    tagline: "蓝晒图纸上的精密制图动画",
    essence:
      "氰版蓝底、建筑网格、白色/青色制图线，尺寸标注与引出线动画出现，像一份正在被绘制的工程图。",
    materials: [
      "蓝晒网格与图框",
      "精密线框几何与隐藏线",
      "尺寸界线、箭头、动态 callout",
    ],
    palette: ["#06243a", "#0a3d62", "#d6f3ff", "#7ad7ff", "#f2c14e"],
    typeNotes: "标注用小号等宽字；标题可放在图签栏。",
    motionNotes: "线条按绘制顺序生长；尺寸线随后弹出。",
    cameraNotes: "俯拍或轴测感构图，慢推看节点。",
    pitfalls: ["不要做成普通科技 HUD", "必须有图纸边框与尺寸", "线条要细且准"],
    recommendedFor: ["建筑", "产品结构", "系统说明"],
  },
];

export const STYLE_BY_ID: Record<StyleId, StyleDefinition> = Object.fromEntries(
  STYLE_CATALOG.map((style) => [style.id, style]),
) as Record<StyleId, StyleDefinition>;

export function getStyle(id: StyleId): StyleDefinition {
  return STYLE_BY_ID[id];
}
