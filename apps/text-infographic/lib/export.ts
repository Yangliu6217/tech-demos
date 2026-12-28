import { exportFilename } from "./filename";

const SVG_NS = "http://www.w3.org/2000/svg";

export function serializeSvg(svg: SVGSVGElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", SVG_NS);
  clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  if (!clone.getAttribute("width") || !clone.getAttribute("height")) {
    const viewBox = clone.viewBox.baseVal;
    clone.setAttribute("width", String(viewBox.width || svg.clientWidth || 960));
    clone.setAttribute("height", String(viewBox.height || svg.clientHeight || 540));
  }
  const xml = new XMLSerializer().serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${xml}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadSvg(svg: SVGSVGElement, title: string) {
  const xml = serializeSvg(svg);
  const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  downloadBlob(blob, exportFilename(title, "svg"));
}

export async function svgToPngBlob(
  svg: SVGSVGElement,
  scale = 2,
): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const xml = serializeSvg(svg);
  const svgBlob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const image = await loadImage(url);
    const viewBox = svg.viewBox.baseVal;
    const width = Math.max(1, Math.round((viewBox.width || svg.clientWidth) * scale));
    const height = Math.max(1, Math.round((viewBox.height || svg.clientHeight) * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("无法创建画布");
    }
    context.fillStyle = svg.getAttribute("data-bg") || "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const blob = await canvasToBlob(canvas);
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadPng(svg: SVGSVGElement, title: string) {
  const blob = await svgToPngBlob(svg, 2);
  downloadBlob(blob, exportFilename(title, "png"));
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("PNG 导出失败"));
    image.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("PNG 导出失败"));
        return;
      }
      resolve(blob);
    }, "image/png");
  });
}
