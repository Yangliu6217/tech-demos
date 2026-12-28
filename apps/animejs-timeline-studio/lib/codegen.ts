import {
  GRID_COLS,
  GRID_ROWS,
  WAVE_ORIGIN_LABELS,
  type ChoreographyParams,
  type StudioMode,
} from "./constants";
import { resolveWaveOrigin } from "./grid";
import { clampChoreographyParams, peakRotation, peakScale } from "./params";

function staggerFromLiteral(
  params: ChoreographyParams,
  clickIndex: number,
): string {
  const origin = resolveWaveOrigin(params.originMode, clickIndex);
  if (origin.from === "center" || origin.from === "first") {
    return `'${origin.from}'`;
  }
  return String(origin.from);
}

export function generateGridSnippet(
  rawParams: Partial<ChoreographyParams>,
  clickIndex = 0,
): string {
  const params = clampChoreographyParams(rawParams);
  const origin = resolveWaveOrigin(params.originMode, clickIndex);
  const fromLiteral = staggerFromLiteral(params, clickIndex);
  const reversedLine = origin.reversed ? ",\n      reversed: true" : "";
  const scale = peakScale(params.scaleIntensity);
  const rotate = peakRotation(params.rotationIntensity);

  return `import { animate, stagger } from 'animejs';

// 交错波浪矩阵 · 起点：${WAVE_ORIGIN_LABELS[params.originMode]}
const tiles = document.querySelectorAll('.wave-tile');

animate(tiles, {
  scale: [
    { to: ${scale}, duration: ${Math.round(params.duration * 0.45)} },
    { to: 1, duration: ${Math.round(params.duration * 0.55)} },
  ],
  rotate: [
    { to: ${rotate}, duration: ${Math.round(params.duration * 0.45)} },
    { to: 0, duration: ${Math.round(params.duration * 0.55)} },
  ],
  delay: stagger(${params.staggerDelay}, {
    grid: [${GRID_COLS}, ${GRID_ROWS}],
    from: ${fromLiteral}${reversedLine},
  }),
  ease: '${params.easing}',
});
`;
}

export function generateSvgSnippet(
  rawParams: Partial<ChoreographyParams>,
): string {
  const params = clampChoreographyParams(rawParams);
  const scale = peakScale(params.scaleIntensity);
  const rotate = peakRotation(params.rotationIntensity);

  return `import { createTimeline, stagger, svg } from 'animejs';

// SVG 线条时间轴 · 描边揭示 + 缩放旋转
const strokes = svg.createDrawable('.emblem-stroke');
const emblem = document.querySelector('.emblem-root');

const tl = createTimeline({
  defaults: { ease: '${params.easing}' },
  autoplay: true,
});

tl.add(strokes, {
  draw: ['0 0', '0 1'],
  duration: ${params.duration},
  delay: stagger(${params.staggerDelay}),
})
.add(emblem, {
  scale: [0.72, ${scale}],
  rotate: [-${rotate}, 0],
  duration: ${Math.round(params.duration * 0.9)},
}, '-=${Math.round(params.duration * 0.35)}')
.add(emblem, {
  scale: 1,
  duration: ${Math.round(params.duration * 0.45)},
});
`;
}

export function generateAnimeSnippet(
  mode: StudioMode,
  rawParams: Partial<ChoreographyParams>,
  clickIndex = 0,
): string {
  return mode === "svg"
    ? generateSvgSnippet(rawParams)
    : generateGridSnippet(rawParams, clickIndex);
}
