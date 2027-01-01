export function splitGenerateUnits(words: string): string[] {
  const trimmed = words.trim();
  if (!trimmed) return [];
  if (trimmed.includes(" ")) {
    return trimmed.split(/\s+/).filter(Boolean);
  }
  return Array.from(trimmed);
}
