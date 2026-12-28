import { MAX_ITEMS, type InfographicItem, type ParsedInfographic } from "./types";

const BULLET_PREFIX =
  /^(?:[-*•●▪◦]\s+|\d{1,2}(?:[\.、．]|\s*[）)])\s*|[（(]\d{1,2}[）)]\s*)/;

const SEPARATOR = /\s*(?:\||｜|：|—|–)\s*|\s+-\s+|:\s+/;

export function stripBullet(line: string): string {
  return line.replace(BULLET_PREFIX, "").trim();
}

export function splitTitleAndDescription(line: string): {
  title: string;
  description: string;
} {
  const match = SEPARATOR.exec(line);
  if (!match || match.index === 0) {
    return { title: line.trim(), description: "" };
  }

  const title = line.slice(0, match.index).trim();
  const description = line.slice(match.index + match[0].length).trim();
  if (!title) {
    return { title: line.trim(), description: "" };
  }
  return { title, description };
}

export function parseItemLine(line: string, index: number): InfographicItem | null {
  const stripped = stripBullet(line.trim());
  if (!stripped) return null;
  const { title, description } = splitTitleAndDescription(stripped);
  if (!title) return null;
  return {
    id: `item-${index + 1}`,
    title,
    description,
  };
}

export function parseInfographic(input: {
  title: string;
  body: string;
}): ParsedInfographic {
  const rawLines = input.body.split(/\r?\n/);
  const items: InfographicItem[] = [];

  for (const line of rawLines) {
    const item = parseItemLine(line, items.length);
    if (item) items.push(item);
  }

  const truncated = items.length > MAX_ITEMS;
  const title = input.title.trim() || "未命名信息图";

  return {
    title,
    items: items.slice(0, MAX_ITEMS),
    truncated,
  };
}

export function isLayoutId(value: string): value is import("./types").LayoutId {
  return (
    value === "process" ||
    value === "timeline" ||
    value === "cycle" ||
    value === "compare" ||
    value === "pyramid"
  );
}
