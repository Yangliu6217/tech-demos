import { describe, expect, test } from "bun:test";
import { DEFAULT_PARAMS, PARAM_LIMITS } from "./constants";
import {
  clamp,
  clampChoreographyParams,
  clampParam,
  peakRotation,
  peakScale,
} from "./params";

describe("parameter clamping", () => {
  test("clamp 把数值限制在闭区间内", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
    expect(clamp(Number.NaN, 3, 8)).toBe(3);
  });

  test("各编排参数按声明范围夹取", () => {
    expect(clampParam("staggerDelay", 1)).toBe(PARAM_LIMITS.staggerDelay.min);
    expect(clampParam("staggerDelay", 999)).toBe(PARAM_LIMITS.staggerDelay.max);
    expect(clampParam("duration", 10)).toBe(PARAM_LIMITS.duration.min);
    expect(clampParam("duration", 9000)).toBe(PARAM_LIMITS.duration.max);
    expect(clampParam("scaleIntensity", 0)).toBe(PARAM_LIMITS.scaleIntensity.min);
    expect(clampParam("rotationIntensity", 400)).toBe(
      PARAM_LIMITS.rotationIntensity.max,
    );
  });

  test("非法缓动与起点回落到默认值", () => {
    const clamped = clampChoreographyParams({
      staggerDelay: 4,
      duration: 80,
      easing: "not-an-ease" as typeof DEFAULT_PARAMS.easing,
      originMode: "nope" as typeof DEFAULT_PARAMS.originMode,
      scaleIntensity: 9,
      rotationIntensity: -20,
    });

    expect(clamped.staggerDelay).toBe(PARAM_LIMITS.staggerDelay.min);
    expect(clamped.duration).toBe(PARAM_LIMITS.duration.min);
    expect(clamped.easing).toBe(DEFAULT_PARAMS.easing);
    expect(clamped.originMode).toBe(DEFAULT_PARAMS.originMode);
    expect(clamped.scaleIntensity).toBe(PARAM_LIMITS.scaleIntensity.max);
    expect(clamped.rotationIntensity).toBe(PARAM_LIMITS.rotationIntensity.min);
  });

  test("缺省字段使用默认编排参数", () => {
    expect(clampChoreographyParams({})).toEqual(DEFAULT_PARAMS);
  });

  test("峰值缩放与旋转跟随强度滑块", () => {
    expect(peakScale(1)).toBeCloseTo(1.42);
    expect(peakRotation(28)).toBe(28);
    expect(peakRotation(999)).toBe(PARAM_LIMITS.rotationIntensity.max);
  });
});
