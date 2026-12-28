export function exportFilename(title: string, extension: "svg" | "png"): string {
  const cleaned = title
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 40);
  const base = cleaned || "infographic";
  return `${base}.${extension}`;
}
