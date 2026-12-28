import {
  dyeFadeFromDissipation,
  velocityFadeFromDissipation,
  type FluidConfig,
} from "@/lib/fluid-config";
import { downloadCanvasPng } from "@/lib/export-filename";
import { pickPaletteColor, type Palette, type Rgb } from "@/lib/palettes";
import type { FluidEngine } from "@/lib/fluid/types";

type GL = WebGL2RenderingContext;

type FBO = {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
};

type DoubleFBO = {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
};

type Program = {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
};

const SIM_RES = 128;
const DYE_RES = 512;
const PRESSURE_ITERATIONS = 18;

const VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
uniform vec2 uTexelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(uTexelSize.x, 0.0);
  vR = vUv + vec2(uTexelSize.x, 0.0);
  vT = vUv + vec2(0.0, uTexelSize.y);
  vB = vUv - vec2(0.0, uTexelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAG_CLEAR = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform float uValue;
out vec4 fragColor;
void main () {
  fragColor = uValue * texture(uTexture, vUv);
}`;

const FRAG_SPLAT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec3 uColor;
uniform vec2 uPoint;
uniform float uRadius;
out vec4 fragColor;
void main () {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`;

const FRAG_ADVECT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;
out vec4 fragColor;
void main () {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexelSize;
  fragColor = uDissipation * texture(uSource, coord);
  fragColor.a = 1.0;
}`;

const FRAG_DIVERGENCE = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main () {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}`;

const FRAG_CURL = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main () {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`;

const FRAG_VORTICITY = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uCurlStrength;
uniform float uDt;
out vec4 fragColor;
void main () {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy;
  fragColor = vec4(vel + force * uDt, 0.0, 1.0);
}`;

const FRAG_PRESSURE = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
out vec4 fragColor;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`;

const FRAG_GRAD_SUB = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

const FRAG_DISPLAY = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform sampler2D uBloom;
uniform vec3 uBackground;
uniform float uBloomIntensity;
uniform float uInk;
out vec4 fragColor;
void main () {
  vec3 dye = texture(uTexture, vUv).rgb;
  vec3 bloom = texture(uBloom, vUv).rgb;
  vec3 color;
  if (uInk > 0.5) {
    float density = clamp(length(dye) * 0.95, 0.0, 1.0);
    vec3 ink = vec3(0.07, 0.065, 0.055);
    color = mix(uBackground, ink, pow(density, 0.72));
  } else {
    vec3 hdr = dye + bloom * uBloomIntensity * 0.45;
    float peak = max(hdr.r, max(hdr.g, hdr.b));
    vec3 mapped = hdr / (1.0 + peak * 0.85);
    color = uBackground + mapped;
  }
  fragColor = vec4(color, 1.0);
}`;

const FRAG_BLOOM_PRE = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform float uThreshold;
out vec4 fragColor;
void main () {
  vec3 c = texture(uTexture, vUv).rgb;
  float br = max(c.r, max(c.g, c.b));
  float contrib = max(0.0, br - uThreshold);
  contrib /= max(br, 0.0001);
  fragColor = vec4(c * contrib, 1.0);
}`;

const FRAG_BLUR = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform vec2 uDirection;
out vec4 fragColor;
void main () {
  vec4 sum = vec4(0.0);
  sum += texture(uTexture, vUv - 4.0 * uDirection) * 0.051;
  sum += texture(uTexture, vUv - 3.0 * uDirection) * 0.0918;
  sum += texture(uTexture, vUv - 2.0 * uDirection) * 0.12245;
  sum += texture(uTexture, vUv - 1.0 * uDirection) * 0.1531;
  sum += texture(uTexture, vUv) * 0.1633;
  sum += texture(uTexture, vUv + 1.0 * uDirection) * 0.1531;
  sum += texture(uTexture, vUv + 2.0 * uDirection) * 0.12245;
  sum += texture(uTexture, vUv + 3.0 * uDirection) * 0.0918;
  sum += texture(uTexture, vUv + 4.0 * uDirection) * 0.051;
  fragColor = sum;
}`;

function compile(gl: GL, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "unknown shader error";
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function createProgram(gl: GL, frag: string): Program {
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to create program");
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, frag);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "program link failed");
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (!info) continue;
    uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return { program, uniforms };
}

function createFBO(
  gl: GL,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number,
): FBO {
  gl.activeTexture(gl.TEXTURE0);
  const texture = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!texture || !fbo) throw new Error("Unable to allocate FBO");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  );
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return {
    texture,
    fbo,
    width: w,
    height: h,
    texelSizeX: 1 / w,
    texelSizeY: 1 / h,
    attach(id: number) {
      gl.activeTexture(gl.TEXTURE0 + id);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      return id;
    },
  };
}

function createDoubleFBO(
  gl: GL,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number,
): DoubleFBO {
  let fbo1 = createFBO(gl, w, h, internalFormat, format, type, filter);
  let fbo2 = createFBO(gl, w, h, internalFormat, format, type, filter);
  return {
    width: w,
    height: h,
    texelSizeX: 1 / w,
    texelSizeY: 1 / h,
    get read() {
      return fbo1;
    },
    set read(value) {
      fbo1 = value;
    },
    get write() {
      return fbo2;
    },
    set write(value) {
      fbo2 = value;
    },
    swap() {
      const tmp = fbo1;
      fbo1 = fbo2;
      fbo2 = tmp;
    },
  };
}

function getResolution(gl: GL, resolution: number) {
  let aspect = gl.drawingBufferWidth / Math.max(gl.drawingBufferHeight, 1);
  if (aspect < 1) aspect = 1 / aspect;
  const min = Math.round(resolution);
  const max = Math.round(resolution * aspect);
  if (gl.drawingBufferWidth > gl.drawingBufferHeight) {
    return { width: max, height: min };
  }
  return { width: min, height: max };
}

function pickFormat(gl: GL): { internalFormat: number; format: number; type: number } {
  const tryFormat = (internalFormat: number, type: number) => {
    const texture = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!texture || !fbo) return false;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, gl.RGBA, type, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    return ok;
  };

  if (tryFormat(gl.RGBA16F, gl.HALF_FLOAT)) {
    return { internalFormat: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT };
  }
  return { internalFormat: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT };
}

export function createWebGLFluid(
  canvas: HTMLCanvasElement,
  initialConfig: FluidConfig,
  initialPalette: Palette,
): FluidEngine {
  const maybeGl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
  });
  if (!maybeGl) throw new Error("WebGL2 unavailable");
  const gl: GL = maybeGl;

  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_color_buffer_half_float");
  const linear =
    gl.getExtension("OES_texture_float_linear") ||
    gl.getExtension("OES_texture_half_float_linear");
  const filtering = linear ? gl.LINEAR : gl.NEAREST;
  const format = pickFormat(gl);

  const blitVao = gl.createVertexArray();
  const blitBuf = gl.createBuffer();
  if (!blitVao || !blitBuf) throw new Error("Unable to create blit buffers");
  gl.bindVertexArray(blitVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, blitBuf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const clearProg = createProgram(gl, FRAG_CLEAR);
  const splatProg = createProgram(gl, FRAG_SPLAT);
  const advectProg = createProgram(gl, FRAG_ADVECT);
  const divergenceProg = createProgram(gl, FRAG_DIVERGENCE);
  const curlProg = createProgram(gl, FRAG_CURL);
  const vorticityProg = createProgram(gl, FRAG_VORTICITY);
  const pressureProg = createProgram(gl, FRAG_PRESSURE);
  const gradProg = createProgram(gl, FRAG_GRAD_SUB);
  const displayProg = createProgram(gl, FRAG_DISPLAY);
  const bloomPreProg = createProgram(gl, FRAG_BLOOM_PRE);
  const blurProg = createProgram(gl, FRAG_BLUR);

  let dye!: DoubleFBO;
  let velocity!: DoubleFBO;
  let divergence!: FBO;
  let curl!: FBO;
  let pressure!: DoubleFBO;
  let bloom!: FBO;
  let bloomTemp!: FBO;

  let config = initialConfig;
  let palette = initialPalette;
  let paused = false;
  let raf = 0;
  let destroyed = false;
  let colorCursor = 0;
  let lastTime = performance.now();

  function blit(target: FBO | null) {
    if (target == null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.bindVertexArray(blitVao);
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
  }

  function initFramebuffers() {
    const sim = getResolution(gl, SIM_RES);
    const dyeRes = getResolution(gl, DYE_RES);
    dye = createDoubleFBO(
      gl,
      dyeRes.width,
      dyeRes.height,
      format.internalFormat,
      format.format,
      format.type,
      filtering,
    );
    velocity = createDoubleFBO(
      gl,
      sim.width,
      sim.height,
      format.internalFormat,
      format.format,
      format.type,
      filtering,
    );
    divergence = createFBO(
      gl,
      sim.width,
      sim.height,
      format.internalFormat,
      format.format,
      format.type,
      gl.NEAREST,
    );
    curl = createFBO(
      gl,
      sim.width,
      sim.height,
      format.internalFormat,
      format.format,
      format.type,
      gl.NEAREST,
    );
    pressure = createDoubleFBO(
      gl,
      sim.width,
      sim.height,
      format.internalFormat,
      format.format,
      format.type,
      gl.NEAREST,
    );
    const bloomRes = getResolution(gl, 256);
    bloom = createFBO(
      gl,
      bloomRes.width,
      bloomRes.height,
      format.internalFormat,
      format.format,
      format.type,
      filtering,
    );
    bloomTemp = createFBO(
      gl,
      bloomRes.width,
      bloomRes.height,
      format.internalFormat,
      format.format,
      format.type,
      filtering,
    );
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      initFramebuffers();
    } else if (!dye) {
      initFramebuffers();
    }
  }

  function splat(x: number, y: number, dx: number, dy: number, color: Rgb) {
    const aspect = canvas.width / Math.max(canvas.height, 1);
    gl.useProgram(splatProg.program);
    gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(splatProg.uniforms.uAspect, aspect);
    gl.uniform2f(splatProg.uniforms.uPoint, x, y);
    gl.uniform3f(splatProg.uniforms.uColor, dx * 18.0, dy * 18.0, 0);
    gl.uniform1f(
      splatProg.uniforms.uRadius,
      0.0012 + config.splatRadius * 0.01,
    );
    gl.uniform2f(
      splatProg.uniforms.uTexelSize,
      velocity.texelSizeX,
      velocity.texelSizeY,
    );
    blit(velocity.write);
    velocity.swap();

    const intensity = palette.blend === "ink" ? 1.85 : 1.15;
    gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
    gl.uniform3f(
      splatProg.uniforms.uColor,
      color[0] * intensity,
      color[1] * intensity,
      color[2] * intensity,
    );
    gl.uniform2f(splatProg.uniforms.uTexelSize, dye.texelSizeX, dye.texelSizeY);
    blit(dye.write);
    dye.swap();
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
    splat(p.x, p.y, 0.01, 0.008, pickPaletteColor(palette, colorCursor++));
  }

  function onPointerMove(event: PointerEvent) {
    if (!drawing || !lastPointer) return;
    const p = pointerToNorm(event.clientX, event.clientY);
    const dx = p.x - lastPointer.x;
    const dy = p.y - lastPointer.y;
    lastPointer = p;
    splat(p.x, p.y, dx, dy, pickPaletteColor(palette, colorCursor));
  }

  function onPointerUp(event: PointerEvent) {
    drawing = false;
    lastPointer = null;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  function step(dt: number) {
    gl.disable(gl.BLEND);

    gl.useProgram(curlProg.program);
    gl.uniform2f(curlProg.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    gl.useProgram(vorticityProg.program);
    gl.uniform2f(
      vorticityProg.uniforms.uTexelSize,
      velocity.texelSizeX,
      velocity.texelSizeY,
    );
    gl.uniform1i(vorticityProg.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(vorticityProg.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(vorticityProg.uniforms.uCurlStrength, config.curl);
    gl.uniform1f(vorticityProg.uniforms.uDt, dt);
    blit(velocity.write);
    velocity.swap();

    gl.useProgram(divergenceProg.program);
    gl.uniform2f(
      divergenceProg.uniforms.uTexelSize,
      velocity.texelSizeX,
      velocity.texelSizeY,
    );
    gl.uniform1i(divergenceProg.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    gl.useProgram(clearProg.program);
    gl.uniform2f(clearProg.uniforms.uTexelSize, pressure.texelSizeX, pressure.texelSizeY);
    gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(clearProg.uniforms.uValue, 0.8);
    blit(pressure.write);
    pressure.swap();

    gl.useProgram(pressureProg.program);
    gl.uniform2f(
      pressureProg.uniforms.uTexelSize,
      velocity.texelSizeX,
      velocity.texelSizeY,
    );
    gl.uniform1i(pressureProg.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(pressureProg.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    gl.useProgram(gradProg.program);
    gl.uniform2f(gradProg.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(gradProg.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(gradProg.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    gl.useProgram(advectProg.program);
    gl.uniform2f(advectProg.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advectProg.uniforms.uSource, velocity.read.attach(0));
    gl.uniform1f(advectProg.uniforms.uDt, dt);
    gl.uniform1f(
      advectProg.uniforms.uDissipation,
      velocityFadeFromDissipation(config.dissipation),
    );
    blit(velocity.write);
    velocity.swap();

    gl.uniform2f(advectProg.uniforms.uTexelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advectProg.uniforms.uSource, dye.read.attach(1));
    gl.uniform1f(
      advectProg.uniforms.uDissipation,
      dyeFadeFromDissipation(config.dissipation),
    );
    blit(dye.write);
    dye.swap();
  }

  function applyBloom() {
    gl.useProgram(bloomPreProg.program);
    gl.uniform2f(bloomPreProg.uniforms.uTexelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(bloomPreProg.uniforms.uTexture, dye.read.attach(0));
    gl.uniform1f(bloomPreProg.uniforms.uThreshold, palette.blend === "ink" ? 0.8 : 0.18);
    blit(bloom);

    gl.useProgram(blurProg.program);
    gl.uniform2f(blurProg.uniforms.uTexelSize, bloom.texelSizeX, bloom.texelSizeY);
    gl.uniform1i(blurProg.uniforms.uTexture, bloom.attach(0));
    gl.uniform2f(blurProg.uniforms.uDirection, bloom.texelSizeX * 1.6, 0);
    blit(bloomTemp);
    gl.uniform1i(blurProg.uniforms.uTexture, bloomTemp.attach(0));
    gl.uniform2f(blurProg.uniforms.uDirection, 0, bloom.texelSizeY * 1.6);
    blit(bloom);
  }

  function render() {
    applyBloom();
    gl.useProgram(displayProg.program);
    gl.uniform2f(displayProg.uniforms.uTexelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(displayProg.uniforms.uTexture, dye.read.attach(0));
    gl.uniform1i(displayProg.uniforms.uBloom, bloom.attach(1));
    gl.uniform3f(
      displayProg.uniforms.uBackground,
      palette.background[0],
      palette.background[1],
      palette.background[2],
    );
    gl.uniform1f(displayProg.uniforms.uBloomIntensity, config.bloom);
    gl.uniform1f(displayProg.uniforms.uInk, palette.blend === "ink" ? 1 : 0);
    blit(null);
  }

  function burst() {
    const spots: Array<[number, number, number, number]> = [
      [0.22, 0.62, 0.12, 0.04],
      [0.38, 0.48, -0.08, 0.1],
      [0.55, 0.58, 0.1, -0.06],
      [0.7, 0.4, -0.11, 0.05],
      [0.46, 0.28, 0.06, -0.09],
      [0.62, 0.7, -0.05, 0.08],
      [0.3, 0.34, 0.09, 0.07],
    ];
    spots.forEach(([x, y, dx, dy], i) => {
      splat(x, y, dx, dy, pickPaletteColor(palette, i));
    });
  }

  function loop(now: number) {
    if (destroyed) return;
    const dt = Math.min(0.016666, (now - lastTime) / 1000);
    lastTime = now;
    resize();
    if (!paused) step(dt || 0.016);
    render();
    raf = requestAnimationFrame(loop);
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
    backend: "webgl2",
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
        splat(
          0.16 + Math.random() * 0.68,
          0.16 + Math.random() * 0.68,
          (Math.random() - 0.5) * 0.22,
          (Math.random() - 0.5) * 0.22,
          pickPaletteColor(palette, colorCursor++),
        );
      }
    },
    clear() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dye.read.fbo);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dye.write.fbo);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, velocity.read.fbo);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, velocity.write.fbo);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    exportPng(filename) {
      render();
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
