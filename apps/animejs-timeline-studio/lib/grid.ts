import { GRID_COLS, GRID_ROWS, type WaveOriginMode } from "./constants";
import { clamp } from "./params";

export type GridCoord = { col: number; row: number };

export type StaggerOrigin = {
  from: number | "center" | "first";
  reversed: boolean;
  originIndex: number;
};

export function coordToIndex(
  col: number,
  row: number,
  cols: number = GRID_COLS,
): number {
  return row * cols + col;
}

export function indexToCoord(
  index: number,
  cols: number = GRID_COLS,
): GridCoord {
  return {
    col: index % cols,
    row: Math.floor(index / cols),
  };
}

export function clampGridIndex(
  index: number,
  cols: number = GRID_COLS,
  rows: number = GRID_ROWS,
): number {
  const max = cols * rows - 1;
  if (!Number.isFinite(index)) return 0;
  return clamp(Math.round(index), 0, max);
}

export function nearestCenterIndex(
  cols: number = GRID_COLS,
  rows: number = GRID_ROWS,
): number {
  const col = Math.round((cols - 1) / 2);
  const row = Math.round((rows - 1) / 2);
  return coordToIndex(col, row, cols);
}

export function gridDistance(
  fromIndex: number,
  toIndex: number,
  cols: number = GRID_COLS,
): number {
  const from = indexToCoord(fromIndex, cols);
  const to = indexToCoord(toIndex, cols);
  const dx = from.col - to.col;
  const dy = from.row - to.row;
  return Math.hypot(dx, dy);
}

export function resolveWaveOrigin(
  mode: WaveOriginMode,
  clickIndex: number,
  cols: number = GRID_COLS,
  rows: number = GRID_ROWS,
): StaggerOrigin {
  const safeClick = clampGridIndex(clickIndex, cols, rows);

  switch (mode) {
    case "center":
      return {
        from: "center",
        reversed: false,
        originIndex: nearestCenterIndex(cols, rows),
      };
    case "diagonal":
      return { from: "first", reversed: false, originIndex: 0 };
    case "edges":
      return {
        from: "center",
        reversed: true,
        originIndex: nearestCenterIndex(cols, rows),
      };
    case "click":
    default:
      return { from: safeClick, reversed: false, originIndex: safeClick };
  }
}
