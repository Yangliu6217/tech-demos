import { describe, expect, test } from "bun:test";
import { GRID_COLS, GRID_ROWS } from "./constants";
import {
  clampGridIndex,
  coordToIndex,
  gridDistance,
  indexToCoord,
  nearestCenterIndex,
  resolveWaveOrigin,
} from "./grid";

describe("grid origin index", () => {
  test("行列坐标与索引可逆", () => {
    expect(coordToIndex(0, 0)).toBe(0);
    expect(coordToIndex(11, 0)).toBe(11);
    expect(coordToIndex(0, 1)).toBe(12);
    expect(coordToIndex(5, 3)).toBe(41);
    expect(indexToCoord(41)).toEqual({ col: 5, row: 3 });
    expect(indexToCoord(95)).toEqual({ col: 11, row: 7 });
  });

  test("点击索引会被夹到网格范围内", () => {
    expect(clampGridIndex(-4)).toBe(0);
    expect(clampGridIndex(999)).toBe(GRID_COLS * GRID_ROWS - 1);
    expect(clampGridIndex(17.4)).toBe(17);
    expect(clampGridIndex(Number.NaN)).toBe(0);
  });

  test("点击位置模式以被点格子为起点", () => {
    const origin = resolveWaveOrigin("click", 27);
    expect(origin).toEqual({ from: 27, reversed: false, originIndex: 27 });
  });

  test("中心扩散使用网格几何中心附近的格子", () => {
    const origin = resolveWaveOrigin("center", 0);
    expect(origin.from).toBe("center");
    expect(origin.reversed).toBe(false);
    expect(origin.originIndex).toBe(nearestCenterIndex());
    expect(origin.originIndex).toBe(coordToIndex(6, 4));
  });

  test("左上到右下从 first / 索引 0 出发", () => {
    expect(resolveWaveOrigin("diagonal", 50)).toEqual({
      from: "first",
      reversed: false,
      originIndex: 0,
    });
  });

  test("边缘向内从中心反向 stagger", () => {
    const origin = resolveWaveOrigin("edges", 3);
    expect(origin.from).toBe("center");
    expect(origin.reversed).toBe(true);
  });

  test("径向距离随远离起点增大", () => {
    const origin = 0;
    expect(gridDistance(origin, 0)).toBe(0);
    expect(gridDistance(origin, 1)).toBe(1);
    expect(gridDistance(origin, GRID_COLS)).toBe(1);
    expect(gridDistance(origin, GRID_COLS + 1)).toBeCloseTo(Math.SQRT2);
    expect(gridDistance(origin, GRID_COLS * GRID_ROWS - 1)).toBeGreaterThan(
      gridDistance(origin, 5),
    );
  });
});
