export function evaluateCondition(expression: string, text: string): boolean {
  const trimmed = expression.trim();
  if (!trimmed) return false;

  if (trimmed.startsWith("contains:")) {
    const needle = trimmed.slice("contains:".length).trim();
    return needle.length > 0 && text.includes(needle);
  }

  if (trimmed.startsWith("equals:")) {
    return text.trim() === trimmed.slice("equals:".length).trim();
  }

  if (trimmed.startsWith("length>")) {
    const limit = Number(trimmed.slice("length>".length).trim());
    return Number.isFinite(limit) && text.length > limit;
  }

  return text.includes(trimmed);
}
