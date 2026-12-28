import type { PaletteId } from "@/lib/palettes";

function pad(value: number, width = 2): string {
  return String(value).padStart(width, "0");
}

export function formatExportTimestamp(date: Date): string {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    "-",
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join("");
}

export function buildExportFilename(
  paletteId: PaletteId,
  date: Date = new Date(),
): string {
  const safeId = paletteId.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "fluid";
  return `webgl-fluid-${safeId}-${formatExportTimestamp(date)}.png`;
}

export function downloadCanvasPng(
  canvas: HTMLCanvasElement,
  filename: string,
): void {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}
