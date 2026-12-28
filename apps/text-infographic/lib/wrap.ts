const CJK_RANGE =
  /[\u1100-\u11FF\u2E80-\u9FFF\uA960-\uA97F\uAC00-\uD7AF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]/;

export function charWidth(char: string, fontSize: number): number {
  if (CJK_RANGE.test(char)) return fontSize;
  if (char === " ") return fontSize * 0.33;
  return fontSize * 0.56;
}

export function measureText(text: string, fontSize: number): number {
  let width = 0;
  for (const char of text) {
    width += charWidth(char, fontSize);
  }
  return width;
}

export function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  maxLines = 3,
): string[] {
  const source = text.trim();
  if (!source) return [];

  const lines: string[] = [];
  let current = "";
  let currentWidth = 0;

  const pushLine = () => {
    if (current) {
      lines.push(current);
      current = "";
      currentWidth = 0;
    }
  };

  for (const char of source) {
    const nextWidth = currentWidth + charWidth(char, fontSize);
    if (current && nextWidth > maxWidth) {
      const breakAt = lastBreakIndex(current);
      if (breakAt > 0 && breakAt < current.length - 1) {
        const head = current.slice(0, breakAt + 1);
        const tail = current.slice(breakAt + 1);
        lines.push(head);
        current = tail;
        currentWidth = measureText(tail, fontSize);
      } else {
        pushLine();
      }
      if (lines.length >= maxLines) break;
    }
    current += char;
    currentWidth += charWidth(char, fontSize);
  }

  if (lines.length < maxLines) {
    pushLine();
  } else if (current) {
    const last = lines[maxLines - 1] ?? "";
    lines[maxLines - 1] = ellipsize(last, maxWidth, fontSize);
  }

  if (lines.length > maxLines) {
    return lines.slice(0, maxLines);
  }

  const consumed = lines.join("");
  if (consumed.length < source.length && lines.length > 0) {
    lines[lines.length - 1] = ellipsize(
      lines[lines.length - 1] ?? "",
      maxWidth,
      fontSize,
    );
  }

  return lines;
}

function lastBreakIndex(text: string): number {
  const marks = ["、", "，", "。", "；", "：", ",", " ", "／", "/"];
  let index = -1;
  for (const mark of marks) {
    index = Math.max(index, text.lastIndexOf(mark));
  }
  return index;
}

function ellipsize(text: string, maxWidth: number, fontSize: number): string {
  const ellipsis = "…";
  const ellipsisWidth = charWidth(ellipsis, fontSize);
  let next = text;
  while (next.length > 0 && measureText(next, fontSize) + ellipsisWidth > maxWidth) {
    next = next.slice(0, -1);
  }
  return `${next}${ellipsis}`;
}
