import {
  AdditiveBlending,
  DoubleSide,
  MeshBasicMaterial,
  type Texture,
} from "three";
import {
  ApplyForce,
  Bezier,
  ColorOverLife,
  ConeEmitter,
  ConstantColor,
  ConstantValue,
  Gradient,
  IntervalValue,
  ParticleSystem,
  PiecewiseBezier,
  PointEmitter,
  RenderMode,
  SizeOverLife,
  SphereEmitter,
  TurbulenceField,
  Vector3,
  Vector4,
  WidthOverLength,
} from "three.quarks";
import { hueToRgb, type EffectParams, type PresetId } from "../effect-config";

export type LiveHandles = {
  system: ParticleSystem;
  emission: ConstantValue;
  life: IntervalValue;
  size: IntervalValue;
  speed: IntervalValue;
  color: ConstantColor;
  gravity: ConstantValue;
};

function colorFromHue(hue: number): ConstantColor {
  const { r, g, b } = hueToRgb(hue);
  return new ConstantColor(new Vector4(r, g, b, 1));
}

function fadeGradient(): Gradient {
  return new Gradient(
    [
      [new Vector3(1, 1, 1), 0],
      [new Vector3(1, 1, 1), 0.65],
      [new Vector3(0.35, 0.35, 0.4), 1],
    ],
    [
      [1, 0],
      [0.85, 0.55],
      [0, 1],
    ],
  );
}

function makeMaterial(map: Texture): MeshBasicMaterial {
  return new MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
}

function intervalAround(center: number, spread: number): IntervalValue {
  const safe = Math.max(center, 0.0001);
  return new IntervalValue(safe * (1 - spread), safe * (1 + spread));
}

export function applyLiveParams(handles: LiveHandles, params: EffectParams): void {
  handles.emission.value = params.emissionRate;
  handles.life.a = Math.max(0.05, params.lifetime * 0.78);
  handles.life.b = params.lifetime * 1.22;
  handles.size.a = Math.max(0.01, params.particleSize * 0.82);
  handles.size.b = params.particleSize * 1.18;
  handles.speed.a = Math.max(0, params.speed * 0.75);
  handles.speed.b = params.speed * 1.25;
  handles.gravity.value = params.gravity;
  const { r, g, b } = hueToRgb(params.hue);
  handles.color.color.set(r, g, b, 1);
}

export function buildPresetSystem(
  presetId: PresetId,
  params: EffectParams,
  map: Texture,
): LiveHandles {
  const emission = new ConstantValue(params.emissionRate);
  const life = intervalAround(params.lifetime, 0.22);
  const size = intervalAround(params.particleSize, 0.18);
  const speed = intervalAround(params.speed, 0.25);
  const color = colorFromHue(params.hue);
  const gravity = new ConstantValue(params.gravity);
  const material = makeMaterial(map);
  const force = new ApplyForce(new Vector3(0, -1, 0), gravity);

  let system: ParticleSystem;

  if (presetId === "sparks") {
    system = new ParticleSystem({
      duration: 4,
      looping: true,
      worldSpace: true,
      shape: new ConeEmitter({
        radius: 0.12,
        angle: Math.PI / 7,
        thickness: 0.6,
      }),
      emissionOverTime: emission,
      startLife: life,
      startSpeed: speed,
      startSize: size,
      startColor: color,
      material,
      renderMode: RenderMode.StretchedBillBoard,
      rendererEmitterSettings: {
        speedFactor: 0.18,
        lengthFactor: 1.6,
      },
      behaviors: [
        force,
        new SizeOverLife(new PiecewiseBezier([[new Bezier(1, 0.85, 0.35, 0), 0]])),
        new ColorOverLife(fadeGradient()),
      ],
    });
    system.emitter.rotation.x = -Math.PI / 2;
  } else if (presetId === "trails") {
    system = new ParticleSystem({
      duration: 6,
      looping: true,
      worldSpace: true,
      shape: new PointEmitter(),
      emissionOverTime: emission,
      startLife: life,
      startSpeed: speed,
      startSize: size,
      startColor: color,
      material,
      renderMode: RenderMode.Trail,
      rendererEmitterSettings: {
        startLength: new ConstantValue(18),
        followLocalOrigin: false,
      },
      behaviors: [
        force,
        new WidthOverLength(
          new PiecewiseBezier([[new Bezier(1, 0.8, 0.25, 0), 0]]),
        ),
        new ColorOverLife(fadeGradient()),
      ],
    });
    system.emitter.position.set(1.6, 0.9, 0);
  } else if (presetId === "fireflies") {
    system = new ParticleSystem({
      duration: 8,
      looping: true,
      prewarm: true,
      worldSpace: true,
      shape: new SphereEmitter({ radius: 2.4, thickness: 1 }),
      emissionOverTime: emission,
      startLife: life,
      startSpeed: speed,
      startSize: size,
      startColor: color,
      material,
      renderMode: RenderMode.BillBoard,
      behaviors: [
        force,
        new TurbulenceField(
          new Vector3(1.4, 1.4, 1.4),
          2,
          new Vector3(0.35, 0.45, 0.35),
          new Vector3(0.12, 0.18, 0.12),
        ),
        new SizeOverLife(new PiecewiseBezier([[new Bezier(0.4, 1, 1, 0.15), 0]])),
        new ColorOverLife(fadeGradient()),
      ],
    });
    system.emitter.position.set(0, 1.1, 0);
  } else {
    system = new ParticleSystem({
      duration: 2.4,
      looping: true,
      worldSpace: true,
      shape: new SphereEmitter({ radius: 0.18, thickness: 1 }),
      emissionOverTime: emission,
      emissionBursts: [
        {
          time: 0,
          count: new ConstantValue(48),
          cycle: 1,
          interval: 0.1,
          probability: 1,
        },
      ],
      startLife: life,
      startSpeed: speed,
      startSize: size,
      startColor: color,
      material,
      renderMode: RenderMode.BillBoard,
      behaviors: [
        force,
        new SizeOverLife(new PiecewiseBezier([[new Bezier(0.6, 1.1, 0.7, 0), 0]])),
        new ColorOverLife(fadeGradient()),
      ],
    });
    system.emitter.position.set(0, 0.7, 0);
  }

  return { system, emission, life, size, speed, color, gravity };
}

export function buildClickBurst(
  params: EffectParams,
  map: Texture,
  position: { x: number; y: number; z: number },
): ParticleSystem {
  const { r, g, b } = hueToRgb(params.hue);
  const system = new ParticleSystem({
    duration: 0.35,
    looping: false,
    autoDestroy: true,
    worldSpace: true,
    shape: new SphereEmitter({ radius: 0.08, thickness: 1 }),
    emissionOverTime: new ConstantValue(0),
    emissionBursts: [
      {
        time: 0,
        count: new ConstantValue(56),
        cycle: 1,
        interval: 0.05,
        probability: 1,
      },
    ],
    startLife: intervalAround(Math.max(0.45, params.lifetime * 0.7), 0.2),
    startSpeed: intervalAround(Math.max(2.4, params.speed * 1.15), 0.3),
    startSize: intervalAround(params.particleSize * 1.15, 0.2),
    startColor: new ConstantColor(new Vector4(r, g, b, 1)),
    material: makeMaterial(map),
    renderMode: RenderMode.BillBoard,
    behaviors: [
      new ApplyForce(new Vector3(0, -1, 0), new ConstantValue(params.gravity)),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(1, 0.9, 0.3, 0), 0]])),
      new ColorOverLife(fadeGradient()),
    ],
  });
  system.emitter.position.set(position.x, position.y, position.z);
  return system;
}
