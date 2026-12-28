import * as THREE from "three";
import {
  activeReaction,
  type SceneState,
} from "../scene-state";
import {
  getTheme,
  lanternsLit,
  lightingFor,
  type LightingRig,
  type SceneTheme,
} from "../themes";
import {
  printBush,
  printGround,
  printHill,
  printKoi,
  printLantern,
  printMoonGate,
  printRock,
  printRoof,
  printTree,
  printWall,
  seedFor,
} from "./print";
import { clamp, lerp } from "./rng";

export type PapercraftEngine = {
  setState: (state: SceneState) => void;
  pick: (clientX: number, clientY: number) => string | null;
  exportPng: () => string;
  resize: () => void;
  dispose: () => void;
};

type Foldable = {
  id: string;
  hinge: THREE.Group;
  delay: number;
  progress: number;
  velocity: number;
  sway: number;
  kind: "card" | "volume";
  extras?: THREE.Object3D[];
};

type EngineInternal = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  root: THREE.Group;
  foldables: Foldable[];
  pickables: THREE.Object3D[];
  key: THREE.DirectionalLight;
  fill: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  lamps: THREE.PointLight[];
  lanternMats: Array<{ id: string; mat: THREE.MeshLambertMaterial }>;
  particles: THREE.Points;
  particleVel: Float32Array;
  themeId: string;
  lighting: string;
  foldOpen: boolean;
  state: SceneState;
  clock: THREE.Timer;
  frame: number;
  disposed: boolean;
};

function hex(color: string): THREE.Color {
  return new THREE.Color(color);
}

function canvasTexture(source: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function makeCutout(
  print: { canvas: HTMLCanvasElement; width: number; height: number },
  scale: number,
  kraft: string,
): THREE.Group {
  const group = new THREE.Group();
  const w = print.width * scale;
  const h = print.height * scale;
  const geometry = new THREE.PlaneGeometry(w, h);
  const map = canvasTexture(print.canvas);
  const front = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({
      map,
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
    }),
  );
  front.position.y = h / 2;
  front.castShadow = true;
  front.receiveShadow = true;
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshLambertMaterial({
      map,
      color: hex(kraft),
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
    }),
  );
  back.position.set(0, h / 2, -0.045);
  back.castShadow = true;
  group.add(back, front);
  return group;
}

function makeBoxCard(
  mapCanvas: HTMLCanvasElement,
  w: number,
  h: number,
  kraft: string,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.05),
    [
      new THREE.MeshLambertMaterial({ color: hex(kraft) }),
      new THREE.MeshLambertMaterial({ color: hex(kraft) }),
      new THREE.MeshLambertMaterial({ color: hex(kraft) }),
      new THREE.MeshLambertMaterial({ color: hex(kraft) }),
      new THREE.MeshLambertMaterial({ map: canvasTexture(mapCanvas) }),
      new THREE.MeshLambertMaterial({ color: hex(kraft) }),
    ],
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function contactShadow(color: string, radius: number): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 20),
    new THREE.MeshBasicMaterial({
      color: hex(color),
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.02;
  return mesh;
}

function tagPickable(object: THREE.Object3D, id: string, bucket: THREE.Object3D[]) {
  object.traverse((child) => {
    child.userData.pieceId = id;
    if ((child as THREE.Mesh).isMesh) bucket.push(child);
  });
}

function applyLighting(
  internal: EngineInternal,
  rig: LightingRig,
  theme: SceneTheme,
  nightish: boolean,
) {
  internal.key.color = hex(rig.key);
  internal.key.intensity = rig.keyIntensity;
  internal.fill.color = hex(rig.fill);
  internal.fill.intensity = rig.fillIntensity;
  internal.hemi.color = hex(rig.sky);
  internal.hemi.groundColor = hex(rig.groundBounce);
  internal.hemi.intensity = rig.hemiIntensity;
  internal.renderer.toneMappingExposure = rig.exposure;
  internal.scene.fog = new THREE.Fog(hex(rig.fog), 28, 62);
  internal.scene.background = hex(theme.palette.groundLight);
  const lampOn = lanternsLit(theme.id, nightish ? "night" : "day") || nightish;
  for (const lamp of internal.lamps) {
    lamp.intensity = lampOn ? rig.lampIntensity : 0;
    lamp.color = hex(rig.lamp);
  }
  for (const item of internal.lanternMats) {
    item.mat.emissive = hex("#ffc45a");
    item.mat.emissiveIntensity = lampOn ? rig.glow : 0.18;
  }
}

function buildWorld(internal: EngineInternal, state: SceneState) {
  const theme = getTheme(state.themeId);
  const palette = theme.palette;
  while (internal.root.children.length) {
    const child = internal.root.children[0];
    internal.root.remove(child);
  }
  internal.foldables = [];
  internal.pickables = [];
  internal.lamps = [];
  internal.lanternMats = [];

  const groundMap = canvasTexture(
    printGround(palette, theme.dressing.pondFrozen, seedFor(theme.id, "ground")),
  );
  groundMap.wrapS = groundMap.wrapT = THREE.ClampToEdgeWrapping;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(78, 78),
    new THREE.MeshLambertMaterial({ map: groundMap }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  internal.root.add(ground);

  const addFoldable = (
    id: string,
    object: THREE.Object3D,
    x: number,
    z: number,
    yaw: number,
    delay: number,
    shadowR: number,
    kind: Foldable["kind"] = "card",
  ) => {
    const hinge = new THREE.Group();
    hinge.position.set(x, 0, z);
    hinge.rotation.y = yaw;
    hinge.add(object);
    internal.root.add(hinge);
    const shadow = contactShadow(
      lightingFor(theme.id, state.lighting).shadow,
      shadowR,
    );
    shadow.position.set(x, 0.02, z);
    internal.root.add(shadow);
    tagPickable(hinge, id, internal.pickables);
    internal.foldables.push({
      id,
      hinge,
      delay,
      progress: state.foldOpen ? 1 : 0,
      velocity: 0,
      sway: 0.4 + (Math.abs(x) % 1),
      kind,
    });
  };

  const hillFar = printHill(palette, true, seedFor(theme.id, "hill-far"));
  addFoldable(
    "hill-far",
    makeCutout(hillFar, 0.028, palette.kraft),
    0.2,
    -11.5,
    0.04,
    0.02,
    2.4,
  );
  const hillNear = printHill(palette, false, seedFor(theme.id, "hill-near"));
  addFoldable(
    "hill-near",
    makeCutout(hillNear, 0.024, palette.kraft),
    -1.4,
    -8.6,
    -0.08,
    0.08,
    2.1,
  );

  const treeKind = theme.dressing.treeKind;
  const trees: Array<[string, number, number, number, typeof treeKind | "willow"]> = [
    ["tree-blossom-1", -6.2, -2.4, 0.3, treeKind],
    ["tree-blossom-2", 6.4, -3.1, -0.25, treeKind],
    ["tree-pine-1", -4.8, -6.2, 0.5, "pine"],
    ["tree-pine-2", 5.1, -6.8, -0.4, "pine"],
    ["tree-willow", -7.4, 2.8, 0.2, "willow"],
  ];
  trees.forEach(([id, x, z, yaw, kind], index) => {
    const print = printTree(palette, kind, seedFor(theme.id, id));
    const cross = new THREE.Group();
    const a = makeCutout(print, 0.02, palette.kraft);
    const b = makeCutout(print, 0.02, palette.kraft);
    b.rotation.y = Math.PI / 2;
    cross.add(a, b);
    addFoldable(id, cross, x, z, yaw + 0.4, 0.12 + index * 0.05, 0.7);
  });

  (["bush-1", "bush-2", "bush-3"] as const).forEach((id, index) => {
    const print = printBush(palette, seedFor(theme.id, id));
    const layered = new THREE.Group();
    const back = makeCutout(print, 0.018, palette.kraft);
    const front = makeCutout(print, 0.016, palette.kraft);
    back.position.z = -0.18;
    back.scale.setScalar(1.08);
    front.position.z = 0.12;
    layered.add(back, front);
    const spots = [
      [-3.2, 1.6],
      [3.6, 2.2],
      [1.4, -4.4],
    ] as const;
    addFoldable(id, layered, spots[index][0], spots[index][1], 0.1 * index, 0.2 + index * 0.04, 0.55);
  });

  for (let i = 0; i < 4; i += 1) {
    const print = printRock(palette, seedFor(theme.id, `rock-${i}`));
    addFoldable(
      `rock-${i}`,
      makeCutout(print, 0.016, palette.kraft),
      -2.5 + i * 2.1,
      4.6 - (i % 2) * 1.3,
      0.2 * i,
      0.28,
      0.4,
    );
  }

  const gate = new THREE.Group();
  const gateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshLambertMaterial({
      map: canvasTexture(printMoonGate(palette, seedFor(theme.id, "gate"))),
      transparent: true,
      alphaTest: 0.3,
      side: THREE.DoubleSide,
    }),
  );
  gateMesh.position.y = 1.3;
  gateMesh.castShadow = true;
  const gateBack = gateMesh.clone();
  gateBack.position.z = -0.05;
  const opening = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 28),
    new THREE.MeshLambertMaterial({ color: hex(palette.roofShade) }),
  );
  opening.position.set(0, 1.42, -0.08);
  gate.add(gateBack, gateMesh, opening);
  addFoldable("moon-gate", gate, -0.2, -1.2, 0.08, 0.16, 0.9);

  const pavilion = new THREE.Group();
  const wall = printWall(palette, seedFor(theme.id, "pav-wall"), true);
  const side = printWall(palette, seedFor(theme.id, "pav-side"), false);
  const roof = printRoof(palette, seedFor(theme.id, "pav-roof"));
  const front = makeBoxCard(wall, 2.4, 1.7, palette.kraft);
  front.position.set(0, 0.85, 0.7);
  const back = makeBoxCard(wall, 2.4, 1.7, palette.kraft);
  back.position.set(0, 0.85, -0.7);
  const left = makeBoxCard(side, 1.4, 1.7, palette.kraft);
  left.rotation.y = Math.PI / 2;
  left.position.set(-1.2, 0.85, 0);
  const right = makeBoxCard(side, 1.4, 1.7, palette.kraft);
  right.rotation.y = Math.PI / 2;
  right.position.set(1.2, 0.85, 0);
  const roofA = makeBoxCard(roof, 2.8, 1.15, palette.kraft);
  roofA.position.set(0, 1.95, 0.42);
  roofA.rotation.x = -0.55;
  const roofB = makeBoxCard(roof, 2.8, 1.15, palette.kraft);
  roofB.position.set(0, 1.95, -0.42);
  roofB.rotation.x = 0.55;
  pavilion.add(front, back, left, right, roofA, roofB);
  addFoldable("pavilion", pavilion, 0.6, -3.6, 0.12, 0.1, 1.3, "volume");

  const cottage = new THREE.Group();
  const cWall = printWall(palette, seedFor(theme.id, "cot-wall"), true);
  const cFront = makeBoxCard(cWall, 1.8, 1.35, palette.kraft);
  cFront.position.set(0, 0.68, 0.55);
  const cBack = makeBoxCard(cWall, 1.8, 1.35, palette.kraft);
  cBack.position.set(0, 0.68, -0.55);
  const cRoof = makeBoxCard(printRoof(palette, 21), 2.1, 0.95, palette.kraft);
  cRoof.position.set(0, 1.52, 0.28);
  cRoof.rotation.x = -0.5;
  const cRoofB = makeBoxCard(printRoof(palette, 22), 2.1, 0.95, palette.kraft);
  cRoofB.position.set(0, 1.52, -0.28);
  cRoofB.rotation.x = 0.5;
  cottage.add(cFront, cBack, cRoof, cRoofB);
  addFoldable("cottage", cottage, 4.4, 0.4, -0.2, 0.18, 1.0, "volume");

  const bridge = new THREE.Group();
  const plank = printRoof(palette, seedFor(theme.id, "bridge"));
  const deck = makeBoxCard(plank, 2.6, 0.9, palette.kraft);
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = 0.28;
  const railL = makeBoxCard(printWall(palette, 3, false), 2.6, 0.38, palette.kraft);
  railL.position.set(0, 0.48, 0.42);
  const railR = railL.clone();
  railR.position.z = -0.42;
  bridge.add(deck, railL, railR);
  addFoldable("bridge", bridge, 3.3, 3.5, 0.5, 0.22, 1.1, "volume");

  (["lantern-1", "lantern-2", "lantern-3"] as const).forEach((id, index) => {
    const print = printLantern(palette, seedFor(theme.id, id));
    const lamp = makeCutout(print, 0.012, palette.kraft);
    const spots = [
      [-1.8, 0.6],
      [2.2, -1.6],
      [5.4, 2.6],
    ] as const;
    addFoldable(id, lamp, spots[index][0], spots[index][1], 0.15, 0.24 + index * 0.03, 0.28);
    const point = new THREE.PointLight(0xffb070, 0, 6, 1.4);
    point.position.set(spots[index][0], 1.3, spots[index][1]);
    internal.root.add(point);
    internal.lamps.push(point);
    lamp.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh && mesh.material instanceof THREE.MeshLambertMaterial && mesh.material.map) {
        internal.lanternMats.push({ id, mat: mesh.material });
      }
    });
  });

  const koiPrint = printKoi(palette, seedFor(theme.id, "koi"));
  const koi = makeCutout(koiPrint, 0.012, palette.kraft);
  koi.rotation.x = -Math.PI / 2.4;
  koi.position.y = 0.04;
  addFoldable("koi", koi, 4.6, 3.9, 0.8, 0.3, 0.25);

  const fgBush = printBush(palette, seedFor(theme.id, "fg"));
  const fg = makeCutout(fgBush, 0.03, palette.kraft);
  addFoldable("fg-bush", fg, -1.2, 8.4, 0.05, 0.34, 1.2);
  const fgRock = printRock(palette, seedFor(theme.id, "fg-rock"));
  addFoldable(
    "fg-rock",
    makeCutout(fgRock, 0.028, palette.kraft),
    3.8,
    8.8,
    -0.2,
    0.36,
    0.8,
  );

  applyLighting(
    internal,
    lightingFor(theme.id, state.lighting),
    theme,
    state.lighting === "night",
  );
  internal.themeId = theme.id;
  internal.lighting = state.lighting;
}

function stepFolds(internal: EngineInternal, dt: number, time: number) {
  const target = internal.foldOpen ? 1 : 0;
  for (const item of internal.foldables) {
    const localTarget =
      internal.foldOpen && time < item.delay ? 0 : target;
    const stiffness = 16;
    const damping = 7.2;
    item.velocity +=
      ((localTarget - item.progress) * stiffness - item.velocity * damping) * dt;
    item.progress = clamp(item.progress + item.velocity * dt, -0.05, 1.18);
    const stand = lerp(-Math.PI / 2, 0, item.progress);
    item.hinge.rotation.x = stand;
    const reaction = activeReaction(internal.state, item.id);
    const swayAmp = item.id.startsWith("tree") || item.id.startsWith("bush") ? 0.035 : 0.012;
    let extra = Math.sin(time * item.sway * 2.1) * swayAmp * item.progress;
    if (reaction) {
      const life = reaction.remaining / 1.15;
      if (reaction.kind === "sway" || reaction.kind === "flutter") {
        extra += Math.sin(time * 14) * 0.12 * life;
      } else if (reaction.kind === "hop") {
        item.hinge.position.y = Math.abs(Math.sin(time * 10)) * 0.28 * life;
      } else if (reaction.kind === "glow") {
        extra += Math.sin(time * 12) * 0.1 * life;
        item.hinge.position.y = Math.abs(Math.sin(time * 9)) * 0.16 * life;
      }
    } else {
      item.hinge.position.y = 0;
    }
    item.hinge.rotation.z = extra;
  }

  const theme = getTheme(internal.state.themeId);
  const rig = lightingFor(theme.id, internal.state.lighting);
  const lampOn =
    lanternsLit(theme.id, internal.state.lighting) ||
    internal.state.lighting === "night";
  const baseGlow = lampOn ? rig.glow : 0.18;
  for (const item of internal.lanternMats) {
    const reaction = activeReaction(internal.state, item.id);
    if (reaction?.kind === "glow") {
      const life = reaction.remaining / 1.15;
      item.mat.emissiveIntensity = 0.4 + 1.8 * life;
    } else {
      item.mat.emissiveIntensity = baseGlow;
    }
  }
}

function stepParticles(internal: EngineInternal, dt: number) {
  const positions = internal.particles.geometry.getAttribute(
    "position",
  ) as THREE.BufferAttribute;
  for (let i = 0; i < positions.count; i += 1) {
    let y = positions.getY(i) - internal.particleVel[i] * dt;
    let x = positions.getX(i) + Math.sin(y + i) * 0.15 * dt;
    if (y < 0) {
      y = 7 + (i % 5);
      x = ((i * 17) % 20) - 10;
    }
    positions.setXYZ(i, x, y, positions.getZ(i));
  }
  positions.needsUpdate = true;
}

function placeCamera(internal: EngineInternal) {
  const { yaw, pitch, panX, panZ, zoom } = internal.state.camera;
  const target = new THREE.Vector3(panX, 1.15, panZ);
  internal.camera.position.set(
    target.x + Math.sin(yaw) * Math.cos(pitch) * zoom,
    target.y + Math.sin(pitch) * zoom,
    target.z + Math.cos(yaw) * Math.cos(pitch) * zoom,
  );
  internal.camera.lookAt(target);
}

export function createPapercraftEngine(
  canvas: HTMLCanvasElement,
  initial: SceneState,
): PapercraftEngine {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 120);
  const root = new THREE.Group();
  scene.add(root);

  const key = new THREE.DirectionalLight(0xffdcb2, 2.3);
  key.position.set(-10, 14, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 40;
  key.shadow.camera.left = -16;
  key.shadow.camera.right = 16;
  key.shadow.camera.top = 16;
  key.shadow.camera.bottom = -16;
  key.shadow.bias = -0.0008;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xf2dcc2, 0.7);
  fill.position.set(6, 8, 12);
  scene.add(fill);

  const hemi = new THREE.HemisphereLight(0xfff0da, 0xb39a78, 0.5);
  scene.add(hemi);

  const particleCount = 70;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  const particleVel = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i += 1) {
    pPos[i * 3] = ((i * 17) % 20) - 10;
    pPos[i * 3 + 1] = (i % 7) + 1;
    pPos[i * 3 + 2] = ((i * 11) % 18) - 9;
    particleVel[i] = 0.35 + (i % 5) * 0.08;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: 0xd9898a,
      size: 0.12,
      transparent: true,
      opacity: 0.85,
    }),
  );
  scene.add(particles);

  const internal: EngineInternal = {
    renderer,
    scene,
    camera,
    root,
    foldables: [],
    pickables: [],
    key,
    fill,
    hemi,
    lamps: [],
    lanternMats: [],
    particles,
    particleVel,
    themeId: "",
    lighting: "",
    foldOpen: initial.foldOpen,
    state: initial,
    clock: new THREE.Timer(),
    frame: 0,
    disposed: false,
  };

  const resize = () => {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
  };

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const tick = () => {
    if (internal.disposed) return;
    internal.frame = requestAnimationFrame(tick);
    internal.clock.update();
    const dt = Math.min(internal.clock.getDelta(), 0.05);
    const time = internal.clock.getElapsed();
    stepFolds(internal, dt, time);
    stepParticles(internal, dt);
    placeCamera(internal);
    renderer.render(scene, camera);
  };

  resize();
  buildWorld(internal, initial);
  tick();

  return {
    setState(state) {
      internal.state = state;
      internal.foldOpen = state.foldOpen;
      if (state.themeId !== internal.themeId) {
        buildWorld(internal, state);
      } else if (state.lighting !== internal.lighting) {
        const theme = getTheme(state.themeId);
        applyLighting(
          internal,
          lightingFor(theme.id, state.lighting),
          theme,
          state.lighting === "night",
        );
        internal.lighting = state.lighting;
        const color =
          theme.dressing.falling === "snow"
            ? 0xe8eef4
            : theme.dressing.falling === "leaf"
              ? 0xc46a32
              : 0xd9898a;
        (particles.material as THREE.PointsMaterial).color = hex(
          `#${color.toString(16).padStart(6, "0")}`,
        );
      }
      const theme = getTheme(state.themeId);
      const color =
        theme.dressing.falling === "snow"
          ? "#d8dee6"
          : theme.dressing.falling === "leaf"
            ? "#c46a32"
            : "#d9898a";
      (particles.material as THREE.PointsMaterial).color = hex(color);
    },
    pick(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(internal.pickables, false);
      const id = hits[0]?.object.userData.pieceId;
      return typeof id === "string" ? id : null;
    },
    exportPng() {
      renderer.render(scene, camera);
      return canvas.toDataURL("image/png");
    },
    resize,
    dispose() {
      internal.disposed = true;
      cancelAnimationFrame(internal.frame);
      renderer.dispose();
    },
  };
}
