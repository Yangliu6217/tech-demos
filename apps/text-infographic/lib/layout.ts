import { getTheme, swatchFor } from "./themes";
import type {
  DensityId,
  InfographicItem,
  LayoutEdge,
  LayoutId,
  LayoutMarker,
  LayoutNode,
  LayoutResult,
  ParsedInfographic,
  RadiusId,
  StyleOptions,
} from "./types";
import { wrapText } from "./wrap";

const CANVAS_WIDTH = 960;

type DensityScale = {
  pad: number;
  gap: number;
  titleSize: number;
  bodySize: number;
  cardPadX: number;
  cardPadY: number;
};

const DENSITY: Record<DensityId, DensityScale> = {
  compact: {
    pad: 28,
    gap: 14,
    titleSize: 22,
    bodySize: 12,
    cardPadX: 14,
    cardPadY: 12,
  },
  regular: {
    pad: 40,
    gap: 20,
    titleSize: 26,
    bodySize: 13,
    cardPadX: 18,
    cardPadY: 16,
  },
  airy: {
    pad: 52,
    gap: 28,
    titleSize: 28,
    bodySize: 14,
    cardPadX: 22,
    cardPadY: 20,
  },
};

export function radiusValue(radius: RadiusId, height: number): number {
  if (radius === "sharp") return 0;
  if (radius === "round") return Math.min(28, height / 2);
  return 14;
}

export function densityScale(density: DensityId): DensityScale {
  return DENSITY[density];
}

function arrowPath(x1: number, y1: number, x2: number, y2: number): string {
  return `M ${round(x1)} ${round(y1)} L ${round(x2)} ${round(y2)}`;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function polar(cx: number, cy: number, r: number, angle: number) {
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  };
}

function arcPath(
  cx: number,
  cy: number,
  r: number,
  start: number,
  end: number,
): string {
  const from = polar(cx, cy, r, start);
  const to = polar(cx, cy, r, end);
  const delta = ((end - start) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  const large = delta > Math.PI ? 1 : 0;
  return `M ${round(from.x)} ${round(from.y)} A ${round(r)} ${round(r)} 0 ${large} 1 ${round(to.x)} ${round(to.y)}`;
}

function nodeCopy(
  item: InfographicItem,
  width: number,
  style: StyleOptions,
  density: DensityScale,
) {
  const inner = Math.max(
    48,
    width - density.cardPadX * 2 - (style.showNumbers ? 28 : 0),
  );
  const titleLines = wrapText(item.title, inner, 15, 2);
  const descriptionLines =
    style.showDescriptions && item.description
      ? wrapText(item.description, inner, density.bodySize, 2)
      : [];
  return { titleLines, descriptionLines };
}

function cardHeight(
  titleLines: string[],
  descriptionLines: string[],
  density: DensityScale,
): number {
  const titleBlock = Math.max(1, titleLines.length) * 20;
  const descBlock = descriptionLines.length * 16;
  return density.cardPadY * 2 + titleBlock + (descBlock ? 6 + descBlock : 0);
}

function decorateNode(
  item: InfographicItem,
  index: number,
  box: { x: number; y: number; width: number; height: number },
  style: StyleOptions,
  extras?: Partial<LayoutNode>,
): LayoutNode {
  const theme = getTheme(style.themeId);
  const swatch = swatchFor(theme, index);
  const density = densityScale(style.density);
  const copy = nodeCopy(item, extras?.width ?? box.width, style, density);
  return {
    id: item.id,
    index,
    title: item.title,
    description: item.description,
    titleLines: copy.titleLines,
    descriptionLines: copy.descriptionLines,
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    shape: "rect",
    fill: swatch.fill,
    text: swatch.text,
    muted: swatch.muted,
    accent: swatch.accent,
    rx: radiusValue(style.radius, box.height),
    ...extras,
  };
}

function emptyState(parsed: ParsedInfographic, style: StyleOptions): LayoutResult {
  const theme = getTheme(style.themeId);
  const density = densityScale(style.density);
  return {
    width: CANVAS_WIDTH,
    height: 420,
    background: theme.canvas,
    title: parsed.title,
    titleX: CANVAS_WIDTH / 2,
    titleY: density.pad + 8,
    titleFill: theme.title,
    nodes: [],
    edges: [],
    markers: [],
    extras: [
      {
        id: "empty-hint",
        kind: "text",
        x: CANVAS_WIDTH / 2,
        y: 220,
        text: "在左侧写下条目，信息图会即时出现",
        fill: theme.arrow,
      },
    ],
  };
}

function layoutProcess(
  parsed: ParsedInfographic,
  style: StyleOptions,
): LayoutResult {
  const theme = getTheme(style.themeId);
  const density = densityScale(style.density);
  const items = parsed.items;
  const cols =
    items.length <= 3 ? items.length : items.length === 4 ? 2 : items.length <= 6 ? 3 : 4;
  const rows = Math.ceil(items.length / cols);
  const arrowGap = 28;
  const innerWidth = CANVAS_WIDTH - density.pad * 2;
  const cardW = (innerWidth - arrowGap * (cols - 1)) / cols;

  const prepared = items.map((item) => {
    const copy = nodeCopy(item, cardW, style, density);
    return { item, copy, height: cardHeight(copy.titleLines, copy.descriptionLines, density) };
  });

  const rowHeights = Array.from({ length: rows }, (_, row) => {
    const slice = prepared.slice(row * cols, row * cols + cols);
    return Math.max(...slice.map((entry) => entry.height), 72);
  });

  const titleBand = density.pad + 36;
  const nodes: LayoutNode[] = [];
  const edges: LayoutEdge[] = [];

  prepared.forEach((entry, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = density.pad + col * (cardW + arrowGap);
    const y =
      titleBand +
      density.gap +
      rowHeights.slice(0, row).reduce((sum, h) => sum + h + density.gap + 28, 0);
    const height = rowHeights[row]!;
    nodes.push(
      decorateNode(
        entry.item,
        index,
        { x, y, width: cardW, height },
        style,
        { titleLines: entry.copy.titleLines, descriptionLines: entry.copy.descriptionLines },
      ),
    );
  });

  for (let i = 0; i < nodes.length - 1; i += 1) {
    const from = nodes[i]!;
    const to = nodes[i + 1]!;
    if (Math.floor(i / cols) === Math.floor((i + 1) / cols)) {
      edges.push({
        id: `edge-${i}`,
        kind: "arrow",
        color: theme.arrow,
        path: arrowPath(
          from.x + from.width + 4,
          from.y + from.height / 2,
          to.x - 6,
          to.y + to.height / 2,
        ),
      });
    } else {
      const midY = from.y + from.height + 16;
      edges.push({
        id: `edge-${i}`,
        kind: "arrow",
        color: theme.arrow,
        path: `M ${round(from.x + from.width / 2)} ${round(from.y + from.height + 4)} L ${round(from.x + from.width / 2)} ${round(midY)} L ${round(to.x + to.width / 2)} ${round(midY)} L ${round(to.x + to.width / 2)} ${round(to.y - 6)}`,
      });
    }
  }

  const lastRowHeight = rowHeights[rows - 1] ?? 72;
  const lastY =
    titleBand +
    density.gap +
    rowHeights.slice(0, -1).reduce((sum, h) => sum + h + density.gap + 28, 0);

  return {
    width: CANVAS_WIDTH,
    height: lastY + lastRowHeight + density.pad,
    background: theme.canvas,
    title: parsed.title,
    titleX: CANVAS_WIDTH / 2,
    titleY: density.pad + 8,
    titleFill: theme.title,
    nodes,
    edges,
    markers: [],
    extras: [],
  };
}

function layoutTimeline(
  parsed: ParsedInfographic,
  style: StyleOptions,
): LayoutResult {
  const theme = getTheme(style.themeId);
  const density = densityScale(style.density);
  const spineX = density.pad + 10;
  const cardX = spineX + 36;
  const cardW = CANVAS_WIDTH - cardX - density.pad;
  const titleBand = density.pad + 36;
  const nodes: LayoutNode[] = [];
  const edges: LayoutEdge[] = [];
  const markers: LayoutMarker[] = [];

  let y = titleBand + density.gap;
  parsed.items.forEach((item, index) => {
    const copy = nodeCopy(item, cardW, style, density);
    const height = Math.max(68, cardHeight(copy.titleLines, copy.descriptionLines, density));
    nodes.push(
      decorateNode(
        item,
        index,
        { x: cardX, y, width: cardW, height },
        style,
        { titleLines: copy.titleLines, descriptionLines: copy.descriptionLines },
      ),
    );
    markers.push({
      id: `marker-${index}`,
      cx: spineX,
      cy: y + 22,
      r: 7,
      fill: swatchFor(theme, index).fill,
    });
    y += height + density.gap;
  });

  for (let i = 0; i < markers.length - 1; i += 1) {
    const from = markers[i]!;
    const to = markers[i + 1]!;
    edges.push({
      id: `edge-${i}`,
      kind: "line",
      color: theme.spine,
      path: arrowPath(from.cx, from.cy + from.r + 2, to.cx, to.cy - to.r - 2),
    });
  }

  return {
    width: CANVAS_WIDTH,
    height: y - density.gap + density.pad,
    background: theme.canvas,
    title: parsed.title,
    titleX: CANVAS_WIDTH / 2,
    titleY: density.pad + 8,
    titleFill: theme.title,
    nodes,
    edges,
    markers,
    extras: [],
  };
}

function layoutCycle(
  parsed: ParsedInfographic,
  style: StyleOptions,
): LayoutResult {
  const theme = getTheme(style.themeId);
  const density = densityScale(style.density);
  const items = parsed.items;
  const n = items.length;
  const cardW = n <= 3 ? 230 : n === 4 ? 220 : 188;
  const titleBand = density.pad + 36;
  const height = 640;
  const cx = CANVAS_WIDTH / 2;
  const cy = titleBand + 286;
  const ring = n <= 3 ? 168 : n === 4 ? 214 : 200;

  const nodes: LayoutNode[] = items.map((item, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / n;
    const copy = nodeCopy(item, cardW, style, density);
    const cardH = Math.max(70, cardHeight(copy.titleLines, copy.descriptionLines, density));
    const center = polar(cx, cy, ring, angle);
    return decorateNode(
      item,
      index,
      {
        x: center.x - cardW / 2,
        y: center.y - cardH / 2,
        width: cardW,
        height: cardH,
      },
      style,
      {
        titleLines: copy.titleLines,
        descriptionLines: copy.descriptionLines,
        shape: style.radius === "round" ? "pill" : "rect",
      },
    );
  });

  const edges: LayoutEdge[] = [];
  if (n > 1) {
    const arcR = ring - 78;
    for (let i = 0; i < n; i += 1) {
      const start = -Math.PI / 2 + (i * 2 * Math.PI) / n + 0.38;
      const end = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / n - 0.38;
      edges.push({
        id: `edge-${i}`,
        kind: "arc",
        color: theme.arrow,
        path: arcPath(cx, cy, Math.max(56, arcR), start, end),
      });
    }
  }

  return {
    width: CANVAS_WIDTH,
    height,
    background: theme.canvas,
    title: parsed.title,
    titleX: CANVAS_WIDTH / 2,
    titleY: density.pad + 8,
    titleFill: theme.title,
    nodes,
    edges,
    markers: [],
    extras: [
      {
        id: "cycle-hub",
        kind: "circle",
        x: cx,
        y: cy,
        r: 28,
        fill: theme.spine,
      },
    ],
  };
}

function layoutCompare(
  parsed: ParsedInfographic,
  style: StyleOptions,
): LayoutResult {
  const theme = getTheme(style.themeId);
  const density = densityScale(style.density);
  const items = parsed.items;
  const mid = Math.ceil(items.length / 2);
  const leftItems = items.slice(0, mid);
  const rightItems = items.slice(mid);
  const gutter = 72;
  const cardW = (CANVAS_WIDTH - density.pad * 2 - gutter) / 2;
  const titleBand = density.pad + 36;
  const nodes: LayoutNode[] = [];

  const placeColumn = (column: InfographicItem[], x: number, startIndex: number) => {
    let y = titleBand + density.gap + 28;
    column.forEach((item, offset) => {
      const index = startIndex + offset;
      const copy = nodeCopy(item, cardW, style, density);
      const height = Math.max(68, cardHeight(copy.titleLines, copy.descriptionLines, density));
      nodes.push(
        decorateNode(
          item,
          index,
          { x, y, width: cardW, height },
          style,
          { titleLines: copy.titleLines, descriptionLines: copy.descriptionLines },
        ),
      );
      y += height + density.gap;
    });
    return y;
  };

  const leftBottom = placeColumn(leftItems, density.pad, 0);
  const rightBottom = placeColumn(rightItems, density.pad + cardW + gutter, mid);
  const height = Math.max(leftBottom, rightBottom, titleBand + 180) - density.gap + density.pad;

  return {
    width: CANVAS_WIDTH,
    height,
    background: theme.canvas,
    title: parsed.title,
    titleX: CANVAS_WIDTH / 2,
    titleY: density.pad + 8,
    titleFill: theme.title,
    nodes,
    edges: [],
    markers: [],
    extras: [
      {
        id: "compare-left-label",
        kind: "text",
        x: density.pad + cardW / 2,
        y: titleBand + density.gap + 8,
        text: "一侧",
        fill: theme.arrow,
      },
      {
        id: "compare-right-label",
        kind: "text",
        x: density.pad + cardW + gutter + cardW / 2,
        y: titleBand + density.gap + 8,
        text: "另一侧",
        fill: theme.arrow,
      },
      {
        id: "vs-badge",
        kind: "circle",
        x: CANVAS_WIDTH / 2,
        y: titleBand + density.gap + 52,
        r: 22,
        fill: theme.title,
      },
      {
        id: "vs-label",
        kind: "text",
        x: CANVAS_WIDTH / 2,
        y: titleBand + density.gap + 57,
        text: "对照",
        fill: theme.canvas,
      },
    ],
  };
}

function layoutPyramid(
  parsed: ParsedInfographic,
  style: StyleOptions,
): LayoutResult {
  const theme = getTheme(style.themeId);
  const density = densityScale(style.density);
  const items = parsed.items;
  const titleBand = density.pad + 36;
  const bandH = style.density === "compact" ? 62 : style.density === "airy" ? 86 : 74;
  const gap = style.density === "compact" ? 8 : 12;
  const maxW = CANVAS_WIDTH - density.pad * 2;
  const minW = Math.max(220, maxW * 0.38);
  const nodes: LayoutNode[] = [];

  items.forEach((item, index) => {
    const t = items.length === 1 ? 1 : index / (items.length - 1);
    const bottomWidth = minW + (maxW - minW) * t;
    const topWidth =
      index === 0
        ? Math.max(160, bottomWidth * 0.72)
        : minW + (maxW - minW) * ((index - 1) / Math.max(1, items.length - 1));
    const width = bottomWidth;
    const x = (CANVAS_WIDTH - width) / 2;
    const y = titleBand + density.gap + index * (bandH + gap);
    const copy = nodeCopy(item, Math.min(topWidth, bottomWidth) - 12, style, density);
    nodes.push(
      decorateNode(
        item,
        index,
        { x, y, width, height: bandH },
        style,
        {
          shape: "trapezoid",
          topWidth,
          bottomWidth,
          titleLines: copy.titleLines.slice(0, 1),
          descriptionLines: style.showDescriptions
            ? copy.descriptionLines.slice(0, 1)
            : [],
          rx: 0,
        },
      ),
    );
  });

  const last = nodes[nodes.length - 1];
  const height = (last ? last.y + last.height : titleBand + 160) + density.pad;

  return {
    width: CANVAS_WIDTH,
    height,
    background: theme.canvas,
    title: parsed.title,
    titleX: CANVAS_WIDTH / 2,
    titleY: density.pad + 8,
    titleFill: theme.title,
    nodes,
    edges: [],
    markers: [],
    extras: [],
  };
}

export function buildLayout(
  parsed: ParsedInfographic,
  layoutId: LayoutId,
  style: StyleOptions,
): LayoutResult {
  if (parsed.items.length === 0) {
    return emptyState(parsed, style);
  }

  switch (layoutId) {
    case "process":
      return layoutProcess(parsed, style);
    case "timeline":
      return layoutTimeline(parsed, style);
    case "cycle":
      return layoutCycle(parsed, style);
    case "compare":
      return layoutCompare(parsed, style);
    case "pyramid":
      return layoutPyramid(parsed, style);
  }
}

export function nodeCenter(node: LayoutNode): { x: number; y: number } {
  return { x: node.x + node.width / 2, y: node.y + node.height / 2 };
}

export function cycleNodeDistance(
  layout: LayoutResult,
  node: LayoutNode,
): number {
  const cx = layout.width / 2;
  const hub = layout.extras.find((extra) => extra.id === "cycle-hub");
  const cy = hub?.y ?? layout.height / 2;
  const center = nodeCenter(node);
  return Math.hypot(center.x - cx, center.y - cy);
}
