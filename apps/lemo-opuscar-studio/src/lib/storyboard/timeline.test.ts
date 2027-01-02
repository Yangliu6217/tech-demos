import { describe, expect, test } from "bun:test";
import { locateShot, shotStartTimes, totalDuration, transitionWindow } from "./timeline";
import type { Shot } from "./types";

const shots: Shot[] = [
  {
    id: "a",
    title: "开场",
    prompt: "夜街",
    subtitle: "灯亮了",
    camera: "push",
    duration: 4,
    motifs: ["city"],
    transition: "dissolve",
  },
  {
    id: "b",
    title: "中段",
    prompt: "电车",
    subtitle: "车来了",
    camera: "pan",
    duration: 3,
    motifs: ["tram"],
    transition: "cut",
  },
  {
    id: "c",
    title: "收束",
    prompt: "剪影",
    subtitle: "留下光",
    camera: "static",
    duration: 5,
    motifs: ["silhouette"],
    transition: "flash",
  },
];

describe("timeline", () => {
  test("sums shot durations", () => {
    expect(totalDuration(shots)).toBe(12);
    expect(shotStartTimes(shots)).toEqual([0, 4, 7]);
  });

  test("maps time to the correct shot and local progress", () => {
    const first = locateShot(shots, 1.5);
    expect(first?.index).toBe(0);
    expect(first?.localTime).toBeCloseTo(1.5);
    expect(first?.progress).toBeCloseTo(1.5 / 4);

    const second = locateShot(shots, 4);
    expect(second?.index).toBe(1);
    expect(second?.localTime).toBeCloseTo(0);

    const last = locateShot(shots, 12);
    expect(last?.index).toBe(2);
    expect(last?.progress).toBeCloseTo(1);
  });

  test("clamps out-of-range times", () => {
    expect(locateShot(shots, -3)?.index).toBe(0);
    expect(locateShot([], 1)).toBeNull();
  });

  test("hard cuts have no transition window", () => {
    expect(transitionWindow(shots[1]!, shots[2])).toBe(0);
    expect(transitionWindow(shots[0]!, shots[1])).toBeGreaterThan(0);
    expect(transitionWindow(shots[2]!, undefined)).toBe(0);
  });
});
