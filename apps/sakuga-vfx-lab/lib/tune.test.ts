import { describe, expect, test } from "bun:test";
import { DEFAULT_TUNE, normalizeTune, resetTune } from "./tune";

describe("tune helpers", () => {
  test("clamps intensity and speed into library-friendly ranges", () => {
    const tune = normalizeTune({
      fxScale: 9,
      stiffness: 0.01,
      sfxSize: -2,
      onTwos: false,
    });
    expect(tune.fxScale).toBe(1.8);
    expect(tune.stiffness).toBe(0.4);
    expect(tune.sfxSize).toBe(0.5);
    expect(tune.onTwos).toBe(false);
  });

  test("reset restores defaults", () => {
    expect(resetTune()).toEqual(DEFAULT_TUNE);
  });
});
