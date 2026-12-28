import {
  dyeFadeFromDissipation,
  velocityFadeFromDissipation,
  type FluidConfig,
} from "@/lib/fluid-config";
import { downloadCanvasPng } from "@/lib/export-filename";
import { pickPaletteColor, type Palette, type Rgb } from "@/lib/palettes";
import type { FluidEngine } from "@/lib/fluid/types";

const GRID = 96;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: Rgb;
};

function idx(x: number, y: number, n: number): number {
  return x + y * n;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function createCanvas2DFluid(
  canvas: HTMLCanvasElement,
  initialConfig: FluidConfig,
  initialPalette: Palette,
): FluidEngine {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    throw new Error("Canvas 2D is unavailable");
  }
  const ctx = context;

  const n = GRID;
  const size = (n + 2) * (n + 2);
  const u = new Float32Array(size);
  const v = new Float32Array(size);
  const uPrev = new Float32Array(size);
  const vPrev = new Float32Array(size);
  const dyeR = new Float32Array(size);
  const dyeG = new Float32Array(size);
  const dyeB = new Float32Array(size);
  const dyeRPrev = new Float32Array(size);
  const dyeGPrev = new Float32Array(size);
  const dyeBPrev = new Float32Array(size);

  const dyeCanvas = document.createElement("canvas");
  dyeCanvas.width = n;
  dyeCanvas.height = n;
  const dyeContext = dyeCanvas.getContext("2d", { alpha: true });
  if (!dyeContext) {
    throw new Error("Offscreen Canvas 2D is unavailable");
  }
  const dyeCtx = dyeContext;
  const image = dyeCtx.createImageData(n, n);

  let config = initialConfig;
  let palette = initialPalette;
  let paused = false;
  let raf = 0;
  let colorCursor = 0;
  let destroyed = false;
  const particles: Particle[] = [];

  function setBnd(b: number, x: Float32Array) {
    for (let i = 1; i <= n; i++) {
      x[idx(0, i, n + 2)] = b === 1 ? -x[idx(1, i, n + 2)] : x[idx(1, i, n + 2)];
      x[idx(n + 1, i, n + 2)] =
        b === 1 ? -x[idx(n, i, n + 2)] : x[idx(n, i, n + 2)];
      x[idx(i, 0, n + 2)] = b === 2 ? -x[idx(i, 1, n + 2)] : x[idx(i, 1, n + 2)];
      x[idx(i, n + 1, n + 2)] =
        b === 2 ? -x[idx(i, n, n + 2)] : x[idx(i, n, n + 2)];
    }
    x[idx(0, 0, n + 2)] = 0.5 * (x[idx(1, 0, n + 2)] + x[idx(0, 1, n + 2)]);
    x[idx(0, n + 1, n + 2)] =
      0.5 * (x[idx(1, n + 1, n + 2)] + x[idx(0, n, n + 2)]);
    x[idx(n + 1, 0, n + 2)] =
      0.5 * (x[idx(n, 0, n + 2)] + x[idx(n + 1, 1, n + 2)]);
    x[idx(n + 1, n + 1, n + 2)] =
      0.5 * (x[idx(n, n + 1, n + 2)] + x[idx(n + 1, n, n + 2)]);
  }

  function linSolve(
    b: number,
    x: Float32Array,
    x0: Float32Array,
    a: number,
    c: number,
  ) {
    const invC = 1 / c;
    for (let k = 0; k < 8; k++) {
      for (let j = 1; j <= n; j++) {
        for (let i = 1; i <= n; i++) {
          x[idx(i, j, n + 2)] =
            (x0[idx(i, j, n + 2)] +
              a *
                (x[idx(i - 1, j, n + 2)] +
                  x[idx(i + 1, j, n + 2)] +
                  x[idx(i, j - 1, n + 2)] +
                  x[idx(i, j + 1, n + 2)])) *
            invC;
        }
      }
      setBnd(b, x);
    }
  }

  function diffuse(b: number, x: Float32Array, x0: Float32Array, diff: number, dt: number) {
    const a = dt * diff * n * n;
    linSolve(b, x, x0, a, 1 + 4 * a);
  }

  function advect(
    b: number,
    d: Float32Array,
    d0: Float32Array,
    uField: Float32Array,
    vField: Float32Array,
    dt: number,
  ) {
    const dt0 = dt * n;
    for (let j = 1; j <= n; j++) {
      for (let i = 1; i <= n; i++) {
        let x = i - dt0 * uField[idx(i, j, n + 2)];
        let y = j - dt0 * vField[idx(i, j, n + 2)];
        x = clamp(x, 0.5, n + 0.5);
        y = clamp(y, 0.5, n + 0.5);
        const i0 = Math.floor(x);
        const i1 = i0 + 1;
        const j0 = Math.floor(y);
        const j1 = j0 + 1;
        const s1 = x - i0;
        const s0 = 1 - s1;
        const t1 = y - j0;
        const t0 = 1 - t1;
        d[idx(i, j, n + 2)] =
          s0 * (t0 * d0[idx(i0, j0, n + 2)] + t1 * d0[idx(i0, j1, n + 2)]) +
          s1 * (t0 * d0[idx(i1, j0, n + 2)] + t1 * d0[idx(i1, j1, n + 2)]);
      }
    }
    setBnd(b, d);
  }

  function project(
    uField: Float32Array,
    vField: Float32Array,
    p: Float32Array,
    div: Float32Array,
  ) {
    for (let j = 1; j <= n; j++) {
      for (let i = 1; i <= n; i++) {
        div[idx(i, j, n + 2)] =
          (-0.5 *
            (uField[idx(i + 1, j, n + 2)] -
              uField[idx(i - 1, j, n + 2)] +
              vField[idx(i, j + 1, n + 2)] -
              vField[idx(i, j - 1, n + 2)])) /
          n;
        p[idx(i, j, n + 2)] = 0;
      }
    }
    setBnd(0, div);
    setBnd(0, p);
    linSolve(0, p, div, 1, 4);
    for (let j = 1; j <= n; j++) {
      for (let i = 1; i <= n; i++) {
        uField[idx(i, j, n + 2)] -=
          0.5 * n * (p[idx(i + 1, j, n + 2)] - p[idx(i - 1, j, n + 2)]);
        vField[idx(i, j, n + 2)] -=
          0.5 * n * (p[idx(i, j + 1, n + 2)] - p[idx(i, j - 1, n + 2)]);
      }
    }
    setBnd(1, uField);
    setBnd(2, vField);
  }

  function applyVorticity(dt: number) {
    const curl = config.curl * 0.035;
    if (curl <= 0) return;
    for (let j = 2; j < n; j++) {
      for (let i = 2; i < n; i++) {
        const dw_dy =
          (Math.abs(
            v[idx(i + 1, j, n + 2)] - v[idx(i - 1, j, n + 2)] - (u[idx(i, j + 1, n + 2)] - u[idx(i, j - 1, n + 2)]),
          ) -
            Math.abs(
              v[idx(i + 1, j - 1, n + 2)] -
                v[idx(i - 1, j - 1, n + 2)] -
                (u[idx(i, j, n + 2)] - u[idx(i, j - 2, n + 2)]),
            )) *
          0.5;
        const dw_dx =
          (Math.abs(
            v[idx(i, j + 1, n + 2)] - v[idx(i, j - 1, n + 2)] - (u[idx(i + 1, j, n + 2)] - u[idx(i - 1, j, n + 2)]),
          ) -
            Math.abs(
              v[idx(i - 1, j + 1, n + 2)] -
                v[idx(i - 1, j - 1, n + 2)] -
                (u[idx(i, j, n + 2)] - u[idx(i - 2, j, n + 2)]),
            )) *
          0.5;
        const len = Math.hypot(dw_dx, dw_dy) + 1e-5;
        const vort =
          v[idx(i + 1, j, n + 2)] -
          v[idx(i - 1, j, n + 2)] -
          (u[idx(i, j + 1, n + 2)] - u[idx(i, j - 1, n + 2)]);
        u[idx(i, j, n + 2)] += dt * curl * (dw_dy / len) * vort;
        v[idx(i, j, n + 2)] -= dt * curl * (dw_dx / len) * vort;
      }
    }
  }

  function fadeFields() {
    const dyeFade = dyeFadeFromDissipation(config.dissipation);
    const velFade = velocityFadeFromDissipation(config.dissipation);
    for (let i = 0; i < size; i++) {
      u[i] *= velFade;
      v[i] *= velFade;
      dyeR[i] *= dyeFade;
      dyeG[i] *= dyeFade;
      dyeB[i] *= dyeFade;
    }
  }

  function splat(nx: number, ny: number, ndx: number, ndy: number, color: Rgb) {
    const radius = Math.max(3.5, config.splatRadius * n * 0.28);
    const cx = nx * n;
    const cy = (1 - ny) * n;
    const force = 18;
    for (let j = 1; j <= n; j++) {
      for (let i = 1; i <= n; i++) {
        const dx = i - cx;
        const dy = j - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > radius * 2.4) continue;
        const falloff = Math.exp(-(dist * dist) / (radius * radius));
        const id = idx(i, j, n + 2);
        u[id] += ndx * force * falloff;
        v[id] -= ndy * force * falloff;
        const inkBoost = palette.blend === "ink" ? 3.4 : 2.1;
        dyeR[id] += color[0] * falloff * inkBoost;
        dyeG[id] += color[1] * falloff * inkBoost;
        dyeB[id] += color[2] * falloff * inkBoost;
      }
    }

    const count = 18 + Math.round(config.splatRadius * 40);
    for (let p = 0; p < count; p++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.4 + Math.random() * 1.8;
      particles.push({
        x: nx * canvas.width + Math.cos(angle) * 8,
        y: (1 - ny) * canvas.height + Math.sin(angle) * 8,
        vx: ndx * canvas.width * 0.35 + Math.cos(angle) * speed,
        vy: -ndy * canvas.height * 0.35 + Math.sin(angle) * speed,
        life: 0.7 + Math.random() * 0.5,
        size: 8 + config.splatRadius * 42 + Math.random() * 10,
        color,
      });
    }
    if (particles.length > 900) {
      particles.splice(0, particles.length - 900);
    }
  }

  function pointerToNorm(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / Math.max(rect.width, 1),
      y: 1 - (clientY - rect.top) / Math.max(rect.height, 1),
    };
  }

  let lastPointer: { x: number; y: number } | null = null;
  let drawing = false;

  function onPointerDown(event: PointerEvent) {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    const p = pointerToNorm(event.clientX, event.clientY);
    lastPointer = p;
    const color = pickPaletteColor(palette, colorCursor++);
    splat(p.x, p.y, 0.02, 0.01, color);
  }

  function onPointerMove(event: PointerEvent) {
    if (!drawing || !lastPointer) return;
    const p = pointerToNorm(event.clientX, event.clientY);
    const dx = p.x - lastPointer.x;
    const dy = p.y - lastPointer.y;
    lastPointer = p;
    const color = pickPaletteColor(palette, colorCursor);
    splat(p.x, p.y, dx, dy, color);
  }

  function onPointerUp(event: PointerEvent) {
    drawing = false;
    lastPointer = null;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function renderDye() {
    const data = image.data;
    const ink = palette.blend === "ink";
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const id = idx(i + 1, n - j, n + 2);
        const px = (i + j * n) * 4;
        const r = clamp(dyeR[id], 0, 1.8);
        const g = clamp(dyeG[id], 0, 1.8);
        const b = clamp(dyeB[id], 0, 1.8);
        if (ink) {
          const density = clamp((r + g + b) / 1.15, 0, 1);
          data[px] = Math.round(palette.background[0] * 255 * (1 - density * 0.96));
          data[px + 1] = Math.round(
            palette.background[1] * 255 * (1 - density * 0.96),
          );
          data[px + 2] = Math.round(
            palette.background[2] * 255 * (1 - density * 0.94),
          );
          data[px + 3] = 255;
        } else {
          data[px] = Math.round(clamp(r, 0, 1) * 255);
          data[px + 1] = Math.round(clamp(g, 0, 1) * 255);
          data[px + 2] = Math.round(clamp(b, 0, 1) * 255);
          data[px + 3] = Math.round(clamp((r + g + b) * 0.55, 0, 1) * 255);
        }
      }
    }
    dyeCtx.putImageData(image, 0, 0);
  }

  function drawParticles() {
    ctx.save();
    ctx.globalCompositeOperation = palette.blend === "ink" ? "multiply" : "lighter";
    for (const particle of particles) {
      const [r, g, b] = particle.color;
      const alpha = Math.max(0, particle.life) * (0.18 + config.bloom * 0.28);
      const gradient = ctx.createRadialGradient(
        particle.x,
        particle.y,
        0,
        particle.x,
        particle.y,
        particle.size,
      );
      gradient.addColorStop(
        0,
        `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha})`,
      );
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function stepParticles(dt: number) {
    const w = canvas.width;
    const h = canvas.height;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]!;
      const gx = clamp(Math.floor((p.x / w) * n) + 1, 1, n);
      const gy = clamp(Math.floor((p.y / h) * n) + 1, 1, n);
      p.vx += u[idx(gx, gy, n + 2)] * 18;
      p.vy -= v[idx(gx, gy, n + 2)] * 18;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.life -= dt * (0.35 + (1 - config.dissipation) * 4);
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function stepSim(dt: number) {
    const visc = 0.00008 + (1 - config.dissipation) * 0.0004;
    uPrev.set(u);
    vPrev.set(v);
    diffuse(1, u, uPrev, visc, dt);
    diffuse(2, v, vPrev, visc, dt);
    project(u, v, uPrev, vPrev);
    uPrev.set(u);
    vPrev.set(v);
    advect(1, u, uPrev, uPrev, vPrev, dt);
    advect(2, v, vPrev, uPrev, vPrev, dt);
    project(u, v, uPrev, vPrev);
    applyVorticity(dt);

    dyeRPrev.set(dyeR);
    dyeGPrev.set(dyeG);
    dyeBPrev.set(dyeB);
    advect(0, dyeR, dyeRPrev, u, v, dt);
    advect(0, dyeG, dyeGPrev, u, v, dt);
    advect(0, dyeB, dyeBPrev, u, v, dt);
    fadeFields();
  }

  function drawFrame() {
    resize();
    renderDye();
    const [br, bg, bb] = palette.background;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = `rgb(${Math.round(br * 255)}, ${Math.round(bg * 255)}, ${Math.round(bb * 255)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if (palette.blend === "glow") {
      ctx.globalCompositeOperation = "lighter";
      ctx.filter = `blur(${8 + config.bloom * 18}px)`;
      ctx.globalAlpha = 0.55 + config.bloom * 0.25;
      ctx.drawImage(dyeCanvas, 0, 0, canvas.width, canvas.height);
      ctx.filter = "none";
      ctx.globalAlpha = 0.95;
      ctx.drawImage(dyeCanvas, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.globalAlpha = 1;
      ctx.filter = `blur(${2 + config.bloom * 4}px)`;
      ctx.drawImage(dyeCanvas, 0, 0, canvas.width, canvas.height);
      ctx.filter = "none";
    }
    ctx.restore();
    drawParticles();
  }

  let lastTime = performance.now();
  function loop(now: number) {
    if (destroyed) return;
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    if (!paused) {
      stepSim(dt);
      stepParticles(dt);
    }
    drawFrame();
    raf = requestAnimationFrame(loop);
  }

  function burst() {
    const spots = [
      [0.22, 0.62],
      [0.38, 0.48],
      [0.55, 0.58],
      [0.7, 0.4],
      [0.46, 0.28],
      [0.62, 0.7],
      [0.3, 0.34],
    ] as const;
    spots.forEach(([x, y], i) => {
      const color = pickPaletteColor(palette, i);
      splat(x, y, (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.12, color);
    });
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("resize", resize);

  resize();
  burst();
  raf = requestAnimationFrame(loop);

  return {
    backend: "canvas2d",
    canvas,
    setConfig(next) {
      config = next;
    },
    setPalette(next) {
      palette = next;
    },
    setPaused(next) {
      paused = next;
    },
    randomSplat() {
      for (let i = 0; i < 4; i++) {
        const x = 0.16 + Math.random() * 0.68;
        const y = 0.16 + Math.random() * 0.68;
        const color = pickPaletteColor(palette, colorCursor++);
        splat(
          x,
          y,
          (Math.random() - 0.5) * 0.22,
          (Math.random() - 0.5) * 0.22,
          color,
        );
      }
    },
    clear() {
      u.fill(0);
      v.fill(0);
      dyeR.fill(0);
      dyeG.fill(0);
      dyeB.fill(0);
      particles.length = 0;
    },
    exportPng(filename) {
      drawFrame();
      downloadCanvasPng(canvas, filename);
    },
    resize,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("resize", resize);
    },
  };
}
