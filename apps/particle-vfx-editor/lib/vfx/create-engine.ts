import {
  AmbientLight,
  Color,
  FogExp2,
  GridHelper,
  PerspectiveCamera,
  Plane,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { BatchedRenderer } from "three.quarks";
import type { EffectParams, PresetId } from "../effect-config";
import {
  applyLiveParams,
  buildClickBurst,
  buildPresetSystem,
  type LiveHandles,
} from "./build-system";
import { createGlowTexture } from "./glow-texture";

export type VfxEngine = {
  setPreset: (presetId: PresetId, params: EffectParams) => void;
  setParams: (params: EffectParams) => void;
  play: () => void;
  pause: () => void;
  restart: () => void;
  getParticleCount: () => number;
  dispose: () => void;
};

type EngineOptions = {
  canvas: HTMLCanvasElement;
  presetId: PresetId;
  params: EffectParams;
  onBurst?: () => void;
};

export function createVfxEngine(options: EngineOptions): VfxEngine {
  const { canvas } = options;
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(new Color("#05060c"), 1);

  const scene = new Scene();
  scene.fog = new FogExp2(0x05060c, 0.045);
  scene.add(new AmbientLight(0x9bb7ff, 0.35));

  const camera = new PerspectiveCamera(50, 1, 0.1, 80);
  camera.position.set(4.6, 2.8, 5.4);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.2;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.set(0, 0.7, 0);

  const grid = new GridHelper(18, 36, 0x2a3a66, 0x12182b);
  grid.position.y = 0;
  scene.add(grid);

  const batchRenderer = new BatchedRenderer();
  scene.add(batchRenderer);

  const glow = createGlowTexture();
  let presetId = options.presetId;
  let params = options.params;
  let handles: LiveHandles | null = null;
  let playing = true;

  const mountSystem = (nextPreset: PresetId, nextParams: EffectParams) => {
    if (handles) {
      handles.system.stop();
      handles.system.dispose();
      handles = null;
    }
    handles = buildPresetSystem(nextPreset, nextParams, glow);
    scene.add(handles.system.emitter);
    batchRenderer.addSystem(handles.system);
    if (!playing) handles.system.pause();
  };

  mountSystem(presetId, params);

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const hit = new Vector3();
  let pointerDown: { x: number; y: number } | null = null;

  const spawnBurst = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    if (!raycaster.ray.intersectPlane(ground, hit)) return;
    const burst = buildClickBurst(params, glow, hit);
    scene.add(burst.emitter);
    batchRenderer.addSystem(burst);
    options.onBurst?.();
  };

  const onPointerDown = (event: PointerEvent) => {
    pointerDown = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: PointerEvent) => {
    if (!pointerDown) return;
    const dx = event.clientX - pointerDown.x;
    const dy = event.clientY - pointerDown.y;
    pointerDown = null;
    if (dx * dx + dy * dy > 25) return;
    spawnBurst(event.clientX, event.clientY);
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);

  const resize = () => {
    const width = canvas.clientWidth || canvas.parentElement?.clientWidth || 1;
    const height = canvas.clientHeight || canvas.parentElement?.clientHeight || 1;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas.parentElement ?? canvas);

  let lastTime = performance.now();
  let frame = 0;
  let elapsed = 0;

  const tick = () => {
    frame = requestAnimationFrame(tick);
    const now = performance.now();
    const delta = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (playing) {
      elapsed += delta;
      if (handles && presetId === "trails") {
        const t = elapsed * 0.85;
        handles.system.emitter.position.set(
          Math.cos(t) * 1.8,
          0.95 + Math.sin(t * 1.7) * 0.35,
          Math.sin(t) * 1.8,
        );
      }
    }

    controls.update();
    batchRenderer.update(delta);
    renderer.render(scene, camera);
  };
  tick();

  return {
    setPreset(nextPreset, nextParams) {
      presetId = nextPreset;
      params = nextParams;
      elapsed = 0;
      mountSystem(presetId, params);
    },
    setParams(nextParams) {
      params = nextParams;
      if (handles) applyLiveParams(handles, params);
    },
    play() {
      playing = true;
      handles?.system.play();
    },
    pause() {
      playing = false;
      handles?.system.pause();
    },
    restart() {
      playing = true;
      elapsed = 0;
      handles?.system.restart();
    },
    getParticleCount() {
      return handles?.system.particleNum ?? 0;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      handles?.system.dispose();
      glow.dispose();
      controls.dispose();
      renderer.dispose();
    },
  };
}
