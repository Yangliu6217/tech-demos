export function hash2(x: number, y: number, seed = 1): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

const textureCache = new Map<string, HTMLCanvasElement>();

export function getNoiseTexture(
  width: number,
  height: number,
  seed: number,
  alpha = 28,
): HTMLCanvasElement {
  const key = `${width}x${height}:${seed}:${alpha}`;
  const cached = textureCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const image = ctx.createImageData(width, height);
  for (let i = 0; i < image.data.length; i += 4) {
    const n = hash2(i % width, Math.floor(i / 4 / width), seed);
    const v = Math.floor(n * 255);
    image.data[i] = v;
    image.data[i + 1] = v;
    image.data[i + 2] = v;
    image.data[i + 3] = alpha;
  }
  ctx.putImageData(image, 0, 0);
  textureCache.set(key, canvas);
  return canvas;
}

export function drawGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount: number,
  time: number,
): void {
  if (amount <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = 0.08 + amount * 0.28;
  ctx.globalCompositeOperation = "overlay";
  const ox = Math.floor(hash2(time * 12, 3, 9) * 32);
  const oy = Math.floor(hash2(time * 9, 7, 4) * 32);
  ctx.drawImage(getNoiseTexture(Math.min(width, 640), Math.min(height, 360), 11, 90), ox, oy, width, height);
  ctx.restore();
}

export const CJK_FONT =
  '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
export const MONO_FONT = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
