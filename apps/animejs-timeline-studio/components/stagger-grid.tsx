"use client";

import { useEffect, useRef } from "react";
import { animate, stagger, utils } from "animejs";
import { GRID_COLS, GRID_ROWS, GRID_SIZE, type ChoreographyParams } from "@/lib/constants";
import { resolveWaveOrigin } from "@/lib/grid";
import { peakRotation, peakScale } from "@/lib/params";

const TILE_HUES = [188, 198, 214, 262, 286, 322, 18, 42];

type StaggerGridProps = {
  params: ChoreographyParams;
  lastClickIndex: number;
  onTileClick: (index: number) => void;
};

function playWaveOnGrid(
  root: HTMLDivElement | null,
  params: ChoreographyParams,
  index: number,
) {
  if (!root) return;
  const tiles = root.querySelectorAll<HTMLButtonElement>(".wave-tile");
  if (!tiles.length) return;

  const origin = resolveWaveOrigin(params.originMode, index);
  const scale = peakScale(params.scaleIntensity);
  const rotate = peakRotation(params.rotationIntensity);

  utils.remove(tiles);
  animate(tiles, {
    scale: [
      { to: scale, duration: params.duration * 0.45 },
      { to: 1, duration: params.duration * 0.55 },
    ],
    rotate: [
      { to: rotate, duration: params.duration * 0.45 },
      { to: 0, duration: params.duration * 0.55 },
    ],
    delay: stagger(params.staggerDelay, {
      grid: [GRID_COLS, GRID_ROWS],
      from: origin.from,
      reversed: origin.reversed,
    }),
    ease: params.easing,
  });
}

export function StaggerGrid({
  params,
  lastClickIndex,
  onTileClick,
}: StaggerGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const paramsRef = useRef(params);
  const originRef = useRef(lastClickIndex);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    originRef.current = lastClickIndex;
  }, [lastClickIndex]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      playWaveOnGrid(gridRef.current, paramsRef.current, originRef.current);
    }, 280);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <p>点击任意色块，波浪会从对应起点按 stagger 扩散。</p>
        <p className="font-mono">
          {GRID_COLS}×{GRID_ROWS}
        </p>
      </div>
      <div
        ref={gridRef}
        data-testid="stagger-grid"
        className="grid w-full min-w-0 content-start gap-1 rounded-xl bg-[radial-gradient(circle_at_top,_oklch(0.28_0.04_250),_oklch(0.16_0.02_260))] p-2 ring-1 ring-white/10 sm:gap-1.5 sm:p-3"
        style={{
          gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: GRID_SIZE }, (_, index) => {
          const hue = TILE_HUES[index % TILE_HUES.length];
          const isOrigin = index === lastClickIndex;
          return (
            <button
              key={index}
              type="button"
              data-index={index}
              data-testid={`tile-${index}`}
              aria-label={`格子 ${index + 1}`}
              onClick={() => {
                onTileClick(index);
                playWaveOnGrid(gridRef.current, params, index);
              }}
              className="wave-tile aspect-square w-full min-w-0 rounded-[4px] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-[filter] hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:rounded-[5px]"
              style={{
                background: `linear-gradient(160deg, oklch(0.78 0.14 ${hue}), oklch(0.52 0.16 ${hue + 18}))`,
                outline: isOrigin ? "2px solid oklch(0.92 0.08 195)" : undefined,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
