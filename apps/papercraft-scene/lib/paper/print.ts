import type { ThemePalette } from "../themes";
import { hashSeed, mulberry32 } from "./rng";

export type Point = { x: number; y: number };

function canvas(width: number, height: number): HTMLCanvasElement {
  const el = document.createElement("canvas");
  el.width = width;
  el.height = height;
  return el;
}

function ctx2d(el: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  return ctx;
}

export function paintFibre(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  alpha = 0.16,
): void {
  const rng = mulberry32(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "multiply";
  for (let i = 0; i < width * height * 0.012; i += 1) {
    const x = rng() * width;
    const y = rng() * height;
    const len = 4 + rng() * 14;
    ctx.strokeStyle = rng() > 0.5 ? "#cbb892" : "#f6efe0";
    ctx.lineWidth = 0.6 + rng() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + (rng() - 0.5) * 6,
      y + len * 0.5,
      x + (rng() - 0.5) * 4,
      y + len,
    );
    ctx.stroke();
  }
  ctx.restore();
}

function trace(ctx: CanvasRenderingContext2D, pts: Point[]): void {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}

export function paintCutEdge(
  ctx: CanvasRenderingContext2D,
  pts: Point[],
  ink: string,
): void {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  trace(ctx, pts);
  ctx.stroke();
  ctx.strokeStyle = "rgba(251,246,234,0.72)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(pts[0].x + 1.1, pts[0].y + 1.2);
  for (let i = 1; i < pts.length; i += 1) {
    const p = pts[i];
    const prev = pts[i - 1];
    const lit = p.x + p.y < prev.x + prev.y + 8;
    ctx.lineTo(p.x + (lit ? 1.1 : 0.2), p.y + (lit ? 1.2 : 0.2));
  }
  ctx.stroke();
  ctx.restore();
}

function blob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  rot = 0,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function moundOutline(
  width: number,
  height: number,
  lobes: number,
  seed: number,
): Point[] {
  const rng = mulberry32(seed);
  const pts: Point[] = [{ x: 8, y: height - 6 }];
  for (let i = 0; i <= lobes; i += 1) {
    const t = i / lobes;
    const x = 8 + t * (width - 16);
    const y =
      height * 0.42 -
      Math.sin(t * Math.PI) * height * 0.34 -
      rng() * height * 0.06;
    pts.push({ x, y });
  }
  pts.push({ x: width - 8, y: height - 6 });
  return pts;
}

export function treeOutline(
  width: number,
  height: number,
  kind: "blossom" | "maple" | "pine" | "willow",
  seed: number,
): Point[] {
  const rng = mulberry32(seed);
  const cx = width / 2;
  const pts: Point[] = [
    { x: cx - 11, y: height - 4 },
    { x: cx - 9, y: height * 0.7 },
  ];
  if (kind === "pine") {
    pts.push(
      { x: cx - width * 0.3, y: height * 0.66 },
      { x: cx - width * 0.16, y: height * 0.52 },
      { x: cx - width * 0.34, y: height * 0.5 },
      { x: cx - width * 0.14, y: height * 0.34 },
      { x: cx - width * 0.26, y: height * 0.32 },
      { x: cx, y: 12 + rng() * 6 },
      { x: cx + width * 0.26, y: height * 0.32 },
      { x: cx + width * 0.14, y: height * 0.34 },
      { x: cx + width * 0.34, y: height * 0.5 },
      { x: cx + width * 0.16, y: height * 0.52 },
      { x: cx + width * 0.3, y: height * 0.66 },
    );
  } else if (kind === "willow") {
    pts.push(
      { x: cx - width * 0.36, y: height * 0.62 },
      { x: cx - width * 0.32, y: height * 0.34 },
      { x: cx - width * 0.14, y: height * 0.16 },
      { x: cx, y: 14 },
      { x: cx + width * 0.16, y: height * 0.18 },
      { x: cx + width * 0.34, y: height * 0.36 },
      { x: cx + width * 0.36, y: height * 0.64 },
    );
  } else {
    const lobes = 11;
    for (let i = 0; i <= lobes; i += 1) {
      const t = i / lobes;
      const angle = Math.PI * (1 - t);
      const wobble = 0.9 + rng() * 0.16;
      pts.push({
        x: cx + Math.cos(angle) * width * 0.34 * wobble,
        y: height * 0.4 - Math.sin(angle) * height * 0.28 * wobble,
      });
    }
  }
  pts.push({ x: cx + 9, y: height * 0.7 }, { x: cx + 11, y: height - 4 });
  return pts;
}

export function printCardTexture(
  pts: Point[],
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D, rng: () => number) => void,
  ink: string,
  seed: number,
): HTMLCanvasElement {
  const el = canvas(width, height);
  const ctx = ctx2d(el);
  const rng = mulberry32(seed);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  trace(ctx, pts);
  ctx.clip();
  paint(ctx, rng);
  paintFibre(ctx, width, height, seed + 9, 0.18);
  ctx.restore();
  paintCutEdge(ctx, pts, ink);
  return el;
}

export function printTree(
  palette: ThemePalette,
  kind: "blossom" | "maple" | "pine" | "willow",
  seed: number,
): { canvas: HTMLCanvasElement; outline: Point[]; width: number; height: number } {
  const width = 280;
  const height = 380;
  const outline = treeOutline(width, height, kind, seed);
  const canvasEl = printCardTexture(
    outline,
    width,
    height,
    (ctx, rng) => {
      ctx.fillStyle = kind === "pine" ? palette.foliageDeep : palette.foliage;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = palette.wood;
      ctx.fillRect(width / 2 - 12, height * 0.62, 24, height * 0.38);
      blob(ctx, width / 2, height * 0.78, 13, 52, palette.wood);
      const crown = kind === "pine" ? palette.foliageDeep : palette.foliage;
      blob(ctx, width / 2, height * 0.36, width * 0.3, height * 0.24, crown);
      blob(
        ctx,
        width / 2 - 18,
        height * 0.32,
        width * 0.18,
        height * 0.16,
        palette.foliageDeep,
      );
      const motif = kind === "blossom" ? palette.blossom : palette.accent;
      const count = kind === "pine" ? 18 : 22;
      for (let i = 0; i < count; i += 1) {
        blob(
          ctx,
          width * (0.28 + rng() * 0.44),
          height * (0.16 + rng() * 0.34),
          7 + rng() * 6,
          5 + rng() * 5,
          i % 3 === 0 ? motif : palette.foliage,
          rng() * Math.PI,
        );
      }
      if (kind === "willow") {
        ctx.strokeStyle = palette.foliageDeep;
        ctx.lineWidth = 3;
        for (let i = 0; i < 9; i += 1) {
          const x = width * (0.28 + i * 0.05);
          ctx.beginPath();
          ctx.moveTo(x, height * 0.32);
          ctx.quadraticCurveTo(x + 8, height * 0.5, x - 4, height * 0.7);
          ctx.stroke();
        }
      }
    },
    palette.ink,
    seed,
  );
  return { canvas: canvasEl, outline, width, height };
}

export function printBush(
  palette: ThemePalette,
  seed: number,
): { canvas: HTMLCanvasElement; outline: Point[]; width: number; height: number } {
  const width = 220;
  const height = 150;
  const outline = moundOutline(width, height, 7, seed);
  const canvasEl = printCardTexture(
    outline,
    width,
    height,
    (ctx, rng) => {
      ctx.fillStyle = palette.foliageDeep;
      ctx.fillRect(0, 0, width, height);
      blob(ctx, width * 0.5, height * 0.55, 78, 46, palette.foliage);
      for (let i = 0; i < 14; i += 1) {
        blob(
          ctx,
          30 + rng() * 160,
          40 + rng() * 70,
          10 + rng() * 8,
          8 + rng() * 6,
          i % 4 === 0 ? palette.blossom : palette.foliageDeep,
        );
      }
    },
    palette.ink,
    seed,
  );
  return { canvas: canvasEl, outline, width, height };
}

export function printRock(
  palette: ThemePalette,
  seed: number,
): { canvas: HTMLCanvasElement; outline: Point[]; width: number; height: number } {
  const width = 150;
  const height = 110;
  const outline = moundOutline(width, height, 5, seed);
  const canvasEl = printCardTexture(
    outline,
    width,
    height,
    (ctx, rng) => {
      ctx.fillStyle = palette.hillNear;
      ctx.fillRect(0, 0, width, height);
      blob(ctx, 70, 62, 48, 30, palette.wallShade);
      blob(ctx, 88, 50, 22, 16, palette.pathEdge);
      for (let i = 0; i < 6; i += 1) {
        blob(ctx, 30 + rng() * 90, 40 + rng() * 40, 6, 4, palette.ink);
      }
    },
    palette.ink,
    seed,
  );
  return { canvas: canvasEl, outline, width, height };
}

export function printHill(
  palette: ThemePalette,
  far: boolean,
  seed: number,
): { canvas: HTMLCanvasElement; outline: Point[]; width: number; height: number } {
  const width = 520;
  const height = 180;
  const outline = moundOutline(width, height, 9, seed);
  const canvasEl = printCardTexture(
    outline,
    width,
    height,
    (ctx) => {
      ctx.fillStyle = far ? palette.hillFar : palette.hillNear;
      ctx.fillRect(0, 0, width, height);
      blob(ctx, 180, 110, 90, 28, far ? palette.groundDark : palette.foliageDeep);
      blob(ctx, 340, 118, 70, 22, palette.groundLight);
    },
    palette.ink,
    seed,
  );
  return { canvas: canvasEl, outline, width, height };
}

export function printLantern(
  palette: ThemePalette,
  seed: number,
): { canvas: HTMLCanvasElement; outline: Point[]; width: number; height: number } {
  const width = 120;
  const height = 200;
  const outline: Point[] = [
    { x: 52, y: 196 },
    { x: 50, y: 128 },
    { x: 28, y: 118 },
    { x: 24, y: 58 },
    { x: 40, y: 36 },
    { x: 60, y: 28 },
    { x: 80, y: 36 },
    { x: 96, y: 58 },
    { x: 92, y: 118 },
    { x: 70, y: 128 },
    { x: 68, y: 196 },
  ];
  const canvasEl = printCardTexture(
    outline,
    width,
    height,
    (ctx) => {
      ctx.fillStyle = palette.wood;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = palette.lantern;
      ctx.fillRect(28, 48, 64, 72);
      ctx.fillStyle = "#ffc45a";
      ctx.fillRect(40, 60, 40, 48);
      ctx.fillStyle = palette.accent;
      ctx.fillRect(34, 42, 52, 10);
      ctx.fillRect(34, 116, 52, 10);
    },
    palette.ink,
    seed,
  );
  return { canvas: canvasEl, outline, width, height };
}

export function printKoi(
  palette: ThemePalette,
  seed: number,
): { canvas: HTMLCanvasElement; outline: Point[]; width: number; height: number } {
  const width = 140;
  const height = 80;
  const outline: Point[] = [
    { x: 18, y: 40 },
    { x: 40, y: 22 },
    { x: 88, y: 20 },
    { x: 118, y: 34 },
    { x: 128, y: 28 },
    { x: 122, y: 42 },
    { x: 128, y: 54 },
    { x: 112, y: 48 },
    { x: 80, y: 60 },
    { x: 36, y: 56 },
  ];
  const canvasEl = printCardTexture(
    outline,
    width,
    height,
    (ctx) => {
      ctx.fillStyle = palette.accent;
      ctx.fillRect(0, 0, width, height);
      blob(ctx, 70, 40, 28, 12, palette.blossom);
      blob(ctx, 48, 38, 6, 6, palette.ink);
    },
    palette.ink,
    seed,
  );
  return { canvas: canvasEl, outline, width, height };
}

export function printWall(
  palette: ThemePalette,
  seed: number,
  door: boolean,
): HTMLCanvasElement {
  const width = 256;
  const height = 256;
  const el = canvas(width, height);
  const ctx = ctx2d(el);
  ctx.fillStyle = palette.wall;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = palette.wallShade;
  ctx.fillRect(0, 200, width, 56);
  ctx.fillStyle = palette.wood;
  ctx.fillRect(18, 18, 12, 220);
  ctx.fillRect(226, 18, 12, 220);
  ctx.fillStyle = palette.roofShade;
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(48 + i * 58, 48, 36, 42);
    ctx.fillStyle = "#ffc45a";
    ctx.fillRect(54 + i * 58, 54, 24, 30);
    ctx.fillStyle = palette.roofShade;
  }
  if (door) {
    ctx.fillStyle = palette.wood;
    ctx.fillRect(96, 128, 64, 110);
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(148, 184, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  paintFibre(ctx, width, height, seed, 0.14);
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, width - 6, height - 6);
  return el;
}

export function printRoof(palette: ThemePalette, seed: number): HTMLCanvasElement {
  const width = 256;
  const height = 160;
  const el = canvas(width, height);
  const ctx = ctx2d(el);
  ctx.fillStyle = palette.roof;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = palette.roofShade;
  ctx.lineWidth = 3;
  for (let y = 12; y < height; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y + 4);
    ctx.stroke();
  }
  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, 0, width, 10);
  paintFibre(ctx, width, height, seed, 0.12);
  return el;
}

export function printMoonGate(palette: ThemePalette, seed: number): HTMLCanvasElement {
  const size = 320;
  const el = canvas(size, size);
  const ctx = ctx2d(el);
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = palette.wall;
  ctx.beginPath();
  ctx.rect(28, 36, 264, 260);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(160, 176, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 36, 264, 260);
  ctx.beginPath();
  ctx.arc(160, 176, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(251,246,234,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(158, 174, 74, Math.PI * 0.9, Math.PI * 1.6);
  ctx.stroke();
  paintFibre(ctx, size, size, seed, 0.12);
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(160, 176, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return el;
}

export function printGround(
  palette: ThemePalette,
  frozen: boolean,
  seed: number,
): HTMLCanvasElement {
  const size = 1024;
  const el = canvas(size, size);
  const ctx = ctx2d(el);
  const rng = mulberry32(seed);
  ctx.fillStyle = palette.groundLight;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 18; i += 1) {
    blob(
      ctx,
      rng() * size,
      rng() * size,
      80 + rng() * 140,
      50 + rng() * 90,
      i % 2 === 0 ? palette.groundDark : palette.groundLight,
    );
  }

  ctx.save();
  ctx.strokeStyle = palette.path;
  ctx.lineWidth = 78;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(80, 860);
  ctx.bezierCurveTo(260, 700, 300, 520, 470, 470);
  ctx.bezierCurveTo(680, 410, 620, 250, 860, 180);
  ctx.stroke();
  ctx.strokeStyle = palette.pathEdge;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = frozen ? palette.waterDeep : palette.water;
  ctx.beginPath();
  ctx.ellipse(700, 640, 150, 92, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = frozen ? palette.water : palette.waterDeep;
  ctx.beginPath();
  ctx.ellipse(710, 648, 92, 52, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.pathEdge;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(700, 640, 156, 98, -0.3, 0, Math.PI * 2);
  ctx.stroke();
  if (frozen) {
    ctx.strokeStyle = "rgba(251,246,234,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(620, 620);
    ctx.lineTo(760, 670);
    ctx.moveTo(680, 590);
    ctx.lineTo(740, 700);
    ctx.stroke();
  } else {
    ctx.strokeStyle = "rgba(251,246,234,0.45)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.ellipse(640 + i * 16, 630 + (i % 3) * 8, 18, 5, 0.2, 0, Math.PI);
      ctx.stroke();
    }
  }
  ctx.restore();

  for (let i = 0; i < 40; i += 1) {
    blob(
      ctx,
      rng() * size,
      rng() * size,
      3 + rng() * 4,
      2 + rng() * 3,
      palette.foliage,
    );
  }

  paintFibre(ctx, size, size, seed + 3, 0.2);
  return el;
}

export function seedFor(themeId: string, piece: string): number {
  return hashSeed(`${themeId}:${piece}`);
}
